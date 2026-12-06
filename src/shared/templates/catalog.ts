import { t } from '../i18n/locale.ts'
import type { CardConfig, Occasion } from '../models/card.ts'
import { createCard } from './templates.ts'
import { createAppearance } from './card-styles.ts'
import { decoratePages, type StickerDesign } from './decorations.ts'

type Starter = {
  stickers: StickerDesign
  colors?: CardConfig['appearance']['colors']
  id: string
  name: string
  description: string
  occasion: Occasion
  theme: CardConfig['theme']
  title: string
  message: string
  opening: {
    style: 'gift' | 'envelope'
    emoji: CardConfig['opening']['emoji']
    title: string
    kicker?: string
    message?: string
    buttonText?: string
  }
  pages: { title: string; message: string; paper: 'blank' | 'lined' }[]
  track: Exclude<CardConfig['music']['trackId'], 'custom'>
  cake?: {
    flavor: CardConfig['cake']['flavor']
    tiers: CardConfig['cake']['tiers']
  }
  typography?: 'letter' | 'serif'
}
export const templateCatalog: readonly Starter[] = [
  {
    id: 'golden-birthday',
    stickers: {
      category: 'pink_party_stickers_15',
      layout: 'confetti',
      picks: [1, 5, 9],
    },
    get name() {
      return t('ရွှေရောင် မွေးနေ့')
    },
    get description() {
      return t('လက်ဆောင်ဖွင့်သလို အစပြုပြီး Vanilla cake လေးနဲ့ ဆုတောင်းပါ။')
    },
    occasion: 'birthday',
    theme: 'gold',
    title: 'Happy Birthday! ✨',
    get message() {
      return t(
        'ဒီနေ့ကစပြီး နေ့ရက်တိုင်းမှာ ပျော်ရွှင်မှုနဲ့ ချစ်ခြင်းတွေ ပြည့်နေပါစေ။ မင်းရဲ့ အိပ်မက်လေးတွေ တစ်ခုပြီးတစ်ခု အကောင်အထည်ပေါ်လာပါစေ။',
      )
    },
    opening: {
      style: 'gift',
      emoji: '🎁',
      get title() {
        return t('ဒီနေ့က မင်းအတွက်ပါ')
      },
    },
    pages: [
      {
        get title() {
          return t('မင်းအတွက် ဆုတောင်းလေး')
        },
        get message() {
          return t(
            'အမြဲပြုံးပျော်နိုင်ပါစေ။ မင်းကို ချစ်တဲ့သူတွေနဲ့အတူ နွေးထွေးတဲ့ အမှတ်တရတွေ အများကြီး ဖန်တီးနိုင်ပါစေ။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'little-celebration',
    cake: { flavor: 'vanilla', tiers: 2 },
    typography: 'serif',
  },
  {
    id: 'sweet-birthday',
    stickers: {
      category: 'kitchen_stickers_09',
      layout: 'footer',
      picks: [1, 3, 7],
    },
    get name() {
      return t('ချိုမြိန်တဲ့ မွေးနေ့')
    },
    get description() {
      return t('မက်မွန်ရောင် စာအိတ်၊ ရင်ထဲကစာနဲ့ Chocolate cake လေး။')
    },
    occasion: 'birthday',
    theme: 'peach',
    get title() {
      return t('မင်းရဲ့ နေ့လေး 🎂')
    },
    get message() {
      return t(
        'ရိုးရိုးလေးပဲ ပြောချင်တယ်။ မင်းရှိနေလို့ နေ့ရက်တွေ ပိုလှလာတယ်။ ချိုမြိန်ပြီး ပျော်ရွှင်စရာ မွေးနေ့လေး ဖြစ်ပါစေ။',
      )
    },
    opening: {
      style: 'envelope',
      emoji: '🎂',
      get title() {
        return t('မွေးနေ့အတွက် စာလေးတစ်စောင်')
      },
    },
    pages: [
      {
        get title() {
          return t('ပြောချင်တဲ့ စကားလေးတွေ')
        },
        get message() {
          return t(
            'ကိုယ့်အတွက် တန်ဖိုးရှိတဲ့ မင်းအကြောင်းတွေကို ဒီစာမျက်နှာလေးမှာ ဆက်ရေးလိုက်ပါ။',
          )
        },
        paper: 'lined',
      },
    ],
    track: 'none',
    cake: { flavor: 'chocolate', tiers: 1 },
    typography: 'letter',
  },
  {
    id: 'rose-anniversary',
    stickers: {
      category: 'love_collage_stickers_16',
      layout: 'diagonal',
      picks: [1, 5, 9],
    },
    get name() {
      return t('တို့နှစ်ယောက်ရဲ့ နေ့လေး')
    },
    get description() {
      return t(
        'နှင်းဆီရောင်နဲ့ အတူဖြတ်သန်းခဲ့တဲ့ အခိုက်အတန့်တွေကို ပြန်ကြည့်ပါ။',
      )
    },
    occasion: 'anniversary',
    theme: 'rose',
    title: 'Happy Anniversary 💖',
    get message() {
      return t(
        'အတူရှိခဲ့တဲ့ နေ့ရက်တိုင်းအတွက် ကျေးဇူးတင်တယ်။ ရှေ့က ခရီးရှည်ကြီးကိုလည်း လက်တွဲမဖြုတ်ဘဲ ဆက်လျှောက်သွားချင်တယ်။',
      )
    },
    opening: {
      style: 'envelope',
      emoji: '💖',
      get title() {
        return t('တို့နှစ်ယောက်အတွက် အမှတ်တရ')
      },
    },
    pages: [
      {
        get title() {
          return t('စတင်တွေ့ဆုံခဲ့တဲ့ နေ့လေး')
        },
        get message() {
          return t(
            'ပထမဆုံး အမှတ်တရလေးကို ဒီမှာ ရေးထားလိုက်ပါ။ ချစ်ရတဲ့ ပုံလေးတွေကိုလည်း ထပ်ထည့်နိုင်ပါတယ်။',
          )
        },
        paper: 'lined',
      },
      {
        get title() {
          return t('ရှေ့ဆက်မယ့် နေ့ရက်များ')
        },
        get message() {
          return t('အတူတူ လုပ်ချင်တဲ့ အရာလေးတွေ၊ သွားချင်တဲ့ နေရာလေးတွေ…')
        },
        paper: 'blank',
      },
    ],
    track: 'soft-promise',
    typography: 'letter',
  },
  {
    id: 'quiet-memories',
    stickers: {
      category: 'floral_stickers_12',
      layout: 'corners',
      picks: [2, 6, 10],
    },
    get name() {
      return t('အေးချမ်းတဲ့ အမှတ်တရ')
    },
    get description() {
      return t(
        'စိမ်းနုရောင်နဲ့ ရိုးရှင်းတဲ့ စာမျက်နှာတွေမှာ ကိုယ့်ပုံနဲ့ စကားလေးတွေ ထည့်ပါ။',
      )
    },
    occasion: 'anniversary',
    theme: 'mint',
    get title() {
      return t('အတူရှိနေပေးလို့ ကျေးဇူးတင်ပါတယ်')
    },
    get message() {
      return t(
        'ထူးခြားတဲ့ နေ့ရက်တွေတင်မကဘူး၊ သာမန် နေ့လေးတွေကိုပါ လှပစေခဲ့တဲ့ မင်းကို ကျေးဇူးတင်ပါတယ်။',
      )
    },
    opening: {
      style: 'envelope',
      emoji: '🌸',
      get title() {
        return t('သတိရစရာ စာလေးတစ်စောင်')
      },
    },
    pages: [
      {
        get title() {
          return t('တို့ရဲ့ အမှတ်တရပုံများ')
        },
        get message() {
          return t(
            'ဒီနေရာမှာ ချစ်ရတဲ့ ပုံလေးတွေ ထည့်ပြီး စိတ်ကြိုက် နေရာချထားနိုင်ပါတယ်။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'memory-evening',
    typography: 'letter',
  },
  {
    id: 'wedding-letter',
    stickers: {
      category: 'floral_stickers_12',
      layout: 'border',
      picks: [1, 4, 8, 12],
    },
    get name() {
      return t('နွေးထွေးတဲ့ မင်္ဂလာဖိတ်စာ')
    },
    get description() {
      return t(
        'ပန်းနုရောင် စာအိတ်နဲ့ ပွဲနေ့၊ အချိန်၊ နေရာအတွက် သီးသန့်စာမျက်နှာ။',
      )
    },
    occasion: 'wedding-invitation',
    theme: 'rose',
    get title() {
      return t('ကျွန်တော်တို့ မင်္ဂလာပွဲကို ဖိတ်ခေါ်ပါတယ်')
    },
    get message() {
      return t(
        'ချစ်ခြင်းနဲ့ စတင်မယ့် ဘဝခရီးရဲ့ ပထမနေ့လေးမှာ လူကြီးမင်းတို့နဲ့အတူ ပျော်ရွှင်စွာ ဆင်နွှဲချင်ပါတယ်။ ကြွရောက်ချီးမြှင့်ပေးပါရန် လေးစားစွာ ဖိတ်ကြားအပ်ပါတယ်။',
      )
    },
    opening: {
      style: 'envelope',
      emoji: '💍',
      kicker: 'WEDDING INVITATION',
      get title() {
        return t('မင်္ဂလာပွဲလေးကို လာခဲ့ပါနော်')
      },
      get message() {
        return t(
          'မင်္ဂလာလက်ထပ်ပွဲသို့ ကြွရောက်ချီးမြှင့်ပေးပါရန် လေးစားစွာ ဖိတ်ကြားအပ်ပါသည်။',
        )
      },
      get buttonText() {
        return t('ဖိတ်စာဖွင့်ကြည့်မယ်')
      },
    },
    pages: [
      {
        get title() {
          return t('ပွဲနေ့ အစီအစဉ်')
        },
        get message() {
          return t(
            'နေ့ရက် — ဒီနေရာမှာ ရေးပါ\nအချိန် — ဒီနေရာမှာ ရေးပါ\nနေရာ — ဒီနေရာမှာ ရေးပါ\n\nအတူဆင်နွှဲဖို့ စောင့်မျှော်နေပါတယ်။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'soft-promise',
    typography: 'serif',
  },
  {
    id: 'wedding-wishes',
    stickers: {
      category: 'gold_wax_seals_08',
      layout: 'garland',
      picks: [1, 3, 5],
    },
    get name() {
      return t('ရွှေရောင် ဆုမွန်ကောင်း')
    },
    get description() {
      return t('မောင်နှံနှစ်ဦးအတွက် နူးညံ့တဲ့ ဆုတောင်းစာနဲ့ သုံးထပ် cake။')
    },
    occasion: 'wedding-wish',
    theme: 'gold',
    get title() {
      return t('ပျော်ရွှင်ချမ်းမြေ့တဲ့ ဘဝခရီးလေး ဖြစ်ပါစေ')
    },
    get message() {
      return t(
        'နားလည်မှု၊ ယုံကြည်မှုနဲ့ ချစ်ခြင်းတွေကို အခြေခံပြီး သာယာတဲ့ အိမ်ကလေးကို အတူတူ တည်ဆောက်နိုင်ပါစေ။ ရိုးမြေကျ လက်တွဲသွားနိုင်ကြပါစေ။',
      )
    },
    opening: {
      style: 'gift',
      emoji: '🕊️',
      get title() {
        return t('မောင်နှံနှစ်ဦးအတွက် ဆုမွန်ကောင်း')
      },
    },
    pages: [],
    track: 'soft-promise',
    cake: { flavor: 'vanilla', tiers: 3 },
    typography: 'serif',
  },
  {
    id: 'party-parade',
    get name() {
      return t('တိရစ္ဆာန်လေးတွေရဲ့ မွေးနေ့ပွဲ')
    },
    occasion: 'birthday',
    theme: 'mint',
    get description() {
      return t(
        'တိရစ္ဆာန်လေးတွေရဲ့ မွေးနေ့ပွဲ · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    title: 'Happy Birthday, sunshine!',
    get message() {
      return t('မင်းရဲ့အပြုံးတွေနဲ့ ဒီနေ့လေးကို အလှဆုံး ဖြတ်သန်းလိုက်ပါ။')
    },
    stickers: {
      category: 'party_animals_10',
      layout: 'footer',
      picks: [1, 3, 7],
    },
    opening: { style: 'gift', emoji: '🎁', title: 'Happy Birthday, sunshine!' },
    pages: [
      {
        get title() {
          return t('အမှတ်တရ စကားလေးများ')
        },
        get message() {
          return t(
            'ရင်ထဲက စကားလေးတွေနဲ့ ချစ်ရတဲ့ အမှတ်တရတွေကို ဒီမှာ ဆက်ရေးလိုက်ပါ။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'little-celebration',
    typography: 'serif',
    cake: { flavor: 'vanilla', tiers: 2 },
  },
  {
    id: 'lavender-cat-party',
    get name() {
      return t('ကြောင်လေးတွေနဲ့ မွေးနေ့')
    },
    occasion: 'birthday',
    theme: 'lavender',
    get description() {
      return t(
        'ကြောင်လေးတွေနဲ့ မွေးနေ့ · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    get title() {
      return t('ချစ်စရာ မွေးနေ့လေး ဖြစ်ပါစေ')
    },
    get message() {
      return t('ကြောင်လေးတွေလို အေးအေးဆေးဆေးနဲ့ ပျော်စရာနေ့လေး ဖြစ်ပါစေ။')
    },
    stickers: {
      category: 'cat_stickers_12',
      layout: 'corners',
      picks: [2, 5, 9],
    },
    opening: {
      style: 'gift',
      emoji: '🎂',
      get title() {
        return t('ချစ်စရာ မွေးနေ့လေး ဖြစ်ပါစေ')
      },
    },
    pages: [
      {
        get title() {
          return t('အမှတ်တရ စကားလေးများ')
        },
        get message() {
          return t(
            'ရင်ထဲက စကားလေးတွေနဲ့ ချစ်ရတဲ့ အမှတ်တရတွေကို ဒီမှာ ဆက်ရေးလိုက်ပါ။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'little-celebration',
    typography: 'serif',
    cake: { flavor: 'strawberry', tiers: 2 },
  },
  {
    id: 'midnight-birthday',
    get name() {
      return t('ညသန်းခေါင် မွေးနေ့ဆုတောင်း')
    },
    occasion: 'birthday',
    theme: 'ocean',
    get description() {
      return t(
        'ညသန်းခေါင် မွေးနေ့ဆုတောင်း · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    title: 'A wish under the stars',
    get message() {
      return t('ကြယ်လေးတွေလို မင်းရဲ့အိပ်မက်တွေ တောက်ပနေပါစေ။')
    },
    stickers: {
      category: 'pink_party_stickers_15',
      layout: 'garland',
      picks: [3, 7, 11],
    },
    opening: {
      style: 'envelope',
      emoji: '✨',
      title: 'A wish under the stars',
    },
    pages: [
      {
        get title() {
          return t('အမှတ်တရ စကားလေးများ')
        },
        get message() {
          return t(
            'ရင်ထဲက စကားလေးတွေနဲ့ ချစ်ရတဲ့ အမှတ်တရတွေကို ဒီမှာ ဆက်ရေးလိုက်ပါ။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'little-celebration',
    typography: 'serif',
    cake: { flavor: 'chocolate', tiers: 2 },
    colors: {
      background: '#152442',
      surface: '#20375a',
      text: '#f3ead8',
      accent: '#efd19a',
    },
  },
  {
    id: 'garden-vows',
    get name() {
      return t('ပန်းဥယျာဉ် မင်္ဂလာဖိတ်စာ')
    },
    occasion: 'wedding-invitation',
    theme: 'mint',
    get description() {
      return t(
        'ပန်းဥယျာဉ် မင်္ဂလာဖိတ်စာ · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    get title() {
      return t('ချစ်ခြင်းပန်းတွေ ပွင့်မယ့်နေ့')
    },
    get message() {
      return t('ကျွန်တော်တို့ရဲ့ မင်္ဂလာနေ့လေးကို အတူတူ လာရောက်ဆင်နွှဲပေးပါ။')
    },
    stickers: {
      category: 'floral_stickers_12',
      layout: 'corners',
      picks: [3, 7, 11],
    },
    opening: {
      style: 'envelope',
      emoji: '🌸',
      get title() {
        return t('ချစ်ခြင်းပန်းတွေ ပွင့်မယ့်နေ့')
      },
    },
    pages: [
      {
        get title() {
          return t('ပွဲနေ့ အစီအစဉ်')
        },
        get message() {
          return t(
            'နေ့ရက်၊ အချိန်နဲ့ နေရာကို ဒီမှာ ဖြည့်ပါ။ အတူဆင်နွှဲဖို့ စောင့်မျှော်နေပါတယ်။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'soft-promise',
    typography: 'serif',
  },
  {
    id: 'royal-seal',
    get name() {
      return t('တော်ဝင် ရွှေတံဆိပ်ဖိတ်စာ')
    },
    occasion: 'wedding-invitation',
    theme: 'gold',
    get description() {
      return t(
        'တော်ဝင် ရွှေတံဆိပ်ဖိတ်စာ · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    get title() {
      return t('မင်္ဂလာလက်ထပ်ပွဲ ဖိတ်ကြားလွှာ')
    },
    get message() {
      return t(
        'ဘဝသစ်ရဲ့ အစလေးမှာ ကြွရောက်ချီးမြှင့်ပေးပါရန် လေးစားစွာ ဖိတ်ကြားအပ်ပါသည်။',
      )
    },
    stickers: {
      category: 'gold_wax_seals_08',
      layout: 'footer',
      picks: [2, 4, 6],
    },
    opening: {
      style: 'envelope',
      emoji: '💍',
      get title() {
        return t('မင်္ဂလာလက်ထပ်ပွဲ ဖိတ်ကြားလွှာ')
      },
    },
    pages: [
      {
        get title() {
          return t('ပွဲနေ့ အစီအစဉ်')
        },
        get message() {
          return t(
            'နေ့ရက်၊ အချိန်နဲ့ နေရာကို ဒီမှာ ဖြည့်ပါ။ အတူဆင်နွှဲဖို့ စောင့်မျှော်နေပါတယ်။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'soft-promise',
    typography: 'serif',
    colors: {
      background: '#ede1c7',
      surface: '#fffbef',
      text: '#44351f',
      accent: '#997020',
    },
  },
  {
    id: 'blue-porcelain',
    get name() {
      return t('မိုးပြာရောင် မင်္ဂလာဖိတ်စာ')
    },
    occasion: 'wedding-invitation',
    theme: 'ocean',
    get description() {
      return t(
        'မိုးပြာရောင် မင်္ဂလာဖိတ်စာ · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    get title() {
      return t('အတူစတင်မယ့် ဘဝခရီး')
    },
    get message() {
      return t(
        'ချစ်ခင်ရသူများနဲ့အတူ ကျွန်တော်တို့ရဲ့ မင်္ဂလာပွဲလေးကို ဆင်နွှဲချင်ပါတယ်။',
      )
    },
    stickers: {
      category: 'floral_stickers_12',
      layout: 'border',
      picks: [2, 5, 8, 10],
    },
    opening: {
      style: 'envelope',
      emoji: '🕊️',
      get title() {
        return t('အတူစတင်မယ့် ဘဝခရီး')
      },
    },
    pages: [
      {
        get title() {
          return t('ပွဲနေ့ အစီအစဉ်')
        },
        get message() {
          return t(
            'နေ့ရက်၊ အချိန်နဲ့ နေရာကို ဒီမှာ ဖြည့်ပါ။ အတူဆင်နွှဲဖို့ စောင့်မျှော်နေပါတယ်။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'soft-promise',
    typography: 'serif',
  },
  {
    id: 'blossom-blessings',
    get name() {
      return t('ပန်းပွင့်လေးတွေနဲ့ ဆုမွန်ကောင်း')
    },
    occasion: 'wedding-wish',
    theme: 'rose',
    get description() {
      return t(
        'ပန်းပွင့်လေးတွေနဲ့ ဆုမွန်ကောင်း · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    get title() {
      return t('ချစ်ခြင်းတွေ အမြဲပွင့်လန်းပါစေ')
    },
    get message() {
      return t(
        'အပြန်အလှန် နားလည်ဖေးမရင်း ပျော်ရွှင်စရာ မိသားစုဘဝလေး တည်ဆောက်နိုင်ပါစေ။',
      )
    },
    stickers: {
      category: 'floral_stickers_12',
      layout: 'diagonal',
      picks: [1, 6, 9],
    },
    opening: {
      style: 'gift',
      emoji: '🌸',
      get title() {
        return t('ချစ်ခြင်းတွေ အမြဲပွင့်လန်းပါစေ')
      },
    },
    pages: [
      {
        get title() {
          return t('အမှတ်တရ စကားလေးများ')
        },
        get message() {
          return t(
            'ရင်ထဲက စကားလေးတွေနဲ့ ချစ်ရတဲ့ အမှတ်တရတွေကို ဒီမှာ ဆက်ရေးလိုက်ပါ။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'soft-promise',
    typography: 'serif',
    cake: { flavor: 'strawberry', tiers: 2 },
  },
  {
    id: 'sage-promise',
    get name() {
      return t('စိမ်းနုရောင် ကတိစကား')
    },
    occasion: 'wedding-wish',
    theme: 'mint',
    get description() {
      return t(
        'စိမ်းနုရောင် ကတိစကား · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    get title() {
      return t('လက်တွဲမဖြုတ်တဲ့ ချစ်ခြင်း')
    },
    get message() {
      return t(
        'နေ့ရက်တိုင်းကို နွေးထွေးတဲ့ မေတ္တာ၊ ယုံကြည်မှုတွေနဲ့ ဖြတ်သန်းနိုင်ကြပါစေ။',
      )
    },
    stickers: {
      category: 'love_collage_stickers_16',
      layout: 'garland',
      picks: [2, 6, 10],
    },
    opening: {
      style: 'envelope',
      emoji: '🕊️',
      get title() {
        return t('လက်တွဲမဖြုတ်တဲ့ ချစ်ခြင်း')
      },
    },
    pages: [
      {
        get title() {
          return t('အမှတ်တရ စကားလေးများ')
        },
        get message() {
          return t(
            'ရင်ထဲက စကားလေးတွေနဲ့ ချစ်ရတဲ့ အမှတ်တရတွေကို ဒီမှာ ဆက်ရေးလိုက်ပါ။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'soft-promise',
    typography: 'serif',
  },
  {
    id: 'peach-toast',
    get name() {
      return t('ချိုမြိန်တဲ့ မင်္ဂလာဆုတောင်း')
    },
    occasion: 'wedding-wish',
    theme: 'peach',
    get description() {
      return t(
        'ချိုမြိန်တဲ့ မင်္ဂလာဆုတောင်း · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    title: 'A toast to forever',
    get message() {
      return t(
        'ဒီနေ့ကစပြီး အတူရယ်မောရတဲ့ အခိုက်အတန့်တွေ အများကြီး ပိုင်ဆိုင်နိုင်ပါစေ။',
      )
    },
    stickers: {
      category: 'gold_wax_seals_08',
      layout: 'corners',
      picks: [3, 7],
    },
    opening: { style: 'gift', emoji: '💍', title: 'A toast to forever' },
    pages: [
      {
        get title() {
          return t('အမှတ်တရ စကားလေးများ')
        },
        get message() {
          return t(
            'ရင်ထဲက စကားလေးတွေနဲ့ ချစ်ရတဲ့ အမှတ်တရတွေကို ဒီမှာ ဆက်ရေးလိုက်ပါ။',
          )
        },
        paper: 'blank',
      },
    ],
    track: 'soft-promise',
    typography: 'serif',
    cake: { flavor: 'vanilla', tiers: 2 },
  },
  {
    id: 'love-scrapbook',
    get name() {
      return t('တို့နှစ်ယောက်ရဲ့ အမှတ်တရစာအုပ်')
    },
    occasion: 'anniversary',
    theme: 'peach',
    get description() {
      return t(
        'တို့နှစ်ယောက်ရဲ့ အမှတ်တရစာအုပ် · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    title: 'Our little love story',
    get message() {
      return t('အတူတူ ဖြတ်သန်းခဲ့တဲ့ အချိန်လေးတွေက ကိုယ့်အတွက် အဖိုးတန်ဆုံးပါ။')
    },
    stickers: {
      category: 'love_collage_stickers_16',
      layout: 'confetti',
      picks: [3, 8, 12],
    },
    opening: { style: 'envelope', emoji: '💖', title: 'Our little love story' },
    pages: [
      {
        get title() {
          return t('အမှတ်တရ စကားလေးများ')
        },
        get message() {
          return t(
            'ရင်ထဲက စကားလေးတွေနဲ့ ချစ်ရတဲ့ အမှတ်တရတွေကို ဒီမှာ ဆက်ရေးလိုက်ပါ။',
          )
        },
        paper: 'lined',
      },
    ],
    track: 'soft-promise',
    typography: 'letter',
  },
  {
    id: 'autumn-together',
    get name() {
      return t('ဆောင်းဦးရဲ့ အမှတ်တရ')
    },
    occasion: 'anniversary',
    theme: 'gold',
    get description() {
      return t(
        'ဆောင်းဦးရဲ့ အမှတ်တရ · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    get title() {
      return t('ရာသီတွေ ပြောင်းလည်း အတူတူ')
    },
    get message() {
      return t(
        'ရာသီတွေ ဘယ်လောက်ပြောင်းပြောင်း မင်းနဲ့အတူ နေ့ရက်သစ်တွေကို ကြိုဆိုချင်တယ်။',
      )
    },
    stickers: {
      category: 'seasonal_stickers_20',
      layout: 'border',
      picks: [1, 4, 7, 10],
    },
    opening: {
      style: 'envelope',
      emoji: '✨',
      get title() {
        return t('ရာသီတွေ ပြောင်းလည်း အတူတူ')
      },
    },
    pages: [
      {
        get title() {
          return t('အမှတ်တရ စကားလေးများ')
        },
        get message() {
          return t(
            'ရင်ထဲက စကားလေးတွေနဲ့ ချစ်ရတဲ့ အမှတ်တရတွေကို ဒီမှာ ဆက်ရေးလိုက်ပါ။',
          )
        },
        paper: 'lined',
      },
    ],
    track: 'soft-promise',
    typography: 'letter',
  },
  {
    id: 'lavender-love-letter',
    get name() {
      return t('လာဗင်ဒါရောင် ချစ်ခြင်းစာ')
    },
    occasion: 'anniversary',
    theme: 'lavender',
    get description() {
      return t(
        'လာဗင်ဒါရောင် ချစ်ခြင်းစာ · Stickers နဲ့ အလှဆင်ထားတဲ့ စာမျက်နှာများကို စိတ်ကြိုက် ပြင်ဆင်ပါ။',
      )
    },
    get title() {
      return t('မင်းကိုပဲ ထပ်ရွေးချယ်မယ်')
    },
    get message() {
      return t(
        'နေ့ရက်သစ်တိုင်းမှာလည်း မင်းကိုပဲ ထပ်ချစ်ပြီး အတူတူ အမှတ်တရတွေ ဆက်ဖန်တီးချင်တယ်။',
      )
    },
    stickers: {
      category: 'love_collage_stickers_16',
      layout: 'footer',
      picks: [4, 11, 15],
    },
    opening: {
      style: 'envelope',
      emoji: '💖',
      get title() {
        return t('မင်းကိုပဲ ထပ်ရွေးချယ်မယ်')
      },
    },
    pages: [
      {
        get title() {
          return t('အမှတ်တရ စကားလေးများ')
        },
        get message() {
          return t(
            'ရင်ထဲက စကားလေးတွေနဲ့ ချစ်ရတဲ့ အမှတ်တရတွေကို ဒီမှာ ဆက်ရေးလိုက်ပါ။',
          )
        },
        paper: 'lined',
      },
    ],
    track: 'soft-promise',
    typography: 'letter',
  },
]
export function createTemplateCard(id: string): CardConfig | undefined {
  const template = templateCatalog.find((item) => item.id === id)
  if (!template) return undefined
  const card = createCard(template.occasion)
  card.theme = template.theme
  card.appearance = createAppearance(template.theme)
  if (template.colors) card.appearance.colors = { ...template.colors }
  card.title = template.title
  card.message = template.message
  card.appearance.heading.size = template.typography === 'serif' ? 30 : 26
  card.appearance.heading.font =
    template.typography === 'serif' ? 'Playfair Display' : 'Padauk'
  card.appearance.body.font = 'Padauk'
  card.appearance.body.size = 16
  card.appearance.body.align =
    template.typography === 'letter' ? 'left' : 'center'
  card.opening = {
    ...card.opening,
    ...template.opening,
    background: card.appearance.colors.surface,
    color: card.appearance.colors.background,
    sealColor: card.appearance.colors.accent,
    textColor: card.appearance.colors.text,
    animation: template.opening.style === 'gift' ? 'sparkles' : 'gentle',
  }
  card.pages = template.pages.map((page, index) => ({
    ...page,
    id: `starter-page-${index + 1}`,
    background: null,
  }))
  card.elements = decoratePages(
    template.id,
    card.pages.map((page) => page.id),
    template.stickers,
  )
  card.music.trackId = template.track
  if (template.cake) {
    card.cake = {
      ...card.cake,
      ...template.cake,
      enabled: true,
      creamColor: template.cake.flavor === 'chocolate' ? '#694131' : '#fff5e5',
      accentColor: card.appearance.colors.accent,
    }
    if (template.occasion === 'birthday')
      card.cake.candles = [-0.3, 0, 0.3].map((x, index) => ({
        id: `starter-candle-${index}`,
        design: 'classic',
        digit: 0,
        color: card.appearance.colors.accent,
        position: { x, z: index === 1 ? -0.2 : 0.2 },
      }))
  }
  return card
}
