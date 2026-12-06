import { t } from '../../../shared/i18n/locale.ts'
// Require sustained energy above the room's initial noise floor, not a clap.
export function createBlowDetector() {
  let started: number | undefined
  let previous = 0
  let noise = 0.01
  let sustained = 0
  return (samples: Float32Array, now: number) => {
    let energy = 0
    for (const sample of samples) energy += sample * sample
    const rms = Math.sqrt(energy / Math.max(1, samples.length))
    started ??= now
    const elapsed = Math.min(100, Math.max(0, now - previous))
    previous = now
    if (now - started < 700) {
      noise = noise * 0.85 + rms * 0.15
      return { blown: false, level: 0, calibrating: true }
    }
    const threshold = Math.max(0.045, noise * 2.8)
    sustained = rms > threshold ? sustained + elapsed : 0
    return {
      blown: sustained >= 350,
      level: Math.min(1, rms / threshold),
      calibrating: false,
    }
  }
}

type Callbacks = {
  onReady: () => void
  onLevel: (level: number, calibrating: boolean) => void
  onBlow: () => void
  onError: (message: string) => void
}

export function listenForBlow(callbacks: Callbacks): () => void {
  let stopped = false
  let stream: MediaStream | undefined
  let context: AudioContext | undefined
  let source: MediaStreamAudioSourceNode | undefined
  let frame = 0
  const timer: { id?: ReturnType<typeof setTimeout> } = {}
  const stop = () => {
    stopped = true
    cancelAnimationFrame(frame)
    clearTimeout(timer.id)
    stream?.getTracks().forEach((track) => track.stop())
    source?.disconnect()
    if (context && context.state !== 'closed')
      void context.close().catch(() => {})
  }
  const fail = (message: string) => {
    if (stopped) return
    stop()
    callbacks.onError(message)
  }
  if (
    !globalThis.isSecureContext ||
    !navigator.mediaDevices?.getUserMedia ||
    !globalThis.AudioContext
  ) {
    callbacks.onError(
      t(
        'ဒီ Browser မှာ Microphone သုံးမရပါ။ ခလုတ်နှိပ်ပြီး မီးငြိမ်းနိုင်ပါတယ်။',
      ),
    )
    return stop
  }
  timer.id = setTimeout(
    () =>
      fail(
        t(
          'အချိန်ပြည့်သွားပါပြီ။ ပြန်စမ်းနိုင်သလို ခလုတ်နှိပ်ပြီးလည်း မီးငြိမ်းနိုင်ပါတယ်။',
        ),
      ),
    20000,
  )
  // Resume during the click gesture for mobile browsers. Never route mic to speakers.
  try {
    context = new AudioContext()
    const resumed = context.resume()
    // Handle rejection immediately, even while permission is still pending.
    void resumed.catch(() =>
      fail(t('Microphone အသံကို ဖွင့်မရပါ။ ပြန်စမ်းကြည့်ပါ။')),
    )
    void (async () => {
      try {
        const acquired = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: false,
            autoGainControl: false,
          },
          video: false,
        })
        if (stopped) {
          acquired.getTracks().forEach((track) => track.stop())
          return
        }
        stream = acquired
        await resumed
        if (stopped || !context) return
        source = context.createMediaStreamSource(stream)
        const analyser = context.createAnalyser()
        analyser.fftSize = 2048
        source.connect(analyser)
        const samples = new Float32Array(analyser.fftSize)
        const detect = createBlowDetector()
        stream.getAudioTracks().forEach((track) => {
          track.addEventListener(
            'ended',
            () => fail(t('Microphone ရပ်သွားပါပြီ။ ပြန်စမ်းနိုင်ပါတယ်။')),
            { once: true },
          )
        })
        callbacks.onReady()
        const tick = (now: number) => {
          if (stopped) return
          analyser.getFloatTimeDomainData(samples)
          const result = detect(samples, now)
          callbacks.onLevel(result.level, result.calibrating)
          if (result.blown) {
            stop()
            callbacks.onBlow()
          } else frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      } catch (error) {
        const denied =
          error instanceof DOMException &&
          (error.name === 'NotAllowedError' || error.name === 'SecurityError')
        fail(
          denied
            ? t('Microphone ခွင့်မရပါ။ ခလုတ်နှိပ်ပြီး မီးငြိမ်းနိုင်ပါတယ်။')
            : t('Microphone ကို သုံးမရပါ။ ချိတ်ဆက်မှုစစ်ပြီး ပြန်စမ်းကြည့်ပါ။'),
        )
      }
    })()
  } catch {
    fail(t('Microphone ကို ဖွင့်မရပါ။ ခလုတ်နှိပ်ပြီး မီးငြိမ်းနိုင်ပါတယ်။'))
  }
  return stop
}
