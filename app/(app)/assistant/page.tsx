'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useChat } from '@ai-sdk/react'
import { APICallError, type UIMessage } from 'ai'
import { Send, Bot, User, Sparkles, RefreshCw, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { getCurrentUser } from '@/lib/current-user'
import { getPantryItems } from '@/lib/db/pantry'
import { getProfile } from '@/lib/db/profile'
import { isExpiringSoon, isExpired, daysUntilExpiry } from '@/lib/utils'
import { isDemoMode } from '@/lib/demo'
import { SAMPLE_RECIPES } from '@/lib/data'
import { matchRecipesToPantry } from '@/lib/recipes'
import type { PantryItem } from '@/types'
import { cn } from '@/lib/utils'
import { ChatMarkdown } from '@/components/assistant/ChatMarkdown'

const QUICK_PROMPTS = [
  "What can I make with what I have?",
  "Suggest meals using ingredients expiring soon",
  "I want something quick and easy for dinner",
  "What's a good substitute for eggs in baking?",
  "How do I use up leftover chicken?",
  "Give me a healthy lunch idea",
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

function messageText(message: UIMessage): string {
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

export default function AssistantPage() {
  const [input, setInput] = useState('')
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([])
  const [profile, setProfile] = useState<{ dietary_preferences?: string[]; allergies?: string[] } | null>(null)
  const [dataLoaded, setDataLoaded] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const { messages, setMessages, sendMessage: sendChatMessage, status, stop } = useChat({
    // Show failures in the chat as before; demo mode falls back to an offline, pantry-aware reply.
    onError: (error) => {
      setMessages((prev) => {
        const question = prev.findLast((m) => m.role === 'user')
        const text = isDemoMode()
          ? buildOfflineReply(question ? messageText(question) : '', pantryItems)
          : chatErrorText(error)
        return [...prev, { id: crypto.randomUUID(), role: 'assistant', parts: [{ type: 'text', text }] }]
      })
    },
  })
  const loading = status === 'submitted' || status === 'streaming'
  const lastMessage = messages.at(-1)
  // Show the typing dots until the first words of the reply arrive.
  const waiting = loading && !(lastMessage?.role === 'assistant' && messageText(lastMessage))

  const loadContext = useCallback(async () => {
    const user = await getCurrentUser()
    if (!user) return
    const [items, prof] = await Promise.all([
      getPantryItems(user.id),
      getProfile(user.id),
    ])
    setPantryItems(items)
    setProfile(prof)
    setDataLoaded(true)
  }, [])

  useEffect(() => { loadContext() }, [loadContext])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function sendMessage(text: string) {
    if (!text.trim() || loading) return
    setInput('')
    // useChat posts { id, messages, trigger, ... } to /api/chat; `body` is merged into that request body.
    sendChatMessage(
      { text: text.trim() },
      { body: { pantryContext: buildPantryContext(pantryItems, profile) } },
    )
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  function clearChat() {
    setMessages([])
  }

  return (
    <div className="flex flex-col h-[calc(100dvh-13rem)] lg:h-[calc(100dvh-4rem)] max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-highlight">
            <Sparkles className="h-5 w-5 text-primary" aria-hidden />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">AI Food Assistant</h1>
            <p className="text-sm text-muted-foreground">
              {dataLoaded
                ? `Knows about your ${pantryItems.length} pantry items`
                : 'Loading your pantry context…'}
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearChat} className="gap-2 text-muted-foreground">
            <RefreshCw className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {messages.length === 0 && (
          <div className="space-y-6 py-6">
            <div className="text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-highlight-soft mx-auto mb-3">
                <Bot className="h-8 w-8 text-foreground" />
              </div>
              <h2 className="font-semibold text-foreground">What would you like to cook?</h2>
              <p className="text-sm text-muted-foreground mt-1">
                I can suggest recipes, answer cooking questions, and help you use up ingredients before they expire.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="text-left text-sm rounded-lg border-2 border-border bg-card px-4 py-3 hover:border-input hover:bg-accent transition-colors text-foreground"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.filter((msg) => msg.role === 'user' || messageText(msg)).map((msg) => (
          <div
            key={msg.id}
            className={cn(
              'flex gap-3',
              msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
            )}
          >
            <div className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
              msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-highlight-soft text-foreground'
            )}>
              {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>
            <div className={cn(
              'max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed',
              msg.role === 'user'
                ? 'bg-primary text-primary-foreground rounded-tr-sm whitespace-pre-wrap'
                : 'bg-card border-2 text-foreground rounded-tl-sm'
            )}>
              {msg.role === 'assistant' ? <ChatMarkdown content={messageText(msg)} /> : messageText(msg)}
            </div>
          </div>
        ))}

        {waiting && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-highlight-soft text-foreground">
              <Bot className="h-4 w-4" />
            </div>
            <div className="bg-card border-2 rounded-xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="pt-4 border-t mt-4">
        <div className="flex gap-2 items-end">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about recipes, substitutions, techniques…"
            className="min-h-[44px] max-h-32 resize-none"
            rows={1}
          />
          {loading ? (
            <Button
              onClick={() => stop()}
              variant="outline"
              size="icon"
              className="h-11 w-11 shrink-0"
              aria-label="Stop generating"
            >
              <Square className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={() => sendMessage(input)}
              disabled={!input.trim()}
              size="icon"
              className="h-11 w-11 shrink-0"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Powered by Groq — your pantry context is included automatically · Press Enter to send
        </p>
      </div>
    </div>
  )
}
