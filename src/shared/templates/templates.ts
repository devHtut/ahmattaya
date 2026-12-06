import { t } from '../i18n/locale.ts'
import type { CardConfig, Occasion } from '../models/card'
import { createCake } from '../models/cake.ts'
import { createOpening } from '../models/opening.ts'
import { createMusic } from '../models/music.ts'
import { createAppearance } from './card-styles.ts'
import { createWeddingEvent, createAnniversaryEvent } from '../models/event.ts'

export const occasions: {
  id: Occasion
  icon: string
  name: string
  description: string
}[] = [
  {
    id: 'birthday',
    icon: '🎂',
    name: 'Birthday Card',
    get description() {
      return t('သူ့ရဲ့နေ့လေးကို ပိုထူးခြားစေဖို့')
    },
  },
  {
    id: 'wedding-invitation',
    icon: '💌',
    name: 'Wedding Invitation',
    get description() {
      return t('အတူတူ စတင်မယ့် ဘဝခရီးအတွက်')
    },
  },
  {
    id: 'wedding-wish',
    icon: '💐',
    name: 'Wedding Wish',
    get description() {
      return t('မောင်နှံနှစ်ဦးအတွက် ဆုမွန်ကောင်း')
    },
  },
  {
    id: 'anniversary',
    icon: '💖',
    name: 'Anniversary Card',
    get description() {
      return t('အတူဖြတ်သန်းခဲ့တဲ့ အမှတ်တရများ')
    },
  },
]
const titles: Record<Occasion, string> = {
  birthday: 'Happy Birthday! 🎂',
  get 'wedding-invitation'() {
    return t('ကျွန်တော်တို့ မင်္ဂလာပွဲကို ဖိတ်ခေါ်ပါတယ်')
  },
  get 'wedding-wish'() {
    return t('ပျော်ရွှင်ချမ်းမြေ့တဲ့ ဘဝခရီးလေး ဖြစ်ပါစေ')
  },
  anniversary: 'Happy Anniversary! 💖',
}
export function createCard(occasion: Occasion): CardConfig {
  return {
    schemaVersion: 10,
    background: null,
    occasion,
    senderName: '',
    receiverName: '',
    title: titles[occasion],
    message: '',
    cake: createCake(),
    opening: createOpening(occasion),
    music: createMusic(),
    event:
      occasion === 'wedding-invitation'
        ? { wedding: createWeddingEvent() }
        : occasion === 'anniversary'
          ? { anniversary: createAnniversaryEvent() }
          : {},
    pages: [],
    photos: [],
    elements: [],
    theme: 'lavender',
    appearance: createAppearance('lavender'),
  }
}

// Preserve personal content when switching occasions. Only replace an untouched
// default title; a creator's custom title belongs to their draft.
export function changeOccasion(
  card: CardConfig,
  occasion: Occasion,
): CardConfig {
  const nextEvent = { ...card.event }
  if (occasion === 'wedding-invitation' && !nextEvent.wedding) {
    nextEvent.wedding = createWeddingEvent()
  } else if (occasion === 'anniversary' && !nextEvent.anniversary) {
    nextEvent.anniversary = createAnniversaryEvent()
  }

  const oldDefaultOpening = createOpening(card.occasion)
  const isUntouchedOpening =
    JSON.stringify(card.opening) === JSON.stringify(oldDefaultOpening)

  return {
    ...card,
    occasion,
    event: nextEvent,
    title: card.title === titles[card.occasion] ? titles[occasion] : card.title,
    opening: isUntouchedOpening ? createOpening(occasion) : card.opening,
  }
}
