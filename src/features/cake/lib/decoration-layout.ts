import type {
  CakeRecipe,
  CakeTierDetail,
  CakeTopping,
} from '../../../shared/models/cake.ts'
import { tierRadii } from './surface.ts'

export function getTierDecoration(
  recipe: CakeRecipe,
  tier: CakeRecipe['tiers'],
) {
  const detail = recipe.tierDetails?.find((item) => item.tier === tier)
  let border: CakeTierDetail['border']
  let frosting: CakeTierDetail['frosting']
  if (recipe.decoration === 'floral')
    border = {
      style: 'rosette',
      color: recipe.accentColor,
      size: 1,
      spacing: 1.25,
    }
  if (recipe.decoration === 'pearls')
    border = { style: 'pearl', color: recipe.accentColor, size: 1, spacing: 1 }
  if (recipe.decoration === 'chocolate' && tier === recipe.tiers)
    frosting = { style: 'drip', color: '#63382c' }
  if (recipe.decoration === 'ribbon')
    frosting = { style: 'ribbon', color: recipe.accentColor }
  return {
    border: detail?.border === undefined ? border : detail.border,
    frosting: detail?.frosting === undefined ? frosting : detail.frosting,
  }
}

export function getBorderCount(radius: number, size: number, spacing: number) {
  return Math.max(8, Math.min(64, Math.round((radius * 34) / (size * spacing))))
}

export function getToppingPosition(
  topping: CakeTopping,
  tiers: CakeRecipe['tiers'],
) {
  const radius = tierRadii[topping.tier - 1]
  const nextRadius = tierRadii.at(topping.tier) ?? 0
  const onLedge = topping.tier < tiers
  const scale = topping.size * (onLedge ? 0.75 : 1)
  const footprint = 0.145 * scale
  // Lower tiers offer a ledge. Offset the center to clear both adjacent edges.
  const inner = onLedge ? nextRadius + footprint + 0.01 : 0
  const outer = radius - footprint
  const distance = inner + Math.max(0, outer - inner) * topping.distance
  const angle = (topping.angle * Math.PI) / 180
  return {
    x: Math.sin(angle) * distance,
    z: Math.cos(angle) * distance,
    y: topping.tier * 0.67,
    scale,
  }
}

export function dripDepth(angle: number) {
  return (
    0.055 +
    0.2 *
      ((1 + Math.cos(angle * 11)) / 2) ** 4 *
      (0.68 + 0.32 * Math.cos(angle * 3 + 0.6) ** 2)
  )
}

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function topperLines(text: string) {
  const chars = [...graphemes.segment(text.trim().replace(/\s+/gu, ' '))].map(
    ({ segment }) => segment,
  )
  const lineLength = Math.max(21, Math.ceil(chars.length / 3))
  const lines: string[] = []
  while (chars.length > lineLength && lines.length < 2) {
    const split = chars.slice(0, lineLength + 1).lastIndexOf(' ')
    lines.push(
      chars
        .splice(0, split > lineLength * 0.65 ? split : lineLength)
        .join('')
        .trim(),
    )
    if (chars[0] === ' ') chars.shift()
  }
  if (chars.length > 0) lines.push(chars.join(''))
  return lines
}
