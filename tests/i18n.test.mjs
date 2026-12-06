import test from 'node:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import assert from 'node:assert/strict'
import { english } from '../src/shared/i18n/en.ts'
import {
  getLocale,
  setLocale,
  readLocale,
  subscribeLocale,
  t,
  LANGUAGE_STORAGE_KEY,
} from '../src/shared/i18n/locale.ts'
import {
  templateCatalog,
  createTemplateCard,
} from '../src/shared/templates/catalog.ts'
import { createCard } from '../src/shared/templates/templates.ts'
import { cardSchema } from '../src/shared/models/card.ts'
import { createBirthdayAnniversaryEvent } from '../src/shared/models/event.ts'
import {
  formatMyanmarDate,
  parseMyanmarDateToEnglish,
  calcAnniversaryDuration,
} from '../src/shared/lib/anniversary-calc.ts'

const myanmar = /[\u1000-\u109f]/
test('hybrid is the default; saved English is restored and blocked storage is safe', () => {
  assert.equal(readLocale(), 'my')
  assert.equal(readLocale({ getItem: () => 'en' }), 'en')
  assert.equal(readLocale({ getItem: () => 'invalid' }), 'my')
  assert.equal(
    readLocale({
      getItem: () => {
        throw new Error('blocked')
      },
    }),
    'my',
  )
  assert.equal(LANGUAGE_STORAGE_KEY, 'ahmattaya.language')
})
test('language changes notify subscribers and interpolation preserves arbitrary recipient text', () => {
  let changes = 0
  const unsubscribe = subscribeLocale(() => changes++)
  try {
    setLocale('en')
    assert.equal(getLocale(), 'en')
    assert.equal(t('ကတ်များ'), 'Projects')
    assert.equal(t('{0} အတွက်', ['မောင်မောင် {1}']), 'For မောင်မောင် {1}')
    assert.equal(t('Unknown'), 'Unknown')
    setLocale('my')
    assert.equal(t('ကတ်များ'), 'ကတ်များ')
    assert.equal(changes, 2)
    unsubscribe()
    setLocale('en')
    assert.equal(changes, 2)
  } finally {
    unsubscribe()
    setLocale('my')
  }
})
test('all English dictionary entries are English and preserve every interpolation slot', () => {
  for (const [source, translated] of Object.entries(english)) {
    assert.ok(translated.trim(), source)
    assert.equal(myanmar.test(translated), false, source)
    const slots = (text) =>
      [...text.matchAll(/\{\d+\}/g)].map((m) => m[0]).sort()
    assert.deepEqual(slots(translated), slots(source), source)
  }
})
test('new English cards and all 18 templates are valid and contain no Myanmar sample text', () => {
  try {
    setLocale('en')
    for (const occasion of [
      'birthday',
      'anniversary',
      'wedding-invitation',
      'wedding-wish',
    ]) {
      const card = createCard(occasion)
      assert.equal(cardSchema.safeParse(card).success, true)
      assert.equal(myanmar.test(JSON.stringify(card)), false, occasion)
    }
    assert.equal(
      myanmar.test(JSON.stringify(createBirthdayAnniversaryEvent())),
      false,
    )
    for (const template of templateCatalog) {
      const card = createTemplateCard(template.id)
      assert.equal(cardSchema.safeParse(card).success, true, template.id)
      assert.equal(myanmar.test(JSON.stringify(card)), false, template.id)
      assert.equal(
        myanmar.test(template.name + template.description),
        false,
        template.id,
      )
      assert.equal(
        card.elements.some((el) => el.pageId === 'cover'),
        false,
      )
    }
  } finally {
    setLocale('my')
  }
})
test('switching UI language never rewrites an existing card or template copy', () => {
  try {
    setLocale('my')
    const card = createTemplateCard('rose-anniversary')
    card.senderName = 'မောင်မောင်'
    card.message = 'ကိုယ်တိုင်ရေးထားတဲ့စာ {0}'
    const snapshot = structuredClone(card)
    setLocale('en')
    assert.deepEqual(card, snapshot)
    assert.equal(
      myanmar.test(createTemplateCard('rose-anniversary').message),
      false,
    )
    setLocale('my')
    assert.deepEqual(card, snapshot)
    assert.equal(
      myanmar.test(createTemplateCard('rose-anniversary').message),
      true,
    )
  } finally {
    setLocale('my')
  }
})
test('date formatting follows language while Myanmar date parsing remains stable', () => {
  try {
    setLocale('en')
    assert.equal(formatMyanmarDate('2026-11-28'), '28 November 2026')
    assert.equal(
      parseMyanmarDateToEnglish('၂၀၂၆ ခုနှစ်၊ နိုဝင်ဘာလ ၂၈ ရက်'),
      '28 November 2026',
    )
    const duration = calcAnniversaryDuration(
      '2025-10-30',
      new Date('2026-10-30'),
    )
    assert.equal(
      myanmar.test(duration.formattedYearsMonths + duration.formattedDays),
      false,
    )
    setLocale('my')
    assert.equal(myanmar.test(formatMyanmarDate('2026-11-28')), true)
  } finally {
    setLocale('my')
  }
})

test('every application translation call has an English entry, including nested fallback strings', () => {
  function scan(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name)
      if (entry.isDirectory()) {
        scan(path)
        continue
      }
      if (!/\.tsx?$/.test(path)) continue
      const file = ts.createSourceFile(
        path,
        readFileSync(path, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
      )
      function visit(node) {
        if (
          ts.isCallExpression(node) &&
          node.expression.getText(file) === 't' &&
          ts.isStringLiteral(node.arguments[0])
        ) {
          assert.ok(
            Object.hasOwn(english, node.arguments[0].text),
            `${path}: ${node.arguments[0].text}`,
          )
        }
        ts.forEachChild(node, visit)
      }
      visit(file)
    }
  }
  scan(new URL('../src', import.meta.url).pathname)
})

test('language preference persists, updates page language and still works when storage is blocked', () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const originalDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    'document',
  )
  const values = new Map()
  const page = {
    documentElement: { lang: 'my' },
    title: '',
    querySelector: () => null,
  }
  try {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        localStorage: {
          setItem: (key, value) => values.set(key, value),
        },
      },
    })
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: page,
    })
    setLocale('en')
    assert.equal(values.get(LANGUAGE_STORAGE_KEY), 'en')
    assert.equal(page.documentElement.lang, 'en')
    assert.equal(myanmar.test(page.title), false)
    window.localStorage.setItem = () => {
      throw new Error('quota')
    }
    assert.doesNotThrow(() => setLocale('my'))
    assert.equal(getLocale(), 'my')
    assert.equal(page.documentElement.lang, 'my')
    assert.equal(t('Projects'), 'ကတ်များ')
  } finally {
    if (originalWindow)
      Object.defineProperty(globalThis, 'window', originalWindow)
    else delete globalThis.window
    if (originalDocument)
      Object.defineProperty(globalThis, 'document', originalDocument)
    else delete globalThis.document
    setLocale('my')
  }
})
