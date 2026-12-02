import { NextRequest, NextResponse } from 'next/server'
import { APICallError, RetryError, createUIMessageStreamResponse, streamText, toUIMessageStream } from 'ai'
import { groq } from '@ai-sdk/groq'
import { createClient } from '@/lib/supabase/server'
import { DEMO_COOKIE } from '@/lib/demo'
import { CHAT_MAX_OUTPUT_TOKENS, CHAT_MODEL, CHAT_TEMPERATURE, CONTINUE_PROMPT, buildSystemPrompt, limitMessages, sanitizePantryContext, type ChatInputMessage } from '@/lib/chat-guardrails'

// Room for a full-length reply (~16s at Groq speeds); a timeout keeps the partial text and offers Continue.
const GROQ_TIMEOUT_MS = 60_000

function isChatInputMessage(value: unknown): value is ChatInputMessage {
  if (!value || typeof value !== 'object') return false
  const message = value as Record<string, unknown>
  return (
    (message.role === 'user' || message.role === 'assistant') &&
    typeof message.content === 'string' &&
    message.content.trim().length > 0
  )
}

// useChat sends UI messages ({ role, parts: [{ type: 'text', text }, ...] }).
// Keep only their text so isChatInputMessage can validate them as before.
function toChatInputMessage(value: unknown): unknown {
  if (!value || typeof value !== 'object') return null
  const { role, parts } = value as { role?: unknown; parts?: unknown }
  if (!Array.isArray(parts)) return null
  const content = parts
    .filter((part): part is { type: 'text'; text: string } => (
      !!part &&
      typeof part === 'object' &&
      (part as { type?: unknown }).type === 'text' &&
      typeof (part as { text?: unknown }).text === 'string'
    ))
    .map((part) => part.text)
    .join('')
  return { role, content }
}

// Friendly text for the chat UI; upstream details only go to the server log.
function toFriendlyError(caught: unknown): string {
  // After failed retries the SDK wraps the real error in a RetryError.
  const error = RetryError.isInstance(caught) ? caught.lastError : caught
  if (error instanceof Error && error.name === 'TimeoutError') {
    return 'AI service took too long to respond. Please try again.'
  }
  if (APICallError.isInstance(error)) {
    console.error('Groq API error:', { status: error.statusCode, message: error.message })
    return 'AI service temporarily unavailable. Please try again.'
  }
  console.error('Chat API error:', error)
  return 'Something went wrong. Please try again.'
}

export async function POST(req: NextRequest) {
  try {
    // Demo sessions (no Supabase account) are allowed; everyone else needs a real user.
    const authorized = req.cookies.has(DEMO_COOKIE) || !!(await (await createClient()).auth.getUser()).data.user

    if (!authorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const messages = limitMessages(Array.isArray(body?.messages)
      ? body.messages.map(toChatInputMessage).filter(isChatInputMessage)
      : [])
    const pantryContext = sanitizePantryContext(body?.pantryContext)

    if (messages.length === 0) {
      return NextResponse.json({ error: 'At least one chat message is required.' }, { status: 400 })
    }

    // Continue a reply that stopped on the length limit: the client appends the new text to it.
    if (body?.continue === true && messages.at(-1)?.role === 'assistant') {
      messages.push({ role: 'user', content: CONTINUE_PROMPT })
    }

    const systemPrompt = buildSystemPrompt(pantryContext)

    const groqApiKey = process.env.GROQ_API_KEY
    if (!groqApiKey) {
      return NextResponse.json(
        { error: 'AI assistant is not configured. Please add GROQ_API_KEY to environment variables.' },
        { status: 503 }
      )
    }

    const timeout = AbortSignal.timeout(GROQ_TIMEOUT_MS)
    const result = streamText({
      model: groq(CHAT_MODEL),
      instructions: systemPrompt,
      messages,
      maxOutputTokens: CHAT_MAX_OUTPUT_TOKENS,
      temperature: CHAT_TEMPERATURE,
      // Stop Groq on timeout, or when the user presses Stop / closes the tab.
      abortSignal: AbortSignal.any([timeout, req.signal]),
      // The default handler dumps the whole error (incl. request body); toFriendlyError logs it instead.
      onError: () => {},
    })

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        // streamText ends an aborted call with an 'abort' part, not an error.
        // Turn a timeout into an error so the user sees the friendly message.
        stream: result.stream.pipeThrough(new TransformStream({
          transform(part, controller) {
            controller.enqueue(part.type === 'abort' && timeout.aborted
              ? { type: 'error' as const, error: timeout.reason }
              : part)
          },
        })),
        onError: toFriendlyError,
        // gpt-oss also streams its hidden reasoning; the UI only shows text, so don't send it.
        sendReasoning: false,
        // Store why the reply ended ('stop' | 'length' | …) on the message, so the UI can flag
        // replies that hit the token limit or were cut off instead of presenting them as complete.
        messageMetadata: ({ part }) => (part.type === 'finish' ? { finishReason: part.finishReason } : undefined),
      }),
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      return NextResponse.json(
        { error: 'AI service took too long to respond. Please try again.' },
        { status: 504 }
      )
    }
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    )
  }
}
