import type { CardElement, ElementFrame } from '../models/card.ts'
import { STICKER_CATEGORIES } from '../stickers/stickers-catalog.ts'

// Keep decorations in the outer margin so long messages remain readable.
const layouts = {
  corners: [
    [7, 12, 13, -18],
    [93, 88, 13, 16],
  ],
  diagonal: [
    [8, 88, 14, -12],
    [92, 12, 14, 14],
  ],
  confetti: [
    [7, 12, 10, -20],
    [50, 8, 9, 8],
    [93, 88, 11, 18],
  ],
  garland: [
    [12, 9, 11, -16],
    [50, 8, 10, 0],
    [88, 9, 11, 16],
  ],
  footer: [
    [12, 91, 12, -12],
    [50, 92, 11, 0],
    [88, 91, 12, 12],
  ],
  border: [
    [6, 20, 10, -15],
    [94, 20, 10, 15],
    [6, 80, 10, 15],
    [94, 80, 10, -15],
  ],
} satisfies Record<string, number[][]>

export type StickerDesign = {
  category: string
  layout: keyof typeof layouts
  picks: number[]
}

export function decoratePages(
  templateId: string,
  pageIds: string[],
  design: StickerDesign,
): CardElement[] {
  const category = STICKER_CATEGORIES.find(
    (item) => item.id === design.category,
  )
  if (!category)
    throw new Error(`Unknown template sticker category: ${design.category}`)
  return pageIds.flatMap((pageId, pageIndex) => {
    const layoutNames = Object.keys(layouts) as (keyof typeof layouts)[]
    const layout =
      pageIndex === 0
        ? design.layout
        : layoutNames[
            (layoutNames.indexOf(design.layout) + pageIndex) %
              layoutNames.length
          ]
    return layouts[layout].map(([x, y, width, rotation], index) => {
      const pick = design.picks[(index + pageIndex) % design.picks.length]
      const sticker = category.stickers[pick - 1]
      if (!sticker)
        throw new Error(`Unknown template sticker: ${design.category}/${pick}`)
      const frame: ElementFrame = {
        x,
        y,
        width,
        rotation,
        ratio: 1,
        opacity: 1,
      }
      return {
        id: `${templateId}-${pageIndex}-${index}`,
        pageId,
        shape: 'sticker',
        stickerSrc: sticker.src,
        text: `${category.name} · ${pick}`,
        color: 'theme',
        fontSize: 14,
        fontFamily: 'handwriting',
        bg: 'transparent',
        frame,
      }
    })
  })
}
