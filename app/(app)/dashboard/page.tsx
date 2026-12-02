'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Package, CheckCircle2, Clock, ShoppingCart, ChefHat, Plus, TrendingDown, MessageSquare } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { RecipeCard } from '@/components/recipes/RecipeCard'
import { getCurrentUser } from '@/lib/current-user'
import { getPantryItems, peekPantryItems } from '@/lib/db/pantry'
import { getShoppingItems, peekShoppingItems } from '@/lib/db/shopping'
import { getTopRecipes, peekTopRecipes } from '@/lib/recipe-api'
import { cn, daysUntilExpiry, isExpiringSoon, isExpired, isLowStock, formatDate, getCategoryIcon } from '@/lib/utils'
import type { PantryItem, ShoppingItem, RecipeMatch } from '@/types'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PantryItemForm } from '@/components/pantry/PantryItemForm'
import { addPantryItem } from '@/lib/db/pantry'
import { addShoppingItem } from '@/lib/db/shopping'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'

// Navigation shortcuts. Below lg the bottom tab bar already offers these, so they show on desktop only.
const QUICK_LINKS = [
  { label: 'Find recipes', href: '/recipes', icon: ChefHat },
  { label: 'Shopping list', href: '/shopping', icon: ShoppingCart },
  { label: 'Ask AI', href: '/assistant', icon: MessageSquare },
]

function expiryLabel(dateStr: string | null): string {
  const d = daysUntilExpiry(dateStr)
  if (d === null) return formatDate(dateStr)
  if (d < -1) return `Expired ${-d} days ago`
  if (d === -1) return 'Expired yesterday'
  if (d === 0) return 'Today'
  if (d === 1) return 'Tomorrow'
  return `In ${d} days`
}

function StatCard({ icon: Icon, label, value, sub, color, urgent }: {
  icon: React.ElementType; label: string; value: number | string; sub?: string; color: string; urgent?: boolean
}) {
  return (
    <Card className={cn(urgent && 'border-destructive/40')}>
      <CardContent className="flex items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="font-heading text-2xl font-bold leading-tight text-foreground">{value}</p>
          {sub && (
            <p className={cn('truncate text-xs', urgent ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
              {sub}
            </p>
          )}
        </div>
        <div className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg sm:flex ${color}`}>
          <Icon className="h-5 w-5" aria-hidden />
        </div>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const [userId, setUserId] = useState<string | null>(null)
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([])
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([])
  const [topRecipes, setTopRecipes] = useState<RecipeMatch[]>([])
  const [loading, setLoading] = useState(true)
  // Recipe suggestions come from an external search (~1s); they load on their own so they never block the page.
  const [recipesLoading, setRecipesLoading] = useState(true)
  const [addingItem, setAddingItem] = useState(false)

  const loadData = useCallback(async (uid: string) => {
    const cachedPantry = peekPantryItems(uid)
    const cachedShopping = peekShoppingItems(uid)
    if (cachedPantry && cachedShopping) {
      setPantryItems(cachedPantry)
      setShoppingItems(cachedShopping)
      setLoading(false)
      const cachedTop = peekTopRecipes(cachedPantry, 3)
      if (cachedTop) { setTopRecipes(cachedTop); setRecipesLoading(false) }
    }

    let pantry: PantryItem[]
    try {
      const [p, shopping] = await Promise.all([
        getPantryItems(uid),
        getShoppingItems(uid),
      ])
      pantry = p
      setPantryItems(pantry)
      setShoppingItems(shopping)
    } catch (err) {
      console.error(err)
      toast.error('Failed to load dashboard data')
      setRecipesLoading(false)
      return
    } finally {
      setLoading(false)
    }

    try {
      setTopRecipes(await getTopRecipes(pantry, 3))
    } catch (err) {
      console.error(err)
      toast.error(err instanceof Error ? err.message : 'Failed to load recipe suggestions')
      setTopRecipes([])
    } finally {
      setRecipesLoading(false)
    }
  }, [])

  useEffect(() => {
    getCurrentUser().then((user) => {
      if (user) {
        setUserId(user.id)
        loadData(user.id)
      }
    })
  }, [loadData])

  const lowStockItems = pantryItems.filter(isLowStock)
  const expiringItems = pantryItems.filter(i => !isExpired(i.expiry_date) && isExpiringSoon(i.expiry_date))
  const expiredItems = pantryItems.filter(i => isExpired(i.expiry_date))
  const pendingShopping = shoppingItems.filter(i => !i.checked)
  // Oldest first: expired items lead, then whatever expires soonest. ISO dates sort as strings.
  const useFirst = [...expiredItems, ...expiringItems].sort((a, b) => a.expiry_date!.localeCompare(b.expiry_date!))

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm">
          {new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>
      <nav aria-label="Quick actions" className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setAddingItem(true)} disabled={loading} className="gap-2">
          <Plus className="h-4 w-4" aria-hidden />
          Add item
        </Button>
        {QUICK_LINKS.map(({ label, href, icon: Icon }) => (
          <Button key={href} size="sm" variant="outline" asChild className="hidden gap-2 lg:inline-flex">
            <Link href={href}>
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </Link>
          </Button>
        ))}
      </nav>
    </div>
  )

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-[90px]" />
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 grid sm:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-72" />
            ))}
          </div>
          <div className="space-y-4">
            <Skeleton className="h-52" />
            <Skeleton className="h-40" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {header}

      {/* Pantry at a glance */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={Package}
          label="Pantry items"
          value={pantryItems.length}
          sub={`${pantryItems.length === 1 ? '1 item' : `${pantryItems.length} items`} in stock`}
          color="bg-secondary text-primary"
        />
        <StatCard
          icon={TrendingDown}
          label="Running low"
          value={lowStockItems.length}
          sub={lowStockItems.length > 0 ? `${lowStockItems.map(i => i.name).slice(0, 2).join(', ')}` : 'All well stocked'}
          color="bg-warning-soft text-warning"
        />
        <StatCard
          icon={Clock}
          label="Expiring soon"
          value={expiringItems.length + expiredItems.length}
          sub={expiredItems.length > 0 ? `${expiredItems.length} already expired` : 'Within 7 days'}
          color={expiredItems.length > 0 ? 'bg-destructive-soft text-destructive' : 'bg-warning-soft text-warning'}
          urgent={expiredItems.length > 0}
        />
        <StatCard
          icon={ShoppingCart}
          label="Shopping list"
          value={pendingShopping.length}
          sub="items to buy"
          color="bg-secondary text-primary"
        />
      </div>

      {/* Desktop: recipes on the left, attention + shopping stacked on the right.
          Tablet: attention and shopping side by side, recipes below.
          Phone: DOM order — what needs using, then what to cook, then what to buy. */}
      <div className="grid gap-6 md:grid-cols-2 md:items-start lg:grid-cols-3">
        {/* Use these first */}
        <Card className={cn('lg:col-start-3 lg:row-start-1', expiredItems.length > 0 && 'border-destructive/40')}>
          <CardHeader className="p-4 pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className={cn('h-4 w-4', expiredItems.length > 0 ? 'text-destructive' : 'text-warning')} aria-hidden />
              Use these first
              {useFirst.length > 0 && (
                <Badge variant={expiredItems.length > 0 ? 'destructive' : 'warning'} className="ml-auto text-xs">
                  {useFirst.length}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {useFirst.length > 0 ? (
              <>
                <ul className="-mx-2 space-y-0.5">
                  {useFirst.slice(0, 5).map((item) => {
                    const CategoryIcon = getCategoryIcon(item.category)
                    const expired = isExpired(item.expiry_date)
                    return (
                      <li
                        key={item.id}
                        className={cn(
                          'flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm',
                          expired && 'bg-destructive-soft'
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <CategoryIcon className={cn('h-4 w-4 shrink-0', expired ? 'text-destructive' : 'text-muted-foreground')} aria-hidden />
                          <span className="truncate capitalize">{item.name}</span>
                        </div>
                        <Badge
                          variant={expired ? 'destructive' : 'warning'}
                          className="text-xs shrink-0"
                          title={formatDate(item.expiry_date)}
                        >
                          {expiryLabel(item.expiry_date)}
                        </Badge>
                      </li>
                    )
                  })}
                </ul>
                <Link href="/pantry" className="mt-2 inline-block text-xs text-primary hover:underline font-medium">
                  {useFirst.length > 5 ? `+${useFirst.length - 5} more · view pantry →` : 'View all pantry items →'}
                </Link>
              </>
            ) : (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden />
                Nothing expires in the next 7 days
              </p>
            )}
          </CardContent>
        </Card>

        {/* Cook tonight */}
        <section className="space-y-3 md:order-last md:col-span-2 lg:order-none lg:col-start-1 lg:row-start-1 lg:row-span-2" aria-labelledby="cook-tonight">
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="cook-tonight" className="text-lg font-semibold text-foreground">Cook tonight</h2>
            {topRecipes.length > 0 && (
              <p className="text-xs text-muted-foreground">Best matches for what you have</p>
            )}
          </div>
          {recipesLoading ? (
            <div className="grid sm:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading recipe suggestions">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-72" />
              ))}
            </div>
          ) : topRecipes.length > 0 ? (
            <div className="grid sm:grid-cols-3 gap-4">
              {topRecipes.map((match) => (
                <RecipeCard
                  key={match.recipe.id}
                  match={match}
                  compact
                  onAddToShopping={async (items) => {
                    if (!userId) return
                    try {
                      for (const item of items) {
                        await addShoppingItem({
                          user_id: userId,
                          name: item.name!,
                          quantity: item.quantity || 1,
                          unit: item.unit || 'pcs',
                          category: item.category || 'other',
                          checked: false,
                          recipe_id: null,
                          recipe_name: item.recipe_name || null,
                          notes: null,
                        })
                      }
                      toast.success('Added to shopping list')
                      loadData(userId)
                    } catch {
                      toast.error('Failed to add items')
                    }
                  }}
                />
              ))}
            </div>
          ) : (
            <Card>
              <EmptyState
                icon={ChefHat}
                title="Add pantry items to see recipe suggestions"
                action={
                  <Button size="sm" onClick={() => setAddingItem(true)}>
                    Add your first item
                  </Button>
                }
              />
            </Card>
          )}
        </section>

        {/* Shopping list preview */}
        <Card className="lg:col-start-3 lg:row-start-2">
          <CardHeader className="p-4 pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-primary" aria-hidden />
              Shopping list
              {pendingShopping.length > 0 && (
                <Badge variant="secondary" className="ml-auto text-xs">
                  {pendingShopping.length}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {pendingShopping.length > 0 ? (
              <div className="space-y-2">
                {pendingShopping.slice(0, 5).map((item) => (
                  <div key={item.id} className="flex items-center gap-2 text-sm">
                    <div className="h-4 w-4 rounded border border-input shrink-0" aria-hidden />
                    <span className="truncate capitalize">{item.name}</span>
                    <span className="text-muted-foreground text-xs ml-auto shrink-0">{item.quantity} {item.unit}</span>
                  </div>
                ))}
                <Link href="/shopping" className="text-xs text-primary hover:underline font-medium block pt-1">
                  {pendingShopping.length > 5 ? `+${pendingShopping.length - 5} more · view full list →` : 'View full list →'}
                </Link>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">Your shopping list is empty</p>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/shopping">Add items</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add item dialog */}
      <Dialog open={addingItem} onOpenChange={setAddingItem}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add pantry item</DialogTitle>
          </DialogHeader>
          {userId && (
            <PantryItemForm
              userId={userId}
              onCancel={() => setAddingItem(false)}
              onSubmit={async (data) => {
                await addPantryItem(data)
                toast.success(`${data.name} added to pantry`)
                setAddingItem(false)
                loadData(userId)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
