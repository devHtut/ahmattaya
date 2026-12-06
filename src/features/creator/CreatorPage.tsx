import { t } from '../../shared/i18n/locale.ts'
import { Fragment, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Cake,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Mail,
  Music,
  Palette,
  Plus,
  Send,
  Share2,
} from 'lucide-react'
import {
  MAX_PAGES,
  type CardConfig,
  type Occasion,
} from '../../shared/models/card'
import { occasions } from '../../shared/templates/templates'
import { CardPreview } from '../../shared/ui/CardPreview'
import { DraftStatus } from './components/DraftStatus'
import { EventFields } from './components/EventFields'
import { CanvasWorkspace } from './components/CanvasWorkspace'
import { useCakeEditor } from '../cake/lib/useCakeEditor'
import { CakeFields } from '../cake/components/CakeFields'
import { CakePreview } from '../cake/components/CakePreview'
import { WeddingEventCard } from '../receiver/components/WeddingEventCard'
import { AnniversaryTimeline } from '../receiver/components/AnniversaryTimeline'
import { OpeningInvitation } from '../../shared/ui/OpeningInvitation'
import { OpeningFields } from './components/OpeningFields'
import { MusicFields } from './components/MusicFields'
import { PagesFields } from './components/PagesFields'
import { createPage } from './lib/pages'
import type { ProjectWorkspace } from './hooks/useCreatorDraft'

export type MakerStep =
  'opening' | 'pages' | 'event' | 'cake' | 'music' | 'publish'

type CanvasView = 'opening' | 'pages' | 'cake' | 'event'

type StepDefinition = {
  id: MakerStep
  label: string
  title: string
  hint: string
  icon: typeof Mail
  view: CanvasView
}

function getSteps(occasion: Occasion): StepDefinition[] {
  const isBirthday = occasion === 'birthday'
  const isAnniversary = occasion === 'anniversary'
  const isWedding = occasion === 'wedding-invitation'

  const eventLabel = isBirthday
    ? t('မွေးနေ့မှတ်တမ်း')
    : isAnniversary
      ? t('အမှတ်တရ')
      : t('အစီအစဉ်')

  const eventTitle = isBirthday
    ? t('မွေးနေ့ အမှတ်တရ မှတ်တမ်း')
    : isAnniversary
      ? t('နှစ်ပတ်လည် အမှတ်တရ မှတ်တမ်း')
      : isWedding
        ? t('မင်္ဂလာပွဲ အစီအစဉ်')
        : t('ပွဲအစီအစဉ်')

  const eventHint = isBirthday
    ? t(
        'ယခုမွေးနေ့နှင့် လွန်ခဲ့သောနှစ်များက မွေးနေ့အမှတ်တရပုံရိပ် Timeline ကို ပြင်ဆင်ပါ။',
      )
    : isAnniversary
      ? t(
          'နှစ်ပတ်လည်သက်တမ်းနှင့် အတူဖြတ်သန်းခဲ့သော အမှတ်တရ Timeline ကို ပြင်ဆင်ပါ။',
        )
      : isWedding
        ? t(
            'မင်္ဂလာရက်၊ ခန်းမ၊ Google Maps နှင့် RSVP ဧည့်စာရင်း အချက်အလက်များ။',
          )
        : t('ပွဲရက်စွဲ၊ အစီအစဉ်နှင့် အမှတ်တရ အချက်အလက်များ။')

  return [
    {
      id: 'opening',
      label: t('ဖိတ်စာ'),
      title: t('အဖွင့်ဖိတ်စာ'),
      hint: t('လက်ခံသူ ပထမဆုံး တွေ့ရမယ့် စာအိတ် သို့မဟုတ် လက်ဆောင်ဘူးလေး။'),
      icon: Mail,
      view: 'opening',
    },
    {
      id: 'pages',
      label: t('စာမျက်နှာများ'),
      title: t('ကတ်အဖုံးနှင့် စာမျက်နှာများ'),
      hint: t(
        'ကတ်အဖုံးနှင့် စာမျက်နှာများ၏ စာသား၊ နောက်ခံ၊ အရောင်နှင့် ဓာတ်ပုံများကို ပြင်ဆင်ပါ။',
      ),
      icon: Palette,
      view: 'pages',
    },
    {
      id: 'event',
      label: eventLabel,
      title: eventTitle,
      hint: eventHint,
      icon: Calendar,
      view: 'event',
    },
    {
      id: 'cake',
      label: t('ကိတ်မုန့်'),
      title: t('ကိတ်မုန့် အလှဆင်'),
      hint: t('ကိတ်မုန့်လေး ပုံဖော်ပြီး ဖယောင်းတိုင်လေးတွေ စိုက်ပါ။'),
      icon: Cake,
      view: 'cake',
    },
    {
      id: 'music',
      label: t('သံစဉ်'),
      title: t('နောက်ခံ သံစဉ်'),
      hint: t('ကတ်ဖွင့်ချိန် သံစဥ်လေးတပုဒ် ပွင့်လာစေမယ်။'),
      icon: Music,
      view: 'pages',
    },
    {
      id: 'publish',
      label: t('မျှဝေမယ်'),
      title: t('စစ်ဆေး & မျှဝေမယ်'),
      hint: t('ကတ်လေးကို အစအဆုံး စစ်ဆေးပြီး လက်ခံသူထံ မျှဝေလိုက်ပါ။'),
      icon: Send,
      view: 'pages',
    },
  ]
}

export function CreatorPage({
  card,
  onChange,
  saveStatus,
  onRetrySave,
  workspace,
}: {
  card: CardConfig
  onChange: (card: CardConfig) => void
  saveStatus: 'idle' | 'saved' | 'error' | 'blocked'
  onRetrySave: () => void
  workspace?: ProjectWorkspace
}) {
  const [step, setStep] = useState<MakerStep>('pages')
  const [view, setView] = useState<CanvasView>('pages')
  const [panelSize, setPanelSize] = useState(45)
  const makerBody = useRef<HTMLDivElement>(null)
  const panelDrag = useRef<{ y: number; size: number; height: number } | null>(
    null,
  )
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null)
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null,
  )
  const [selectedPageId, setSelectedPageId] = useState('cover')
  const [touchStartX, setTouchStartX] = useState<number | null>(null)

  const cakeEditor = useCakeEditor(card.cake, (cake) =>
    onChange({ ...card, cake }),
  )

  const previewPageId = card.pages.some((page) => page.id === selectedPageId)
    ? selectedPageId
    : 'cover'

  const cakePlacement = card.cake.placement || 'end'
  const hasValidPagePlacement =
    cakePlacement !== 'end' &&
    (cakePlacement === 'cover' ||
      card.pages.some((p) => p.id === cakePlacement))
  const effectiveCakePlacement = hasValidPagePlacement ? cakePlacement : 'end'

  const allPageIds = ['cover', ...card.pages.map((p) => p.id)]
  const currentPageIndex = Math.max(0, allPageIds.indexOf(previewPageId))
  const totalPagesCount = allPageIds.length

  function handlePrevPage() {
    if (currentPageIndex > 0) {
      setSelectedPageId(allPageIds[currentPageIndex - 1])
      setSelectedPhotoId(null)
      setSelectedElementId(null)
    }
  }

  function handleNextPage() {
    if (currentPageIndex < totalPagesCount - 1) {
      setSelectedPageId(allPageIds[currentPageIndex + 1])
      setSelectedPhotoId(null)
      setSelectedElementId(null)
    }
  }

  function handleAddNewPage() {
    if (card.pages.length < MAX_PAGES) {
      const next = createPage(crypto.randomUUID())
      onChange({ ...card, pages: [...card.pages, next] })
      setSelectedPageId(next.id)
      setSelectedPhotoId(null)
      setSelectedElementId(null)
      setView('pages')
    }
  }

  function handleTouchStart(e: React.TouchEvent) {
    setTouchStartX(e.touches[0].clientX)
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX === null) return
    const diffX = e.changedTouches[0].clientX - touchStartX
    if (diffX > 45) {
      handlePrevPage()
    } else if (diffX < -45) {
      handleNextPage()
    }
    setTouchStartX(null)
  }

  const steps = getSteps(card.occasion)
  const stepIndex = Math.max(
    0,
    steps.findIndex((s) => s.id === step),
  )
  const stepDef = steps[stepIndex] ?? steps[0]
  const isFirst = stepIndex <= 0
  const isLast = stepIndex >= steps.length - 1

  function goTo(target: MakerStep) {
    const def = steps.find((s) => s.id === target)
    setStep(target)
    if (def) setView(def.view)
    if (target !== 'pages') setSelectedPhotoId(null)
  }
  function go(delta: -1 | 1) {
    const next = steps[stepIndex + delta]
    if (next) goTo(next.id)
  }

  return (
    <div className="maker">
      {['error', 'blocked'].includes(saveStatus) && (
        <DraftStatus status={saveStatus} onRetry={onRetrySave} />
      )}

      {/* Step journey */}
      <nav className="maker-journey" aria-label={t('ဖန်တီးမှု အဆင့်များ')}>
        <div className="journey-track" role="list">
          {steps.map((s, i) => (
            <button
              key={s.id}
              className={`journey-step ${i < stepIndex ? 'is-done' : ''}`}
              onClick={() => goTo(s.id)}
              aria-current={i === stepIndex ? 'step' : undefined}
              aria-label={`${i + 1}. ${s.label}`}
              title={s.label}
              role="listitem"
            >
              <span className="step-index">
                {i < stepIndex ? (
                  <>
                    <Check size={13} className="step-complete-icon" />
                    <span className="compact-step-number">{i + 1}</span>
                  </>
                ) : (
                  i + 1
                )}
              </span>
              <span className="step-text">{s.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <div
        className="maker-body"
        ref={makerBody}
        style={{ '--compact-panel-size': `${panelSize}%` } as CSSProperties}
      >
        {/* The bench — live preview */}
        <section
          className={`maker-stage maker-stage-${view}`}
          aria-label={t('ကတ် နမူနာ')}
        >
          <div
            className="preview-switch"
            role="group"
            aria-label={t('ကြည့်မယ့် အပိုင်း')}
          >
            {(
              [
                { id: 'opening', label: t('ဖိတ်စာ') },
                {
                  id: 'pages',
                  label: t('ကတ်ပြား{0}', [
                    card.pages.length
                      ? t(' ({0} မျက်နှာ)', [card.pages.length + 1])
                      : '',
                  ]),
                },
                ...(card.occasion === 'wedding-invitation'
                  ? [{ id: 'event' as CanvasView, label: t('မင်္ဂလာပွဲ') }]
                  : (card.occasion === 'anniversary' &&
                        card.event?.anniversary?.enabled !== false) ||
                      (card.occasion === 'birthday' &&
                        card.event?.anniversary?.enabled)
                    ? [
                        {
                          id: 'event' as CanvasView,
                          label:
                            card.occasion === 'birthday'
                              ? t('မွေးနေ့မှတ်တမ်း')
                              : t('မှတ်တမ်း'),
                        },
                      ]
                    : []),
                { id: 'cake', label: t('ကိတ်မုန့်') },
              ] as { id: CanvasView; label: string }[]
            ).map((v) => (
              <button
                key={v.id}
                aria-pressed={view === v.id}
                onClick={() => {
                  setView(v.id)
                  if (v.id === 'event') {
                    setStep('event')
                  } else if (v.id === 'cake') {
                    setStep('cake')
                  } else if (v.id === 'opening') {
                    setStep('opening')
                  } else if (
                    v.id === 'pages' &&
                    (step === 'event' || step === 'cake' || step === 'opening')
                  ) {
                    setStep('pages')
                  }
                }}
              >
                {v.label}
              </button>
            ))}
          </div>

          <div
            className="bench"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {view === 'pages' && (
              <>
                <button
                  type="button"
                  className="canvas-flip-arrow prev"
                  disabled={currentPageIndex <= 0}
                  onClick={handlePrevPage}
                  title={t('ရှေ့စာမျက်နှာသို့ လှန်မယ်')}
                  aria-label={t('ရှေ့စာမျက်နှာ')}
                >
                  <ChevronLeft size={24} />
                </button>

                <button
                  type="button"
                  className="canvas-flip-arrow next"
                  disabled={currentPageIndex >= totalPagesCount - 1}
                  onClick={handleNextPage}
                  title={t('နောက်စာမျက်နှာသို့ လှန်မယ်')}
                  aria-label={t('နောက်စာမျက်နှာ')}
                >
                  <ChevronRight size={24} />
                </button>

                {card.pages.length < MAX_PAGES && (
                  <button
                    type="button"
                    className="canvas-add-page-floating"
                    onClick={handleAddNewPage}
                    title={t('စာမျက်နှာသစ် ထည့်မယ် (+)')}
                  >
                    <Plus size={16} />
                    <span className="floating-text">{t('စာမျက်နှာသစ်')}</span>
                  </button>
                )}
              </>
            )}

            <div className="artboard">
              {view === 'opening' ? (
                <OpeningInvitation
                  opening={card.opening}
                  receiverName={card.receiverName}
                  senderName={card.senderName}
                  occasion={card.occasion}
                />
              ) : view === 'cake' ? (
                <CakePreview recipe={card.cake} editor={cakeEditor} />
              ) : view === 'event' ? (
                <div className="bench-event-preview">
                  {card.occasion === 'wedding-invitation' ? (
                    <WeddingEventCard
                      wedding={card.event?.wedding}
                      cardId={workspace?.project.id}
                      coupleNames={card.title}
                    />
                  ) : (card.occasion === 'anniversary' &&
                      card.event?.anniversary?.enabled !== false) ||
                    (card.occasion === 'birthday' &&
                      card.event?.anniversary?.enabled) ? (
                    <AnniversaryTimeline
                      anniversary={card.event?.anniversary}
                      coupleNames={card.title}
                      colors={
                        card.event?.anniversary?.colors ??
                        card.appearance.colors
                      }
                      isBirthday={card.occasion === 'birthday'}
                      appearance={card.appearance}
                    />
                  ) : (
                    <div className="bench-event-empty">
                      <p>
                        {card.occasion === 'anniversary'
                          ? t(
                              'နှစ်ပတ်လည် အမှတ်တရ Timeline ကို ပိတ်ထားပါသည်။ ပြန်လည်ထည့်သွင်းလိုပါက ညာဘက်ရှိ “နှစ်ပတ်လည် အမှတ်တရ Timeline ထည့်သွင်းမည်” ကို ဖွင့်ပေးပါ။',
                            )
                          : card.occasion === 'birthday'
                            ? t(
                                'မွေးနေ့ အမှတ်တရ Timeline ကို ပိတ်ထားပါသည်။ ပြန်လည်ထည့်သွင်းလိုပါက ညာဘက်ရှိ “မွေးနေ့ အမှတ်တရ Timeline ထည့်သွင်းမည်” ကို ဖွင့်ပေးပါ။',
                              )
                            : t(
                                'မင်္ဂလာဖိတ်စာ၊ နှစ်ပတ်လည် သို့မဟုတ် မွေးနေ့မှတ်တမ်း ဖွင့်ထားသော ကတ်များတွင်သာ အစီအစဉ် အထူးကဏ္ဍများ ပါဝင်ပါသည်။',
                              )}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {view === 'pages' && step === 'pages' && (
                    <CanvasWorkspace
                      card={card}
                      pageId={previewPageId}
                      onSelectPage={(id) => {
                        setSelectedPageId(id)
                        setSelectedPhotoId(null)
                        setSelectedElementId(null)
                      }}
                      selectedId={selectedPhotoId}
                      onSelect={(id) => {
                        setSelectedPhotoId(id)
                        if (id) setSelectedElementId(null)
                      }}
                      onCommit={(id, frame) =>
                        onChange({
                          ...card,
                          photos: card.photos.map((photo) =>
                            photo.id === id ? { ...photo, frame } : photo,
                          ),
                        })
                      }
                      selectedElementId={selectedElementId}
                      onSelectElement={(id) => {
                        setSelectedElementId(id)
                        if (id) setSelectedPhotoId(null)
                      }}
                      onCommitElement={(id, frame) =>
                        onChange({
                          ...card,
                          elements: (card.elements ?? []).map((el) =>
                            el.id === id ? { ...el, frame } : el,
                          ),
                        })
                      }
                    />
                  )}
                  <CardPreview
                    key={previewPageId}
                    card={card}
                    pageId={view === 'pages' ? previewPageId : 'cover'}
                    selectedPhotoId={view === 'pages' ? selectedPhotoId : null}
                    onSelectPhoto={
                      view === 'pages'
                        ? (id) => {
                            setSelectedPhotoId(id)
                            if (id) setSelectedElementId(null)
                          }
                        : undefined
                    }
                    onCommitPhoto={
                      view === 'pages'
                        ? (id, frame) =>
                            onChange({
                              ...card,
                              photos: card.photos.map((photo) =>
                                photo.id === id ? { ...photo, frame } : photo,
                              ),
                            })
                        : undefined
                    }
                    selectedElementId={
                      view === 'pages' ? selectedElementId : null
                    }
                    onSelectElement={
                      view === 'pages'
                        ? (id) => {
                            setSelectedElementId(id)
                            if (id) setSelectedPhotoId(null)
                          }
                        : undefined
                    }
                    onCommitElement={
                      view === 'pages'
                        ? (id, frame) =>
                            onChange({
                              ...card,
                              elements: (card.elements ?? []).map((el) =>
                                el.id === id ? { ...el, frame } : el,
                              ),
                            })
                        : undefined
                    }
                  />
                </>
              )}
            </div>
          </div>

          {view === 'pages' && (
            <div
              className="card-stage-pagination"
              role="tablist"
              aria-label={t('စာမျက်နှာ ရွေးချယ်ရန်')}
            >
              <button
                type="button"
                className={`stage-page-dot ${selectedPageId === 'cover' ? 'active' : ''}`}
                onClick={() => {
                  setSelectedPageId('cover')
                  setSelectedPhotoId(null)
                  setSelectedElementId(null)
                }}
                title={t('ကတ်အဖုံး')}
              >
                {t('📇 အဖုံး')}
              </button>

              {card.cake.enabled && effectiveCakePlacement === 'cover' && (
                <button
                  type="button"
                  className="stage-page-dot cake-indicator"
                  onClick={() => {
                    setView('cake')
                    setStep('cake')
                  }}
                  title={t('ကိတ်မုန့် (မျက်နှာဖုံး အပြီးတွင် ပေါ်မည်)')}
                >
                  {t('🎂 ကိတ်')}
                </button>
              )}

              {card.pages.map((p, idx) => (
                <Fragment key={p.id}>
                  <button
                    type="button"
                    className={`stage-page-dot ${selectedPageId === p.id ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedPageId(p.id)
                      setSelectedPhotoId(null)
                      setSelectedElementId(null)
                    }}
                    title={p.title || t('စာမျက်နှာ {0}', [idx + 1])}
                  >
                    📄 {idx + 1}
                  </button>
                  {card.cake.enabled && effectiveCakePlacement === p.id && (
                    <button
                      type="button"
                      className="stage-page-dot cake-indicator"
                      onClick={() => {
                        setView('cake')
                        setStep('cake')
                      }}
                      title={t('ကိတ်မုန့် (စာမျက်နှာ {0} အပြီးတွင် ပေါ်မည်)', [
                        idx + 1,
                      ])}
                    >
                      {t('🎂 ကိတ်')}
                    </button>
                  )}
                </Fragment>
              ))}

              {card.cake.enabled && effectiveCakePlacement === 'end' && (
                <button
                  type="button"
                  className="stage-page-dot cake-indicator"
                  onClick={() => {
                    setView('cake')
                    setStep('cake')
                  }}
                  title={t('ကိတ်မုန့် (ကတ်ရဲ့ နောက်ဆုံးတွင် ပေါ်မည်)')}
                >
                  {t('🎂 ကိတ်')}
                </button>
              )}

              {card.pages.length < MAX_PAGES && (
                <button
                  type="button"
                  className="stage-page-add"
                  onClick={handleAddNewPage}
                  title={t('စာမျက်နှာအသစ် ထည့်မယ်')}
                >
                  <Plus size={13} />
                </button>
              )}
            </div>
          )}
        </section>

        {/* The working sheet */}
        <section className="maker-panel" aria-labelledby="step-heading">
          <div
            className="compact-panel-handle"
            role="separator"
            tabIndex={0}
            aria-label={t('Edit panel အမြင့် ဆွဲညှိရန်')}
            aria-orientation="horizontal"
            aria-valuemin={30}
            aria-valuemax={65}
            aria-valuenow={panelSize}
            aria-valuetext={`${Math.round(panelSize)}%`}
            onPointerDown={(event) => {
              if (event.button !== 0) return
              const height = makerBody.current?.getBoundingClientRect().height
              if (!height) return
              event.preventDefault()
              event.currentTarget.focus({ preventScroll: true })
              panelDrag.current = { y: event.clientY, size: panelSize, height }
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => {
              const drag = panelDrag.current
              if (!drag) return
              setPanelSize(
                Math.max(
                  30,
                  Math.min(
                    65,
                    drag.size + ((drag.y - event.clientY) / drag.height) * 100,
                  ),
                ),
              )
            }}
            onPointerUp={(event) => {
              panelDrag.current = null
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId)
              }
            }}
            onPointerCancel={() => {
              panelDrag.current = null
            }}
            onLostPointerCapture={() => {
              panelDrag.current = null
            }}
            onKeyDown={(event) => {
              const sizes: Record<string, number> = {
                ArrowUp: Math.min(65, panelSize + 5),
                ArrowDown: Math.max(30, panelSize - 5),
                Home: 30,
                End: 65,
              }
              if (event.key in sizes) {
                event.preventDefault()
                setPanelSize(sizes[event.key])
              }
            }}
          >
            <span aria-hidden="true" />
          </div>
          <div className="compact-panel-scroll" key={step}>
            <div className="panel-head">
              <span className="step-kicker">
                Step {stepIndex + 1} / {steps.length}
              </span>
              <h2 id="step-heading">{stepDef.title}</h2>
              <p>{stepDef.hint}</p>
            </div>

            <div className="panel-body">
              {step === 'opening' && (
                <OpeningFields card={card} onChange={onChange} />
              )}

              {step === 'pages' && (
                <PagesFields
                  card={card}
                  onChange={onChange}
                  pageId={previewPageId}
                  onSelectPage={(id) => {
                    setSelectedPageId(id)
                    setSelectedPhotoId(null)
                    setSelectedElementId(null)
                    setView('pages')
                  }}
                  selectedPhotoId={selectedPhotoId}
                  onSelectPhoto={(id) => {
                    setSelectedPhotoId(id)
                    if (id) setSelectedElementId(null)
                  }}
                  selectedElementId={selectedElementId}
                  onSelectElement={(id) => {
                    setSelectedElementId(id)
                    if (id) setSelectedPhotoId(null)
                  }}
                />
              )}

              {step === 'event' && (
                <EventFields
                  card={card}
                  onChange={onChange}
                  projectId={workspace?.project.id}
                  cloudProjectId={workspace?.project.cloud?.projectId}
                  cloudOwnerId={workspace?.project.cloud?.ownerId}
                />
              )}

              {step === 'cake' && (
                <CakeFields
                  card={card}
                  onChange={(next) => cakeEditor.changeRecipe(next.cake)}
                  editor={cakeEditor}
                />
              )}

              {step === 'music' && (
                <MusicFields card={card} onChange={onChange} />
              )}

              {step === 'publish' && (
                <div className="publish-step-panel">
                  <div className="publish-summary-card">
                    <div className="publish-summary-header">
                      <div>
                        <h4 className="publish-card-title">
                          {card.title || t('အမှတ်တရ ကတ်')}
                        </h4>
                        <p className="publish-card-meta">
                          {occasions.find((o) => o.id === card.occasion)
                            ?.name ?? t('အမှတ်တရ')}{' '}
                          ·{' '}
                          {card.pages.length
                            ? t('အဖုံးအပြင် စာမျက်နှာ {0} မျက်နှာ', [
                                card.pages.length,
                              ])
                            : t('အဖုံးစာမျက်နှာ')}{' '}
                          {t('· ဓာတ်ပုံ')}
                          {card.photos.length} {t('ပုံ')}
                        </p>
                      </div>
                    </div>

                    <div className="publish-quick-actions">
                      <Link
                        to="/preview"
                        className="button ghost preview-full-btn"
                      >
                        <Eye size={15} />{' '}
                        {t('လက်ခံသူ မြင်ရမယ့်ပုံစံ အစအဆုံး စစ်ဆေးမယ်')}
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="panel-foot">
              <button
                className="button ghost"
                onClick={() => go(-1)}
                disabled={isFirst}
              >
                <ArrowLeft size={15} /> {t('အရင်အဆင့်')}
              </button>
              <div className="step-dots" aria-hidden="true">
                {steps.map((s, i) => (
                  <span key={s.id} className={i === stepIndex ? 'on' : ''} />
                ))}
              </div>
              {isLast ? (
                <button
                  type="button"
                  className="button primary publish-action-btn"
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('open-share-dialog'))
                  }}
                >
                  <Share2 size={15} /> Share
                </button>
              ) : (
                <button className="button primary" onClick={() => go(1)}>
                  {t('နောက်အဆင့်')}
                  <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
