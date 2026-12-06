import { t } from '../i18n/locale.ts'
import type { MusicTrackId } from '../models/music'

export interface MusicTrack {
  id: MusicTrackId
  title: string
  description: string
  mood: string
  src: string
  seconds: number
  credit: string
  license: string
}
export const musicTracks: MusicTrack[] = [
  {
    id: 'little-celebration',
    get title() {
      return t('ပျော်ရွှင်စရာ နေ့လေး')
    },
    description: 'Sparkling bell tunes for birthdays and festivals',
    get mood() {
      return t('ပျော်ရွှင်')
    },
    src: '/music/little-celebration.wav',
    seconds: 18,
    credit: 'AhMatTaYa original synthesized instrumental',
    license: 'CC0-1.0',
  },
  {
    id: 'soft-promise',
    get title() {
      return t('နူးညံ့တဲ့ ကတိလေး')
    },
    description: 'Gentle keys for wedding and special days',
    get mood() {
      return t('နူးညံ့')
    },
    src: '/music/soft-promise.wav',
    seconds: 25,
    credit: 'AhMatTaYa original synthesized instrumental',
    license: 'CC0-1.0',
  },
  {
    id: 'memory-evening',
    get title() {
      return t('အမှတ်တရ ညနေခင်း')
    },
    description: 'Arpeggio for anniversaries and memories',
    get mood() {
      return t('အေးချမ်း')
    },
    src: '/music/memory-evening.wav',
    seconds: 28,
    credit: 'AhMatTaYa original synthesized instrumental',
    license: 'CC0-1.0',
  },
]
export function findMusicTrack(id: string): MusicTrack | undefined {
  return musicTracks.find((track) => track.id === id)
}
