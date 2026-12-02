'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChefHat, CheckCircle2, XCircle, Play, Bookmark, ShoppingCart } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { generateYouTubeSearchUrl } from '@/lib/utils'
import type { RecipeMatch, ShoppingItem } from '@/types'

type Props = {
  match: RecipeMatch
  onSave?: () => void
  onAddToShopping?: (items: Partial<ShoppingItem>[]) => void
  isSaved?: boolean
  /** Shorter card for previews: smaller image, no description or tags. */
  compact?: boolean
}

const difficultyColor = {
  easy: 'success',
  medium: 'warning',
  hard: 'destructive',
} as const

function RecipeImagePlaceholder({ className }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center bg-muted ${className ?? ''}`}>
      <ChefHat className="h-10 w-10 text-muted-foreground" aria-hidden />
    </div>
  )
}

function RecipeImage({ recipe, className }: { recipe: Props['match']['recipe']; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (recipe.image_url && !failed) {
    return (
      <div className={`relative overflow-hidden ${className ?? ''}`}>
        <Image
          src={recipe.image_url}
          alt={recipe.name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      </div>
    )
  }
  return <RecipeImagePlaceholder className={className} />
}

export function RecipeCard({ match, onSave, onAddToShopping, isSaved, compact }: Props) {
  const [open, setOpen] = useState(false)
  const { recipe, availableIngredients, missingIngredients, matchPercentage } = match

  function handleAddMissing() {
    if (!onAddToShopping) return
    onAddToShopping(
      missingIngredients.map((ing) => ({
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit as ShoppingItem['unit'],
        category: 'other' as const,
        recipe_name: recipe.name,
        checked: false,
      }))
    )
  }

  return (
    <>
      <Card className="overflow-hidden hover:border-input transition-colors cursor-pointer" onClick={() => setOpen(true)}>
        <RecipeImage recipe={recipe} className={compact ? 'h-28 w-full' : 'h-36 w-full'} />
        <CardHeader className={compact ? 'p-4 pb-2' : 'pb-3'}>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base leading-snug">{recipe.name}</CardTitle>
            <Badge variant={difficultyColor[recipe.difficulty]} className="shrink-0 capitalize">
              {recipe.difficulty}
            </Badge>
          </div>
          {!compact && <p className="text-sm text-muted-foreground line-clamp-2">{recipe.description}</p>}
        </CardHeader>
        <CardContent className={compact ? 'space-y-2.5 p-4 pt-0' : 'space-y-3'}>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>{availableIngredients.length} of {recipe.ingredients.filter(i => !i.optional).length} ingredients on hand</span>
              <span className="font-medium">{matchPercentage}%</span>
            </div>
            <Progress value={matchPercentage} className="h-1.5" />
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <ChefHat className="h-3.5 w-3.5" />
              {recipe.cuisine}
            </div>
          </div>

          {!compact && (
            <div className="flex flex-wrap gap-1">
              {(recipe.dietary_tags ?? []).slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs capitalize">{tag}</Badge>
              ))}
            </div>
          )}

          {missingIngredients.length > 0 && (
            <p className="text-xs text-warning bg-warning-soft rounded-lg px-2 py-1.5">
              Missing: {missingIngredients.slice(0, 2).map(i => i.name).join(', ')}
              {missingIngredients.length > 2 && ` +${missingIngredients.length - 2} more`}
            </p>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
          <RecipeImage recipe={recipe} className="h-48 w-full" />

          <div className="px-6 pt-6">
            <DialogHeader>
              <DialogTitle className="text-xl">{recipe.name}</DialogTitle>
            </DialogHeader>
          </div>

          <div className="space-y-5 px-6 pb-6">
            <p className="text-muted-foreground">{recipe.description}</p>

            <div className="flex flex-wrap gap-2">
              <Badge variant={difficultyColor[recipe.difficulty]} className="capitalize">{recipe.difficulty}</Badge>
              <Badge variant="secondary">{recipe.cuisine}</Badge>
              <Badge variant="outline">Serves {recipe.servings}</Badge>
              {(recipe.dietary_tags ?? []).map(t => (
                <Badge key={t} variant="info" className="capitalize">{t}</Badge>
              ))}
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-foreground">Ingredients</h4>
              <div className="grid gap-1.5">
                {recipe.ingredients.map((ing) => {
                  const have = availableIngredients.includes(ing.name)
                  return (
                    <div key={ing.name} className="flex items-center gap-2 text-sm">
                      {have ? (
                        <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-destructive shrink-0" />
                      )}
                      <span className={have ? 'text-foreground' : 'text-muted-foreground'}>
                        {ing.quantity} {ing.unit} {ing.name}
                        {ing.optional && <span className="text-xs text-muted-foreground ml-1">(optional)</span>}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-foreground">Instructions</h4>
              <ol className="space-y-2">
                {recipe.instructions.map((step, i) => (
                  <li key={i} className="flex gap-3 text-sm text-foreground">
                    <span className="flex-shrink-0 flex items-center justify-center h-6 w-6 rounded-full bg-secondary text-primary font-semibold text-xs">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t">
              {missingIngredients.length > 0 && onAddToShopping && (
                <Button variant="outline" size="sm" className="gap-2" onClick={handleAddMissing}>
                  <ShoppingCart className="h-4 w-4" />
                  Add {missingIngredients.length} missing to shopping list
                </Button>
              )}
              {onSave && (
                <Button variant="outline" size="sm" className="gap-2" onClick={onSave} disabled={isSaved}>
                  <Bookmark className="h-4 w-4" />
                  {isSaved ? 'Saved' : 'Save recipe'}
                </Button>
              )}
              <a
                href={generateYouTubeSearchUrl(recipe.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-destructive hover:text-destructive border border-destructive/30 rounded-lg px-3 py-1.5 hover:bg-destructive-soft transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <Play className="h-4 w-4" />
                Watch on YouTube
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
