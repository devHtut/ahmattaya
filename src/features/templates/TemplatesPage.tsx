import { t } from '../../shared/i18n/locale.ts'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Eye, Plus, X } from 'lucide-react'
import {
  templateCatalog,
  createTemplateCard,
} from '../../shared/templates/catalog'
import { occasions } from '../../shared/templates/templates'
import { CardPreview } from '../../shared/ui/CardPreview'
import { OpeningInvitation } from '../../shared/ui/OpeningInvitation'
import { CakeIllustration } from '../cake/components/CakeIllustration'
import { findMusicTrack } from '../../shared/audio/tracks'
import type { ProjectWorkspace } from '../creator/hooks/useCreatorDraft'
import { DraftStatus } from '../creator/components/DraftStatus'

type Template = (typeof templateCatalog)[number]
function TemplatePreview({
  template,
  onClose,
  onUse,
}: {
  template: Template
  onClose: () => void
  onUse: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [view, setView] = useState('cover')
  const card = createTemplateCard(template.id)!
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])
  const track = findMusicTrack(card.music.trackId)
  return (
    <dialog
      ref={dialog}
      className="template-dialog"
      onClose={() => {
        if (!dialog.current?.open) onClose()
      }}
      aria-labelledby="template-preview-title"
    >
      <div className="template-dialog-heading">
        <div>
          <span className="eyebrow">{t('နမူနာ ကြည့်ရန်')}</span>
          <h2 id="template-preview-title">{template.name}</h2>
        </div>
        <button
          autoFocus
          className="icon-button"
          aria-label={t('နမူနာ ပိတ်မယ်')}
          onClick={() => dialog.current?.close()}
        >
          <X size={18} />
        </button>
      </div>
      <div className="template-dialog-grid">
        <div className="template-preview-stage">
          {view === 'opening' ? (
            <OpeningInvitation
              key={template.id}
              opening={card.opening}
              receiverName=""
              senderName=""
              occasion={template.occasion}
            />
          ) : view === 'cake' ? (
            <CakeIllustration recipe={card.cake} />
          ) : (
            <CardPreview card={card} pageId={view} />
          )}
        </div>
        <div className="template-preview-info">
          <p>{template.description}</p>
          <label>
            {t('ကြည့်မယ့် အပိုင်း')}
            <select value={view} onChange={(e) => setView(e.target.value)}>
              <option value="opening">{t('အဖွင့်ဖိတ်စာ')}</option>
              <option value="cover">{t('အဖုံးကတ်')}</option>
              {card.pages.map((page, index) => (
                <option key={page.id} value={page.id}>
                  {t('စာမျက်နှာ')}
                  {index + 2} · {page.title}
                </option>
              ))}
              {card.cake.enabled && (
                <option value="cake">{t('Cake နမူနာ')}</option>
              )}
            </select>
          </label>
          <ul className="template-includes">
            <li>{t('အဖွင့်ဖိတ်စာနဲ့ ကတ် ပါဝင်ပါတယ်')}</li>
            <li>
              {t('နေရာရွှေ့၊ အရွယ်ပြောင်းနိုင်တဲ့ Stickers')}
              {card.elements.length} {t('ခု')}
            </li>
            <li>
              {t('စုစုပေါင်း စာမျက်နှာ')} {card.pages.length + 1} {t('မျက်နှာ')}
            </li>
            {card.cake.enabled && (
              <li>
                {card.cake.flavor} Cake {card.cake.tiers} {t('ထပ်')}
              </li>
            )}
            <li>
              {track
                ? t('သံစဉ် · {0}', [track.title])
                : t('သီချင်း မပါပါ — နောက်မှ ထည့်နိုင်ပါတယ်')}
            </li>
          </ul>
          <p className="field-hint">
            {t(
              'စာသား၊ အရောင်၊ ပုံနဲ့ သီချင်းအားလုံးကို ဆက်ပြင်နိုင်ပါတယ်။ ဒီနမူနာမှာ သီချင်း မဖွင့်ပါ။',
            )}
          </p>
          <button className="button primary" onClick={onUse}>
            {t('ဒီပုံစံနဲ့ စမယ်')}
            <ArrowRight size={16} />
          </button>
          <p className="field-hint">
            {t(
              'Project အသစ်အဖြစ် သိမ်းပေးပါမယ်။ ရှိပြီးသား Project တွေ ဆက်ရှိနေပါမယ်။',
            )}
          </p>
        </div>
      </div>
    </dialog>
  )
}
export function TemplatesPage({
  workspace: w,
}: {
  workspace: ProjectWorkspace
}) {
  const [params, setParams] = useSearchParams()
  const requested = params.get('occasion')
  const filter = occasions.some((item) => item.id === requested)
    ? requested
    : 'all'
  const [selected, setSelected] = useState<string | null>(null)
  const navigate = useNavigate()
  const templates = templateCatalog.filter(
    (item) => filter === 'all' || item.occasion === filter,
  )
  const preview = templateCatalog.find((item) => item.id === selected)
  const startTemplate = (id: string) => {
    if (w.createFromTemplate(id)) navigate('/create')
  }
  return (
    <main id="main-content" className="page-width album">
      <div className="page-head">
        <div>
          <h1>Templates</h1>
          <p className="muted">
            {t(
              'အသင့်ပြင်ထားသော ပုံစံကို ရွေးချယ်ပြီး စိတ်ကြိုက် ပြင်ဆင်ဖန်တီးပါ။',
            )}
          </p>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            w.create(occasions.find((item) => item.id === filter)?.id)
            navigate('/create')
          }}
        >
          <Plus size={17} /> {t('ဗလာကတ်')}
        </button>
      </div>
      {['error', 'blocked'].includes(w.saveStatus) && (
        <DraftStatus status={w.saveStatus} onRetry={w.retrySave} />
      )}
      <div className="album-toolbar">
        <div
          className="album-filter"
          role="group"
          aria-label={t('အထိမ်းအမှတ်အလိုက် စစ်ထုတ်ရန်')}
        >
          <button aria-pressed={filter === 'all'} onClick={() => setParams({})}>
            All
          </button>
          {occasions.map((item) => (
            <button
              key={item.id}
              aria-pressed={filter === item.id}
              onClick={() => setParams({ occasion: item.id })}
            >
              {item.icon} {item.name}
            </button>
          ))}
        </div>
        <p className="album-count" role="status">
          Total : {templates.length}
        </p>
      </div>
      <div className="album-grid">
        {templates.map((template) => {
          const card = createTemplateCard(template.id)!
          return (
            <article className="album-card" key={template.id}>
              <div className="album-thumb" aria-hidden="true">
                <CardPreview card={card} />
              </div>
              <div className="album-body">
                <span className="eyebrow">
                  {
                    occasions.find((item) => item.id === template.occasion)
                      ?.name
                  }
                </span>
                <h2>{template.name}</h2>
                <p>{template.description}</p>
                <div className="album-badges">
                  <span>
                    {t('စာမျက်နှာ')} {card.pages.length + 1} {t('ခုပါသည်')}
                  </span>
                  <span>
                    ✨ Stickers {card.elements.length} {t('ခု')}
                  </span>
                  {card.cake.enabled && <span>{t('🎂 ကိတ်မုန့်')}</span>}
                  {card.music.trackId !== 'none' && (
                    <span>{t('🎵 သံစဉ်')}</span>
                  )}
                </div>
                <div className="album-actions">
                  <button
                    className="button secondary"
                    aria-label={`Preview ${template.name}`}
                    onClick={() => setSelected(template.id)}
                  >
                    <Eye size={15} /> {t('ကြည့်မယ်')}
                  </button>
                  <button
                    className="button primary"
                    aria-label={`Use ${template.name}`}
                    onClick={() => startTemplate(template.id)}
                  >
                    {t('ဒီပုံစံနဲ့ စမယ်')}
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      {preview && (
        <TemplatePreview
          key={preview.id}
          template={preview}
          onClose={() => setSelected(null)}
          onUse={() => startTemplate(preview.id)}
        />
      )}
    </main>
  )
}
