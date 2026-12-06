import { t } from '../../../shared/i18n/locale.ts'
import { useEffect, useRef, useState } from 'react'
import { BackgroundFields } from './BackgroundFields'
import { StyleFields } from './StyleFields'
import { WordsFields } from './WordsFields'
import { TextStyleFields } from './TextStyleFields'
import { ColorPaletteFields } from './ColorPaletteFields'
import { occasions, changeOccasion } from '../../../shared/templates/templates'
import { ImagePlus, Trash2, Image as ImageIcon } from 'lucide-react'
import { ElementFields } from './ElementFields'
import {
  MAX_PHOTOS,
  type CardConfig,
  type CardPhoto,
  type Occasion,
  occasionSchema,
} from '../../../shared/models/card'
import { compressPhoto } from '../lib/compress-photo'
import { defaultPhotoFrame } from '../../../shared/lib/photo-geometry'
import { PhotoProperties } from './PhotoProperties'
import { removePage } from '../lib/pages'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'

export function PagesFields({
  card,
  onChange,
  pageId,
  onSelectPage,
  selectedPhotoId,
  onSelectPhoto,
  selectedElementId = null,
  onSelectElement = () => {},
}: {
  card: CardConfig
  onChange: (card: CardConfig) => void
  pageId: string
  onSelectPage: (id: string) => void
  selectedPhotoId: string | null
  onSelectPhoto: (id: string | null) => void
  selectedElementId?: string | null
  onSelectElement?: (id: string | null) => void
}) {
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [draggingOver, setDraggingOver] = useState(false)
  const [mediaTab, setMediaTab] = useState<'photos' | 'background'>('photos')
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const latest = useRef(card)
  const mounted = useRef(false)
  const uploading = useRef(false)
  useEffect(() => {
    latest.current = card
  }, [card])
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  const page = card.pages.find((item) => item.id === pageId)
  const photos = card.photos.filter((photo) => photo.pageId === pageId)
  const pageIndex = card.pages.findIndex((item) => item.id === pageId)
  const isCover = pageId === 'cover'

  async function addPhotos(files: File[]) {
    if (uploading.current || files.length === 0) return
    const targetPageId = pageId
    const available = MAX_PHOTOS - latest.current.photos.length
    if (files.length > available) {
      setFeedback(
        t('ဒီ card မှာ ပုံ {0} ပုံပဲ ထပ်ထည့်နိုင်ပါသေးတယ်။', [available]),
      )
      return
    }
    uploading.current = true
    setBusy(true)
    setFeedback(t('ပုံတွေကို ချုံ့နေပါတယ်။ ဒီအဆင့်မှာ ခဏစောင့်ပေးပါ။'))
    const added: CardPhoto[] = []
    const failures: string[] = []
    try {
      for (const file of files) {
        try {
          const { src, ratio } = await compressPhoto(file)
          if (!mounted.current) return
          added.push({
            id: crypto.randomUUID(),
            pageId: targetPageId,
            src,
            caption: '',
            frame: defaultPhotoFrame(
              latest.current.photos.filter(
                (photo) => photo.pageId === targetPageId,
              ).length + added.length,
              ratio,
            ),
          })
        } catch (error) {
          failures.push(
            error instanceof Error ? error.message : t('ပုံထည့်မရပါ။'),
          )
        }
      }
      if (!mounted.current) return
      const current = latest.current
      if (
        targetPageId !== 'cover' &&
        !current.pages.some((item) => item.id === targetPageId)
      ) {
        setFeedback(t('ပုံထည့်မယ့် စာမျက်နှာ မရှိတော့ပါ။'))
        return
      }
      const accepted = added.slice(0, MAX_PHOTOS - current.photos.length)
      if (accepted.length) {
        onChange({ ...current, photos: [...current.photos, ...accepted] })
        onSelectPhoto(accepted[accepted.length - 1].id)
      }
      setFeedback(
        [
          accepted.length
            ? t('ပုံ {0} ပုံ ထည့်ပြီးပါပြီ။', [accepted.length])
            : '',
          ...failures,
        ]
          .filter(Boolean)
          .join(' '),
      )
    } finally {
      uploading.current = false
      if (mounted.current) setBusy(false)
    }
  }
  const updatePage = (change: Partial<NonNullable<typeof page>>) =>
    onChange({
      ...card,
      pages: card.pages.map((item) =>
        item.id === pageId ? { ...item, ...change } : item,
      ),
    })
  const hasBackground = isCover
    ? Boolean(card.background?.assetId)
    : Boolean(page?.background?.assetId)

  return (
    <div className="pages-editor">
      <div className="active-page-banner">
        <span className="active-page-icon">{isCover ? '📇' : '📄'}</span>
        <div className="active-page-info">
          <strong>
            {isCover
              ? t('ကတ်အဖုံး (Cover)')
              : page?.title || t('စာမျက်နှာ ({0})', [pageIndex + 1])}
          </strong>
          <span className="active-page-sub">
            {isCover
              ? t(' — ခေါင်းစဉ်၊ ရင်ထဲကစကား၊ အရောင်နှင့် အလှဆင်ခြင်း')
              : t(' — စာမျက်နှာ စာသား၊ စာရွက်ပုံစံနှင့် ဓာတ်ပုံများ')}
          </span>
        </div>
        {!isCover && (
          <>
            <button
              type="button"
              disabled={busy}
              className="active-page-delete-btn"
              title={t('ဒီစာမျက်နှာကို ဖျက်မယ်')}
              onClick={() => setDeleteConfirmOpen(true)}
            >
              <Trash2 size={13} />
              <span>{t('ဖျက်မယ်')}</span>
            </button>
            <ConfirmDialog
              isOpen={deleteConfirmOpen}
              title={t('စာမျက်နှာကို ဖျက်မလား?')}
              description={t(
                'ဒီစာမျက်နှာနဲ့ သူ့ထဲက ဓာတ်ပုံအားလုံးကို ဖျက်ပစ်ပါမည်။ ပြန်လည်ရယူနိုင်မည် မဟုတ်ပါ။',
              )}
              confirmText="Delete"
              cancelText="Cancel"
              variant="danger"
              icon="trash"
              onConfirm={() => {
                onChange(removePage(card, pageId))
                onSelectPage('cover')
                setDeleteConfirmOpen(false)
              }}
              onClose={() => setDeleteConfirmOpen(false)}
            />
          </>
        )}
      </div>

      {isCover && (
        <div className="cover-content-container">
          <div className="fields cover-fields">
            <label>
              {t('အထိမ်းအမှတ်')}
              <select
                value={card.occasion}
                onChange={(e) =>
                  onChange(
                    changeOccasion(
                      card,
                      occasionSchema.parse(e.target.value as Occasion),
                    ),
                  )
                }
              >
                {occasions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.icon} {item.name}
                  </option>
                ))}
              </select>
            </label>
            <WordsFields card={card} onChange={onChange} />
          </div>

          <div className="cover-style-container" style={{ marginTop: '14px' }}>
            <h4
              className="section-subheading"
              style={{
                fontSize: '13px',
                fontWeight: 600,
                margin: '0 0 10px',
                color: 'var(--ink)',
              }}
            >
              {t('ကတ်အဖုံး ပုံစံနှင့် Theme အရောင်')}
            </h4>
            <StyleFields card={card} onChange={onChange} />
          </div>
        </div>
      )}

      {!isCover && page && (
        <div className="inside-page-container">
          <div className="fields page-fields">
            <label>
              {t('စာရွက်ပုံစံ')}
              <select
                value={page.paper}
                onChange={(e) =>
                  updatePage({ paper: e.target.value as typeof page.paper })
                }
              >
                <option value="blank">{t('Blank — စာရွက်အလွတ်')}</option>
                <option value="lined">{t('မျဉ်းကြောင်းပါ စာရွက်')}</option>
              </select>
            </label>
            <label>
              {t('စာမျက်နှာ ခေါင်းစဉ်')}
              <input
                maxLength={160}
                placeholder={t('ဥပမာ - အမှတ်တရ ဓာတ်ပုံများ')}
                value={page.title}
                onChange={(e) => updatePage({ title: e.target.value })}
              />
            </label>
            <label>
              {t('စာမျက်နှာ စာသား')}
              <textarea
                rows={4}
                maxLength={2000}
                placeholder={t(
                  'ဒီစာမျက်နှာအတွက် ဆုတောင်းစကား သို့မဟုတ် ရင်ဖွင့်စကား...',
                )}
                value={page.message}
                onChange={(e) => updatePage({ message: e.target.value })}
              />
            </label>
            <p className="field-hint">
              {t(
                '💡 စာမထည့်လိုပါက အလွတ်ထားနိုင်ပါသည် (ဓာတ်ပုံသီးသန့် စာမျက်နှာအဖြစ် ပြုလုပ်နိုင်သည်)',
              )}
            </p>
          </div>

          <div className="page-colors-section" style={{ marginTop: '14px' }}>
            <ColorPaletteFields
              colors={page.colors ?? card.appearance.colors}
              onChangeColors={(newColors) => updatePage({ colors: newColors })}
              isCustomized={Boolean(page.colors)}
              onResetToDefault={() => updatePage({ colors: undefined })}
              legend={t('စာမျက်နှာ အရောင်တွဲများ')}
              resetButtonText={t('Cover အရောင်အတိုင်းထားမယ်')}
              showCustomPickers={true}
            />
          </div>

          <div
            className="page-typography-section"
            style={{ marginTop: '14px' }}
          >
            <TextStyleFields
              heading={{
                ...card.appearance.heading,
                ...(page.heading ?? {}),
              }}
              body={{
                ...card.appearance.body,
                ...(page.body ?? {}),
              }}
              onChangeHeading={(change) =>
                updatePage({
                  heading: { ...(page.heading ?? {}), ...change },
                })
              }
              onChangeBody={(change) =>
                updatePage({
                  body: { ...(page.body ?? {}), ...change },
                })
              }
              isCustomized={Boolean(page.heading || page.body)}
              onResetToDefault={() =>
                updatePage({
                  heading: undefined,
                  body: undefined,
                })
              }
              legend={t('စာလုံးပုံစံ ပြင်မယ်')}
              headingLabel={t('ခေါင်းစဉ်')}
              bodyLabel={t('စာသား')}
            />
          </div>
        </div>
      )}

      {/* Unified Media Section (Photos + Background) with Tabs */}
      <div className="media-section-card">
        <div className="media-tabs-header" role="tablist">
          <button
            type="button"
            className={`media-tab-btn ${mediaTab === 'photos' ? 'active' : ''}`}
            onClick={() => setMediaTab('photos')}
          >
            <ImagePlus size={14} />
            <span>
              {t('ကတ်ဓာတ်ပုံများ (')}
              {photos.length}/{MAX_PHOTOS})
            </span>
          </button>
          <button
            type="button"
            className={`media-tab-btn ${mediaTab === 'background' ? 'active' : ''}`}
            onClick={() => setMediaTab('background')}
          >
            <ImageIcon size={14} />
            <span>
              {t('နောက်ခံပုံ')} {hasBackground ? '✓' : ''}
            </span>
          </button>
        </div>

        <div className="media-tab-content">
          {mediaTab === 'photos' && (
            <div className="photos-tab-pane">
              <div
                className={`photo-dropzone compact ${draggingOver ? 'is-over' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (!busy) setDraggingOver(true)
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                    setDraggingOver(false)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  setDraggingOver(false)
                  void addPhotos(Array.from(e.dataTransfer.files))
                }}
              >
                <div className="compact-dropzone-content">
                  <ImagePlus size={22} aria-hidden="true" />
                  <div className="compact-dropzone-text">
                    <label className="button ghost compact-file-btn">
                      Image Picker
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={busy || card.photos.length >= MAX_PHOTOS}
                        onChange={(e) => {
                          const files = Array.from(e.target.files ?? [])
                          e.target.value = ''
                          void addPhotos(files)
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {feedback && (
                <p className="upload-feedback" role="status" aria-live="polite">
                  {t(feedback ?? '')}
                </p>
              )}

              {photos.length > 0 && (
                <div
                  className="photo-layer-list"
                  role="group"
                  aria-label={t('ပုံ အလွှာများ')}
                >
                  {photos.map((photo, index) => (
                    <button
                      key={photo.id}
                      className="photo-layer-choice"
                      aria-pressed={selectedPhotoId === photo.id}
                      onClick={() => onSelectPhoto(photo.id)}
                    >
                      <img src={photo.src} alt="" />
                      <span>
                        {t('ပုံ')}
                        {index + 1}
                        {photo.caption ? ` · ${photo.caption}` : ''}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {photos.find((photo) => photo.id === selectedPhotoId) && (
                <PhotoProperties
                  card={card}
                  photoId={selectedPhotoId!}
                  onChange={onChange}
                  onSelect={onSelectPhoto}
                />
              )}
            </div>
          )}

          {mediaTab === 'background' && (
            <div className="background-tab-pane">
              <BackgroundFields
                key={pageId}
                card={card}
                pageId={pageId}
                onChange={onChange}
              />
            </div>
          )}
        </div>
      </div>

      <ElementFields
        card={card}
        pageId={pageId}
        onChange={onChange}
        selectedElementId={selectedElementId}
        onSelectElement={onSelectElement}
      />
    </div>
  )
}
