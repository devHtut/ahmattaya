import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createBlowDetector,
  listenForBlow,
} from '../src/features/receiver/lib/blow-detector.ts'

const samples = (amplitude) =>
  Float32Array.from({ length: 2048 }, (_, i) => amplitude * Math.sin(i * 0.31))
function calibrate(amplitude = 0.01) {
  const detect = createBlowDetector()
  for (let now = 0; now < 700; now += 50) {
    assert.equal(detect(samples(amplitude), now).blown, false)
  }
  return detect
}
test('quiet room and a short clap do not blow out candles; sustained breath does', () => {
  const detect = calibrate()
  assert.equal(detect(samples(0.5), 700).blown, false)
  assert.equal(detect(samples(0.01), 750).blown, false)
  for (let now = 800; now < 1100; now += 50) {
    assert.equal(detect(samples(0.3), now).blown, false)
  }
  assert.equal(detect(samples(0.3), 1100).blown, true)
})
test('ambient noise is calibrated and interrupted bursts must start again', () => {
  const detect = calibrate(0.08)
  for (let now = 700; now <= 1500; now += 50)
    assert.equal(detect(samples(0.08), now).blown, false)
  for (let now = 1550; now <= 1750; now += 50)
    assert.equal(detect(samples(0.5), now).blown, false)
  assert.equal(detect(samples(0.01), 1800).blown, false)
  assert.equal(detect(samples(0.5), 1850).blown, false)
  // A suspended tab cannot count a long gap as sustained blowing.
  assert.equal(detect(samples(0.5), 9000).blown, false)
})
test('cancelling while permission is pending stops late microphone tracks without callbacks', async () => {
  const names = [
    'isSecureContext',
    'navigator',
    'AudioContext',
    'cancelAnimationFrame',
  ]
  const originals = names.map((name) =>
    Object.getOwnPropertyDescriptor(globalThis, name),
  )
  let resolvePermission
  let trackStops = 0
  let closes = 0
  let callbacks = 0
  try {
    Object.defineProperty(globalThis, 'isSecureContext', {
      configurable: true,
      value: true,
    })
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        mediaDevices: {
          getUserMedia: () =>
            new Promise((resolve) => {
              resolvePermission = resolve
            }),
        },
      },
    })
    Object.defineProperty(globalThis, 'AudioContext', {
      configurable: true,
      value: class {
        state = 'running'
        resume() {
          return Promise.resolve()
        }
        close() {
          closes++
          this.state = 'closed'
          return Promise.resolve()
        }
      },
    })
    Object.defineProperty(globalThis, 'cancelAnimationFrame', {
      configurable: true,
      value: () => {},
    })
    const stop = listenForBlow({
      onReady: () => callbacks++,
      onLevel: () => callbacks++,
      onBlow: () => callbacks++,
      onError: () => callbacks++,
    })
    stop()
    stop()
    resolvePermission({ getTracks: () => [{ stop: () => trackStops++ }] })
    await new Promise((resolve) => setImmediate(resolve))
    assert.equal(trackStops, 1)
    assert.equal(closes, 1)
    assert.equal(callbacks, 0)
  } finally {
    names.forEach((name, index) => {
      if (originals[index])
        Object.defineProperty(globalThis, name, originals[index])
      else delete globalThis[name]
    })
  }
})
