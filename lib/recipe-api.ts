import type { PantryItem, Recipe, RecipeMatch } from '@/types'
import { isDemoMode } from '@/lib/demo'
import { SAMPLE_RECIPES } from '@/lib/data'
import { matchRecipesToPantry } from '@/lib/recipes'
import { peekCached, remember } from '@/lib/db/cache'

// Same pantry + filters => same TheMealDB results, so Dashboard and Recipes share one search per pantry state.
// Any pantry change produces a new key, which is the invalidation.
const recipesKey = (pantryItems: PantryItem[], dietaryFilters: string[]) =>
  `recipes:${isDemoMode() ? 'demo' : 'live'}:${pantryItems.map((item) => item.name).join(',')}|${dietaryFilters.join(',')}`

export function peekRecipesForPantry(pantryItems: PantryItem[], dietaryFilters: string[] = []): Recipe[] | undefined {
  return peekCached<Recipe[]>(recipesKey(pantryItems, dietaryFilters))
}

export async function getRecipesForPantry(
  pantryItems: PantryItem[],
  dietaryFilters: string[] = []
): Promise<Recipe[]> {
  const key = recipesKey(pantryItems, dietaryFilters)
  const cached = peekCached<Recipe[]>(key)
  if (cached) return cached
  if (!isDemoMode()) return remember(key, await fetchRecipes(pantryItems, dietaryFilters))
  // Demo: local recipes always work; live TheMealDB results are a bonus when reachable (only cached when they arrived).
  try {
    return remember(key, [...SAMPLE_RECIPES, ...await fetchRecipes(pantryItems, dietaryFilters)])
  } catch {
    return SAMPLE_RECIPES
  }
}

async function fetchRecipes(
  pantryItems: PantryItem[],
  dietaryFilters: string[] = []
): Promise<Recipe[]> {
  if (pantryItems.length === 0) return []

  const params = new URLSearchParams({
    ingredients: pantryItems.map((item) => item.name).join(','),
  })
  if (dietaryFilters.length > 0) params.set('dietary', dietaryFilters.join(','))

  const response = await fetch(`/api/recipes?${params}`, { cache: 'no-store' })
  const data: unknown = await response.json()
  if (!response.ok) {
    const message = data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
      ? data.error
      : 'Failed to search for recipes.'
    throw new Error(message)
  }
  const recipes = data && typeof data === 'object' && 'recipes' in data
    ? data.recipes
    : null
  if (!Array.isArray(recipes)) {
    throw new Error('Recipe search returned invalid data.')
  }
  return recipes as Recipe[]
}

export async function getTopRecipes(
  pantryItems: PantryItem[],
  count = 3,
  dietaryFilters: string[] = []
): Promise<RecipeMatch[]> {
  const recipes = await getRecipesForPantry(pantryItems, dietaryFilters)
  return matchRecipesToPantry(pantryItems, recipes, dietaryFilters).slice(0, count)
}

/** Top matches from already-cached recipes, or undefined when a search is still needed. */
export function peekTopRecipes(pantryItems: PantryItem[], count = 3): RecipeMatch[] | undefined {
  const recipes = peekRecipesForPantry(pantryItems)
  return recipes && matchRecipesToPantry(pantryItems, recipes, []).slice(0, count)
}
