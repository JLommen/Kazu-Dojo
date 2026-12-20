import type { Pattern } from '@/japanese/patterns'
import { pickRandom } from '@/japanese/random'

/** Share of items that repeat a missed pattern. The rest stays random. */
const REPEAT_CHANCE = 0.5

/** How many random items to search for one with a missed pattern. */
const CANDIDATES = 200

interface PickOptions<T> {
  generate: () => T
  /** The item as text, to tell whether two items are the same. */
  format: (item: T) => string
  patternsOf: (item: T) => Pattern[]
  missed: Pattern[]
  previous?: T
}

/**
 * Picks the next item. About half of the time that is a new item with a pattern that was missed
 * before, but never one from the item just shown: repeating it right away wouldn't test memory.
 */
export function pickItem<T>(options: PickOptions<T>): T {
  const { patternsOf, missed, previous } = options
  const justShown = previous === undefined ? [] : patternsOf(previous)
  const targets = new Set(missed.filter((pattern) => !justShown.includes(pattern)))
  if (targets.size === 0 || Math.random() >= REPEAT_CHANCE) return generateOther(options)

  // Group by pattern first, so that a rare pattern gets the same chance as a common one
  const found = new Map<Pattern, T[]>()
  for (let i = 0; i < CANDIDATES; i++) {
    const item = options.generate()
    for (const pattern of patternsOf(item)) {
      if (targets.has(pattern)) found.set(pattern, [...(found.get(pattern) ?? []), item])
    }
  }
  // The current settings may not produce any of the missed patterns
  return found.size > 0 ? pickRandom(pickRandom([...found.values()])) : generateOther(options)
}

/** A random item that isn't the one just shown. */
function generateOther<T>({ generate, format, previous }: PickOptions<T>): T {
  let item = generate()
  for (let i = 0; i < CANDIDATES && previous !== undefined; i++) {
    if (format(item) !== format(previous)) break
    item = generate()
  }
  return item
}
