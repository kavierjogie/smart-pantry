'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useChat } from '@ai-sdk/react'
import { APICallError, type FinishReason, type UIMessage } from 'ai'
import { ArrowUp, ChefHat, RotateCcw, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getCurrentUser } from '@/lib/current-user'
import { getPantryItems, peekPantryItems } from '@/lib/db/pantry'
import { getProfile } from '@/lib/db/profile'
import { isExpiringSoon, isExpired, daysUntilExpiry } from '@/lib/utils'
import { isDemoMode } from '@/lib/demo'
import { SAMPLE_RECIPES } from '@/lib/data'
import { matchRecipesToPantry } from '@/lib/recipes'
import type { PantryItem } from '@/types'
import { cn } from '@/lib/utils'
import { ChatMarkdown } from '@/components/assistant/ChatMarkdown'

const QUICK_PROMPTS = [
  'What can I make with my ingredients?',
  'Use ingredients expiring soon',
  'Quick dinner ideas',
  'Healthy lunch ideas',
  'Help me use leftover chicken',
]

function buildPantryContext(items: PantryItem[], profile: { dietary_preferences?: string[]; allergies?: string[] } | null): string {
  if (items.length === 0) return ''

  const expiring = items.filter(i => isExpiringSoon(i.expiry_date))
  const lines = [
    `Pantry (${items.length} items): ${items.slice(0, 30).map(i => `${i.name} (${i.quantity} ${i.unit})`).join(', ')}`,
  ]
  if (expiring.length > 0) {
    lines.push(`Expiring soon: ${expiring.map(i => `${i.name} (${daysUntilExpiry(i.expiry_date)}d)`).join(', ')}`)
  }
  if (profile?.dietary_preferences?.length) {
    lines.push(`Dietary preferences: ${profile.dietary_preferences.join(', ')}`)
  }
  if (profile?.allergies?.length) {
    lines.push(`Allergies: ${profile.allergies.join(', ')}`)
  }
  return lines.join('\n')
}

// Demo-only fallback when the AI API is unreachable: a pantry-aware answer built locally.
function buildOfflineReply(question: string, items: PantryItem[]): string {
  const q = question.toLowerCase()
  const expiring = items.filter(i => isExpiringSoon(i.expiry_date) && !isExpired(i.expiry_date))
  const expiringNames = new Set(expiring.map(i => i.name.toLowerCase()))
  const totalTime = (r: { prep_time: number | null; cooking_time: number | null }) => (r.prep_time ?? 0) + (r.cooking_time ?? 0)
  const usesExpiring = (names: string[]) => names.filter(n => expiringNames.has(n.toLowerCase())).length

  let matches = matchRecipesToPantry(items, SAMPLE_RECIPES)
  if (q.includes('expir')) matches = [...matches].sort((a, b) => usesExpiring(b.availableIngredients) - usesExpiring(a.availableIngredients))
  else if (q.includes('quick') || q.includes('easy')) matches = [...matches].sort((a, b) => totalTime(a.recipe) - totalTime(b.recipe))

  const lead = q.includes('expir') && expiring.length > 0
    ? `Use up your **${expiring.slice(0, 3).map(i => i.name).join(', ')}** first — these fit best:`
    : 'Here are a couple of ideas based on what’s in your pantry:'

  const sections = matches.slice(0, 2).map(({ recipe, availableIngredients, missingIngredients, matchPercentage }) => [
    `### ${recipe.name}`,
    `- **Uses from pantry:** ${availableIngredients.slice(0, 5).join(', ') || 'a few basics'}`,
    missingIngredients.length > 0 ? `- **Need to buy:** ${missingIngredients.map(m => m.name).join(', ')}` : '- **Cost to buy:** R0',
    `- **Match:** ${matchPercentage}% · ${totalTime(recipe)} min`,
  ].join('\n'))

  return [lead, ...sections, '_The live AI service is unavailable right now, so this suggestion was generated from your pantry offline._'].join('\n\n')
}

// The route stores why each reply ended; anything but 'stop' means it may be incomplete.
type ChatMessage = UIMessage<{ finishReason?: FinishReason }>

// A reply that hits the length limit is continued automatically this many times, then the user decides.
const MAX_AUTO_CONTINUES = 2

function messageText(message: ChatMessage): string {
  return message.parts.map((part) => (part.type === 'text' ? part.text : '')).join('')
}

const CHAT_ERROR = 'Sorry, I ran into an error. Please try again.'

// Never show raw upstream details: the route already sends friendly text.
function chatErrorText(error: Error): string {
  if (APICallError.isInstance(error)) {
    // Non-2xx from /api/chat (401/400/503…): its body is { error: '...' }.
    try {
      return JSON.parse(error.responseBody ?? '').error || CHAT_ERROR
    } catch {
      return CHAT_ERROR
    }
  }
  if (error instanceof TypeError) return CHAT_ERROR // network failure
  return error.message || CHAT_ERROR // error sent mid-stream by the route's onError
}

// What to tell the user when the last reply didn't finish cleanly (null = it did).
function replyNotice(last: ChatMessage | undefined, error: Error | undefined): { text: string; canContinue: boolean } | null {
  const hasText = last?.role === 'assistant' && !!messageText(last).trim()
  const finishReason = last?.role === 'assistant' ? last.metadata?.finishReason : undefined
  if (hasText && finishReason === 'stop') return null
  if (error) return { text: `${chatErrorText(error)}${hasText ? ' The reply above is incomplete.' : ''}`, canContinue: hasText }
  if (!last) return null
  if (!hasText) return { text: 'No response came back.', canContinue: false }
  if (finishReason === 'length') return { text: 'This reply hit the length limit and is incomplete.', canContinue: true }
  if (finishReason === undefined) return { text: 'Reply stopped before it finished.', canContinue: true }
  return { text: 'This reply may be incomplete.', canContinue: false }
}

function AssistantAvatar() {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-highlight-soft text-foreground" aria-hidden>
      <ChefHat className="h-4 w-4" />
    </div>
  )
}

export default function AssistantPage() {
  const [input, setInput] = useState('')
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([])
  const [profile, setProfile] = useState<{ dietary_preferences?: string[]; allergies?: string[] } | null>(null)
  const [dataLoaded, setDataLoaded] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const autoContinues = useRef(0)

  const { messages, setMessages, sendMessage: sendChatMessage, regenerate, status, error, stop } = useChat<ChatMessage>({
    // Errors are shown under the reply (partial text is kept); demo mode falls back to an offline, pantry-aware reply.
    onError: () => {
      if (!isDemoMode()) return
      setMessages((prev) => {
        const question = prev.findLast((m) => m.role === 'user')
        const text = buildOfflineReply(question ? messageText(question) : '', pantryItems)
        return [...prev, { id: crypto.randomUUID(), role: 'assistant', parts: [{ type: 'text', text }], metadata: { finishReason: 'stop' } }]
      })
    },
    // Hit the output limit? Ask the model to pick up where it stopped (bounded, never on a normal finish).
    onFinish: ({ finishReason, isAbort, isError }) => {
      if (finishReason === 'length' && !isAbort && !isError && autoContinues.current < MAX_AUTO_CONTINUES) {
        autoContinues.current++
        setTimeout(continueReply) // let useChat finish settling this request first
      }
    },
  })
  const loading = status === 'submitted' || status === 'streaming'
  const lastMessage = messages.at(-1)
  // Show the typing dots until the first words of the reply arrive.
  const waiting = loading && !(lastMessage?.role === 'assistant' && messageText(lastMessage))
  const visibleMessages = messages.filter((msg) => msg.role === 'user' || messageText(msg))
  const notice = loading ? null : replyNotice(lastMessage, status === 'error' ? error : undefined)

  const loadContext = useCallback(async () => {
    const user = await getCurrentUser()
    if (!user) return
    // Paint the last-known pantry instantly, then refresh it.
    const cached = peekPantryItems(user.id)
    if (cached) { setPantryItems(cached); setDataLoaded(true) }
    const [items, prof] = await Promise.all([
      getPantryItems(user.id),
      getProfile(user.id),
    ])
    setPantryItems(items)
    setProfile(prof)
    setDataLoaded(true)
  }, [])

  useEffect(() => { loadContext() }, [loadContext])

  // Keep the newest message in view: scroll only the conversation pane, never the page.
  useEffect(() => {
    const el = scrollRef.current
    if (el && messages.length > 0) el.scrollTop = el.scrollHeight
  }, [messages, waiting])

  function sendMessage(text: string) {
    if (!text.trim() || loading) return
    setInput('')
    autoContinues.current = 0
    // useChat posts { id, messages, trigger, ... } to /api/chat; `body` is merged into that request body.
    sendChatMessage(
      { text: text.trim() },
      { body: { pantryContext: buildPantryContext(pantryItems, profile) } },
    )
    inputRef.current?.focus()
  }

  // No new message: useChat streams the answer into the last assistant reply, appending to it.
  function continueReply() {
    sendChatMessage(undefined, { body: { pantryContext: buildPantryContext(pantryItems, profile), continue: true } })
  }

  function retryReply() {
    autoContinues.current = 0
    regenerate({ body: { pantryContext: buildPantryContext(pantryItems, profile) } })
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends, Shift+Enter adds a line; ignore Enter while an IME is composing.
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  function clearChat() {
    stop()
    setMessages([])
    inputRef.current?.focus()
  }

  const pantrySummary = !dataLoaded
    ? 'Loading your pantry…'
    : pantryItems.length > 0
      ? `I already know the ${pantryItems.length} items in your pantry, so just ask.`
      : 'Add items to your pantry and I’ll tailor ideas to what you have.'

  return (
    <div className="mx-auto flex h-[calc(100dvh-13rem)] max-w-3xl flex-col lg:h-[calc(100dvh-4rem)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Food Assistant</h1>
          <p className="mt-1 text-sm text-muted-foreground">Your personal cooking assistant, powered by your pantry.</p>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearChat} className="shrink-0 gap-2 text-muted-foreground">
            <RotateCcw className="h-4 w-4" aria-hidden />
            New chat
          </Button>
        )}
      </div>

      {/* Conversation */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overscroll-contain"
        role="log"
        aria-live="polite"
        aria-busy={loading}
        aria-label="Conversation"
      >
        {visibleMessages.length === 0 && !waiting ? (
          <div className="flex min-h-full flex-col items-center justify-center-safe px-2 py-6 text-center animate-settle">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-highlight-soft" aria-hidden>
              <ChefHat className="h-6 w-6 text-foreground" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">What are we cooking today?</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">{pantrySummary}</p>
            <div className="mt-5 flex max-w-xl flex-wrap justify-center gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-full border-2 border-border bg-card px-3.5 py-1.5 text-sm text-foreground transition-colors hover:border-input hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5 py-2 pr-1">
            {visibleMessages.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end animate-settle">
                  <div className="max-w-[85%] whitespace-pre-wrap rounded-xl rounded-br-sm bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground">
                    {messageText(msg)}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex gap-3 animate-settle">
                  <AssistantAvatar />
                  <div className="min-w-0 max-w-[85%] rounded-xl rounded-tl-sm border-2 border-border bg-card px-4 py-3 text-foreground">
                    <ChatMarkdown content={messageText(msg)} />
                    {/* The last reply gets the full notice below; earlier cut-off replies keep a quiet flag. */}
                    {msg !== lastMessage && msg.metadata?.finishReason !== 'stop' && (
                      <p className="mt-2 text-xs text-muted-foreground">This reply is incomplete.</p>
                    )}
                  </div>
                </div>
              )
            )}

            {loading && !waiting && (
              <p className="pl-11 text-xs text-muted-foreground motion-safe:animate-pulse">Still writing…</p>
            )}

            {notice && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-11 text-xs text-muted-foreground" role="status">
                <span>{notice.text}</span>
                {notice.canContinue && (
                  <button type="button" onClick={continueReply} className="font-medium text-foreground underline underline-offset-2 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    Continue
                  </button>
                )}
                <button type="button" onClick={retryReply} className="font-medium text-foreground underline underline-offset-2 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  Retry
                </button>
              </div>
            )}

            {waiting && (
              <div className="flex gap-3">
                <AssistantAvatar />
                <div className="flex items-center gap-1 rounded-xl rounded-tl-sm border-2 border-border bg-card px-4 py-3.5">
                  <span className="sr-only">Assistant is typing</span>
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-muted-foreground motion-safe:animate-bounce"
                      style={{ animationDelay: `${i * 150}ms` }}
                      aria-hidden
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        className="pt-3"
        onSubmit={(e) => { e.preventDefault(); sendMessage(input) }}
      >
        <div className="flex items-end gap-2 rounded-2xl border-2 border-input bg-card p-2 pl-4 transition-colors focus-within:border-ring">
          <label htmlFor="assistant-input" className="sr-only">Message the AI Food Assistant</label>
          <textarea
            id="assistant-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about cooking or your pantry..."
            rows={1}
            autoFocus
            className="max-h-40 min-h-[2.25rem] flex-1 resize-none bg-transparent py-2 text-base text-foreground [field-sizing:content] placeholder:text-muted-foreground focus:outline-none sm:text-sm"
          />
          {loading ? (
            <Button
              type="button"
              onClick={() => stop()}
              variant="outline"
              size="icon"
              className="h-9 w-9 shrink-0 rounded-full"
              aria-label="Stop generating"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={!input.trim()}
              size="icon"
              className="h-9 w-9 shrink-0 rounded-full"
              aria-label="Send message"
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className={cn('h-1.5 w-1.5 rounded-full', dataLoaded ? 'bg-success' : 'bg-muted-foreground')} aria-hidden />
            Groq AI · Pantry context {dataLoaded ? 'enabled' : 'loading'}
          </span>
          <span className="hidden sm:inline">Enter to send · Shift + Enter for a new line</span>
        </div>
      </form>
    </div>
  )
}
