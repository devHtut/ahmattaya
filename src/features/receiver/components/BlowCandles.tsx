import { t } from '../../../shared/i18n/locale.ts'
import { useEffect, useRef, useState } from 'react'
import { listenForBlow } from '../lib/blow-detector'

export function BlowCandles({ onBlow }: { onBlow: () => void }) {
  const [status, setStatus] = useState<'idle' | 'permission' | 'listening'>(
    'idle',
  )
  const [message, setMessage] = useState(
    t('လေနဲ့မှုတ်ဖို့ Microphone ခွင့်ပြုပေးပါ။'),
  )
  const [level, setLevel] = useState(0)
  const stopRef = useRef<(() => void) | null>(null)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stop = () => {
      stopRef.current?.()
      stopRef.current = null
      setStatus('idle')
      setLevel(0)
    }
    const hidden = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', hidden)
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) stop()
          })
    if (root.current) observer?.observe(root.current)
    return () => {
      stopRef.current?.()
      document.removeEventListener('visibilitychange', hidden)
      observer?.disconnect()
    }
  }, [])

  function start() {
    stopRef.current?.()
    setStatus('permission')
    setMessage(t('Microphone အသုံးပြုခွင့်ကို စောင့်နေပါတယ်…'))
    stopRef.current = listenForBlow({
      onReady: () => setStatus('listening'),
      onLevel: (value, calibrating) => {
        setLevel(value)
        setMessage(
          calibrating
            ? t('ခဏလောက် တိတ်တိတ်နေပါ…')
            : t('ဆုတောင်းပြီး Microphone နားကို လေမှုတ်လိုက်ပါ 💨'),
        )
      },
      onBlow,
      onError: (text) => {
        setStatus('idle')
        setMessage(text)
        setLevel(0)
      },
    })
  }
  return (
    <div ref={root} className="blow-candles-controls">
      <button
        type="button"
        className="cake-blow-btn"
        onClick={
          status === 'idle'
            ? start
            : () => {
                stopRef.current?.()
                setStatus('idle')
                setLevel(0)
                setMessage(t('Microphone ရပ်ထားပါတယ်။ ပြန်စမ်းနိုင်ပါတယ်။'))
              }
        }
      >
        {status === 'idle' ? t('🎤💨 လေနဲ့မှုတ်မယ်') : t('Microphone ရပ်မယ်')}
      </button>
      <p className="field-hint" role="status">
        {t(message ?? '')}
      </p>
      {status === 'listening' && (
        <progress max={1} value={level} aria-label={t('လေမှုတ်သံ အား')} />
      )}
      <div>
        <button
          type="button"
          className="button secondary"
          onClick={() => {
            stopRef.current?.()
            onBlow()
          }}
        >
          {t('🕯️ နှိပ်ပြီး မီးအားလုံးငြိမ်းမယ်')}
        </button>
      </div>
    </div>
  )
}
