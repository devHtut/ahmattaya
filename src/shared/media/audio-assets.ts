import { t } from '../i18n/locale.ts'
import { MAX_AUDIO_BYTES, MAX_AUDIO_SECONDS } from '../models/music.ts'
import { verifyAsset } from './asset-bytes.ts'
const formats: Record<string, string> = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  webm: 'audio/webm',
}
const accepted = new Set([
  ...Object.values(formats),
  'audio/mp3',
  'audio/x-m4a',
  'audio/x-wav',
  'audio/wave',
  'audio/vnd.wave',
])
export function validateAudioFile(
  file: Pick<File, 'name' | 'type' | 'size'>,
): string | null {
  if (!file.size || file.size > MAX_AUDIO_BYTES)
    return t('သီချင်းဖိုင်ကို 20 MB အောက် ရွေးပေးပါ။')
  const extension = file.name.split('.').at(-1)?.toLowerCase() ?? ''
  if (
    !formats[extension] ||
    (file.type &&
      file.type !== 'application/octet-stream' &&
      !accepted.has(file.type))
  )
    return t('MP3၊ M4A၊ WAV၊ OGG သို့မဟုတ် WebM သီချင်းဖိုင်ကို ရွေးပေးပါ။')
  return null
}
export function readAudioDuration(blob: Blob): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = document.createElement('audio')
    const url = URL.createObjectURL(blob)
    const cleanup = () => {
      clearTimeout(timer)
      audio.removeAttribute('src')
      audio.load()
      URL.revokeObjectURL(url)
    }
    const fail = () => {
      audio.onloadedmetadata = null
      audio.onerror = null
      cleanup()
      reject(
        new Error(
          t(
            'ဒီသီချင်းကို browser က ဖွင့်မရပါ။ MP3 သို့မဟုတ် M4A ဖိုင်တစ်ခု ထပ်ရွေးပေးပါ။',
          ),
        ),
      )
    }
    const timer = setTimeout(fail, 15000)
    audio.preload = 'metadata'
    audio.onerror = fail
    audio.onloadedmetadata = () => {
      const duration = audio.duration
      audio.onloadedmetadata = null
      audio.onerror = null
      cleanup()
      if (
        !Number.isFinite(duration) ||
        duration <= 0 ||
        duration > MAX_AUDIO_SECONDS
      )
        reject(
          new Error(
            t('သီချင်းကို 15 မိနစ်အောက်၊ ကြာချိန်ဖတ်လို့ရတဲ့ ဖိုင် ရွေးပေးပါ။'),
          ),
        )
      else resolve(duration)
    }
    audio.src = url
  })
}
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let abandoned = false
    const request = indexedDB.open('ahmattaya.audio', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('tracks')
    request.onerror = () => reject(request.error)
    request.onblocked = () => {
      abandoned = true
      reject(new Error('Audio storage is busy'))
    }
    request.onsuccess = () => {
      const db = request.result
      if (abandoned) {
        db.close()
        return
      }
      db.onversionchange = () => db.close()
      resolve(db)
    }
  })
}
export async function saveAudioAsset(
  file: File,
): Promise<{ assetId: string; seconds: number }> {
  const invalid = validateAudioFile(file)
  if (invalid) throw new Error(invalid)
  const type = formats[file.name.split('.').at(-1)!.toLowerCase()]
  const blob = new Blob([file], { type })
  const seconds = await readAudioDuration(blob)
  const hash = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())
  const assetId = Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
  await cacheAudioAsset(assetId, blob)
  return { assetId, seconds }
}
export async function cacheAudioAsset(
  assetId: string,
  blob: Blob,
): Promise<void> {
  await verifyAsset(assetId, blob, 'audio')
  const db = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('tracks', 'readwrite')
      tx.objectStore('tracks').put(blob, assetId)
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error ?? new Error('Audio write aborted'))
      tx.onerror = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}
export async function loadAudioAsset(id: string): Promise<Blob | null> {
  if (typeof indexedDB === 'undefined') return null
  const db = await openDatabase()
  try {
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction('tracks', 'readonly')
      const request = tx.objectStore('tracks').get(id)
      let result: Blob | null = null
      request.onsuccess = () => {
        result = request.result instanceof Blob ? request.result : null
      }
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(tx.error ?? new Error('Audio read aborted'))
      tx.onerror = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}

export async function listAllAudioAssets(): Promise<
  { id: string; size: number }[]
> {
  if (typeof indexedDB === 'undefined') return []
  const db = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('tracks', 'readonly')
      const store = tx.objectStore('tracks')
      const results: { id: string; size: number }[] = []
      const request = store.openCursor()
      request.onsuccess = () => {
        const cursor = request.result
        if (cursor) {
          const blob = cursor.value instanceof Blob ? cursor.value : null
          results.push({
            id: String(cursor.key),
            size: blob ? blob.size : 0,
          })
          cursor.continue()
        } else {
          resolve(results)
        }
      }
      request.onerror = () => reject(request.error)
      tx.onabort = () => reject(tx.error ?? new Error('Audio cursor aborted'))
    })
  } finally {
    db.close()
  }
}

export async function deleteAudioAsset(id: string): Promise<void> {
  if (typeof indexedDB === 'undefined') return
  const db = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('tracks', 'readwrite')
      tx.objectStore('tracks').delete(id)
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error ?? new Error('Audio delete aborted'))
      tx.onerror = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}
