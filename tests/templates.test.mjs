import test from 'node:test'
import { existsSync } from 'node:fs'
import { ALL_STICKERS } from '../src/shared/stickers/stickers-catalog.ts'
import assert from 'node:assert/strict'
import {
  templateCatalog,
  createTemplateCard,
} from '../src/shared/templates/catalog.ts'
import { cardSchema } from '../src/shared/models/card.ts'
import { occasions } from '../src/shared/templates/templates.ts'
import {
  saveProjects,
  loadProjects,
} from '../src/features/projects/project-storage.ts'

test('every starter is valid, covers each occasion and contains no device-local asset dependencies', () => {
  assert.equal(
    new Set(templateCatalog.map((item) => item.id)).size,
    templateCatalog.length,
  )
  assert.deepEqual(
    new Set(templateCatalog.map((item) => item.occasion)),
    new Set(occasions.map((item) => item.id)),
  )
  for (const template of templateCatalog) {
    const card = createTemplateCard(template.id)
    assert.equal(cardSchema.safeParse(card).success, true, template.id)
    assert.equal(card.occasion, template.occasion)
    assert.equal(card.background, null)
    assert.equal(card.music.custom, null)
    assert.deepEqual(card.photos, [])
    assert.equal(
      card.pages.every((page) => page.background === null),
      true,
    )
    assert.equal(card.senderName, '')
    assert.equal(card.receiverName, '')
  }
  assert.equal(createTemplateCard('missing'), undefined)
})
test('editing a starter does not change the catalog or another project from the same template', () => {
  for (const template of templateCatalog) {
    const first = createTemplateCard(template.id)
    const second = createTemplateCard(template.id)
    const original = structuredClone(second)
    first.appearance.colors.text = '#123456'
    first.opening.title = 'Changed'
    first.music.volume = 0.9
    first.cake.candles.push({
      id: 'extra',
      design: 'heart',
      digit: 0,
      color: '#123456',
      position: { x: 0, z: 0 },
    })
    if (first.pages[0]) first.pages[0].title = 'Changed page'
    first.pages.push({
      id: 'extra-page',
      title: 'Extra',
      message: 'Test',
      paper: 'blank',
      background: null,
    })
    assert.deepEqual(second, original)
    assert.deepEqual(createTemplateCard(template.id), original)
  }
})
test('template projects roundtrip beside an existing custom project without replacing its content', () => {
  const card = createTemplateCard('quiet-memories')
  card.message = 'Keep my existing personal message'
  const prior = {
    id: 'existing',
    name: 'My existing project',
    updatedAt: new Date().toISOString(),
    deleted: false,
    card,
  }
  const snapshot = structuredClone(prior)
  const values = new Map()
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
  const projects = templateCatalog.map((template) => ({
    id: template.id,
    name: template.name,
    updatedAt: new Date().toISOString(),
    deleted: false,
    card: createTemplateCard(template.id),
  }))
  const library = {
    version: 1,
    activeId: projects[0].id,
    projects: [prior, ...projects],
  }
  assert.equal(saveProjects(storage, library), true)
  const restored = loadProjects(storage)
  assert.equal(restored.status, 'restored')
  assert.deepEqual(restored.library.projects[0], snapshot)
  assert.deepEqual(restored.library, library)
})

test('templates keep covers sticker-free and decorate inner pages with shipped, editable stickers', () => {
  const sources = new Set(ALL_STICKERS.map((sticker) => sticker.src))
  const layouts = new Set()
  for (const template of templateCatalog) {
    const card = createTemplateCard(template.id)
    assert.equal(
      card.elements.some((element) => element.pageId === 'cover'),
      false,
    )
    for (const pageId of card.pages.map((page) => page.id)) {
      const stickers = card.elements.filter(
        (element) => element.pageId === pageId,
      )
      assert.ok(stickers.length >= 2, `${template.id}/${pageId}`)
      for (const sticker of stickers) {
        assert.equal(sticker.shape, 'sticker')
        assert.ok(sources.has(sticker.stickerSrc), sticker.stickerSrc)
        assert.ok(
          existsSync(
            new URL(`../public${sticker.stickerSrc}`, import.meta.url),
          ),
        )
        assert.ok(
          sticker.frame.x <= 10 ||
            sticker.frame.x >= 90 ||
            sticker.frame.y <= 10 ||
            sticker.frame.y >= 90,
        )
      }
    }
    layouts.add(template.stickers.layout)
    const other = createTemplateCard(template.id)
    if (card.elements[0]) {
      card.elements[0].frame.x = 50
      card.elements[0].stickerSrc = '/changed.png'
    }
    assert.deepEqual(createTemplateCard(template.id).elements, other.elements)
  }
  assert.equal(layouts.size, 6)
  for (const occasion of occasions) {
    assert.ok(
      templateCatalog.filter((item) => item.occasion === occasion.id).length >=
        4,
    )
  }
})
