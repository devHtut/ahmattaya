import { t } from '../../shared/i18n/locale.ts'
import { useCallback, useEffect, useRef, useState } from 'react'
import { PublishCard } from '../publishing/PublishCard'
import {
  CloudSyncButton,
  type CloudSyncHandle,
} from '../publishing/CloudSyncButton'
import { Link, useLocation } from 'react-router-dom'
import {
  Check,
  Cloud,
  Download,
  Eye,
  FileImage,
  FileJson,
  FolderKanban,
  LayoutTemplate,
  MoreHorizontal,
  Pencil,
  Printer,
  Redo2,
  Save,
  Share2,
  Undo2,
  Upload,
  X,
} from 'lucide-react'
import type { ProjectWorkspace } from '../creator/hooks/useCreatorDraft'
import {
  downloadProjectJson,
  parseProjectBackup,
  downloadCardImage,
  printCard,
} from './lib/export-card'

export function EditorToolbar({
  workspace: w,
}: {
  workspace: ProjectWorkspace
}) {
  const [prevProjectName, setPrevProjectName] = useState(w.project.name)
  const [name, setName] = useState(w.project.name)
  const [savedFlash, setSavedFlash] = useState(false)
  const [exportingImage, setExportingImage] = useState(false)
  const location = useLocation()

  if (prevProjectName !== w.project.name) {
    setPrevProjectName(w.project.name)
    setName(w.project.name)
  }

  const shareDialog = useRef<HTMLDialogElement>(null)
  const exportDialog = useRef<HTMLDialogElement>(null)
  const cloudSyncRef = useRef<CloudSyncHandle>(null)
  const [shareOpened, setShareOpened] = useState(false)

  useEffect(() => {
    const handleOpenShare = () => {
      setShareOpened(true)
      shareDialog.current?.showModal()
    }
    window.addEventListener('open-share-dialog', handleOpenShare)
    return () =>
      window.removeEventListener('open-share-dialog', handleOpenShare)
  }, [])

  const handleExplicitSave = useCallback(() => {
    w.saveNow()
    setSavedFlash(true)
    setTimeout(() => setSavedFlash(false), 2000)
  }, [w])

  const handleExportJson = () => {
    downloadProjectJson(w.project)
  }

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const { name: importedName, card } = parseProjectBackup(text)
      w.importBackup(importedName, card)
      exportDialog.current?.close()
    } catch (err) {
      alert(err instanceof Error ? err.message : t('Backup ဖိုင်ဖတ်မရပါ'))
    } finally {
      e.target.value = ''
    }
  }

  const handleExportImage = async () => {
    try {
      setExportingImage(true)
      const coverPageId = w.project.card.pages[0]?.id
      await downloadCardImage(w.project.card, coverPageId, w.project.name)
    } catch (err) {
      alert(err instanceof Error ? err.message : t('ပုံထုတ်ယူမှု မအောင်မြင်ပါ'))
    } finally {
      setExportingImage(false)
    }
  }

  const handlePrint = () => {
    printCard()
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        handleExplicitSave()
        return
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          if (w.canRedo) {
            e.preventDefault()
            w.redo()
          }
        } else {
          if (w.canUndo) {
            e.preventDefault()
            w.undo()
          }
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        if (w.canRedo) {
          e.preventDefault()
          w.redo()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [w, handleExplicitSave])

  return (
    <header className="atelier-bar">
      <Link
        to="/"
        className="atelier-brand"
        aria-label={t('အမှတ်တရ - AhMatTaYa')}
      >
        <img src="/logo.png" alt={t('အမှတ်တရ')} className="atelier-logo-img" />
      </Link>

      <div
        className="name-wrap"
        style={{ position: 'relative', display: 'flex', alignItems: 'center' }}
      >
        <input
          className="atelier-name"
          aria-label={t('ကတ်အမည်')}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => {
            w.rename(name)
            if (!name.trim()) setName(w.project.name)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
        />
        <Pencil size={11} className="name-hint" aria-hidden="true" />
      </div>

      <div
        className="save-control-group"
        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
      >
        <button
          type="button"
          className={`button save-action-btn ${savedFlash ? 'is-saved' : 'ghost'}`}
          onClick={handleExplicitSave}
          aria-label={savedFlash ? t('သိမ်းပြီးပါပြီ') : t('သိမ်းမယ်')}
          title={t('လက်ရှိ ပြင်ဆင်ချက်များကို သိမ်းဆည်းမယ် (Ctrl+S / Cmd+S)')}
          style={{
            padding: '6px 12px',
            fontSize: '12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          {savedFlash ? (
            <>
              <Check size={14} /> <span>{t('သိမ်းပြီးပါပြီ ✓')}</span>
            </>
          ) : (
            <>
              <Save size={14} /> <span>{t('သိမ်းမယ်')}</span>
            </>
          )}
        </button>

        <span className={`save-state ${w.saveStatus}`} role="status">
          {w.saveStatus === 'saved' ? (
            <>
              <Check size={13} /> <span>auto-saved</span>
            </>
          ) : w.saveStatus === 'idle' ? (
            <span>{t('သိမ်းဆည်းထားပါသည်')}</span>
          ) : (
            <span>{t('မသိမ်းရသေးပါ')}</span>
          )}
        </span>
      </div>

      <CloudSyncButton ref={cloudSyncRef} workspace={w} />

      <div className="bar-history">
        <button
          className="icon-button"
          aria-label="Undo"
          title="Undo (Ctrl+Z / Cmd+Z)"
          disabled={!w.canUndo}
          onClick={w.undo}
        >
          <Undo2 size={16} />
        </button>
        <button
          className="icon-button"
          aria-label="Redo"
          title="Redo (Ctrl+Y / Cmd+Shift+Z)"
          disabled={!w.canRedo}
          onClick={w.redo}
        >
          <Redo2 size={16} />
        </button>
      </div>

      <div className="bar-actions">
        <Link
          to="/templates"
          className={`bar-link compact-overflow-action ${location.pathname === '/templates' ? 'active' : ''}`}
          title={t('နမူနာများ')}
        >
          <LayoutTemplate size={16} />
          <span>{t('နမူနာ')}</span>
        </Link>
        <Link
          to="/projects"
          className={`bar-link compact-overflow-action ${location.pathname === '/projects' ? 'active' : ''}`}
          title={t('ကတ်များ')}
        >
          <FolderKanban size={16} />
          <span>{t('ကတ်များ')}</span>
        </Link>
        <button
          type="button"
          className="button ghost bar-link compact-overflow-action"
          onClick={() => exportDialog.current?.showModal()}
          title={t('ဖိုင်သိမ်း/ထုတ်ယူရန် (Export & Backup)')}
          style={{
            padding: '7px 12px',
            fontSize: 12,
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <Download size={14} />
          <span>{t('ထုတ်ယူရန်')}</span>
        </button>
        <Link
          className="button ghost bar-link"
          to="/preview"
          aria-label={t('နမူနာကြည့်မယ်')}
        >
          <Eye size={16} />
          <span>{t('ကြည့်မယ်')}</span>
        </Link>
        <button
          className="button primary"
          style={{ padding: '9px 16px', fontSize: 12 }}
          onClick={() => {
            setShareOpened(true)
            shareDialog.current?.showModal()
          }}
        >
          <Share2 size={15} />
          <span>{t('မျှဝေရန်')}</span>
        </button>
        <details
          className="compact-toolbar-menu"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.currentTarget.open = false
              event.currentTarget.querySelector('summary')?.focus()
            }
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              event.currentTarget.open = false
          }}
        >
          <summary aria-label={t('နောက်ထပ် tools')}>
            <MoreHorizontal size={20} />
          </summary>
          <div
            className="compact-toolbar-menu-items"
            onClick={(event) => {
              if ((event.target as HTMLElement).closest('a, button')) {
                event.currentTarget.closest('details')?.removeAttribute('open')
              }
            }}
          >
            <button type="button" onClick={() => cloudSyncRef.current?.open()}>
              <Cloud size={16} /> {t('Sign In လုပ်ရန်')}
            </button>
            <Link to="/templates">
              <LayoutTemplate size={16} /> {t('နမူနာများ')}
            </Link>
            <Link to="/projects">
              <FolderKanban size={16} /> {t('ကတ်များ')}
            </Link>
            <button
              type="button"
              onClick={() => exportDialog.current?.showModal()}
            >
              <Download size={16} /> {t('Export လုပ်ရန်')}
            </button>
          </div>
        </details>
      </div>

      <dialog
        ref={exportDialog}
        className="share-dialog export-dialog"
        aria-labelledby="export-heading"
      >
        <div className="share-dialog-header">
          <h2 id="export-heading">Export & Backup</h2>
          <button
            className="icon-button"
            aria-label={t('ပိတ်မယ်')}
            onClick={() => exportDialog.current?.close()}
          >
            <X size={16} />
          </button>
        </div>
        <p className="share-dialog-desc">
          {t(
            'ကတ်ကို Copy အနေနဲ့ သိမ်းဆည်းနိုင်သလို၊ ပုံ (PNG) သို့မဟုတ် Print/PDF အဖြစ် အလွယ်တကူ ထုတ်ယူနိုင်ပါသည်။',
          )}
        </p>

        <div className="export-options-grid">
          <div className="export-card-option">
            <div className="export-option-icon">
              <FileJson size={24} />
            </div>
            <div className="export-option-info">
              <h3>JSON Project Backup</h3>
              <p>
                {t(
                  'ကတ်တစ်ခုလုံးရဲ့ စာ၊ ဓာတ်ပုံ၊ အစီအစဉ်အားလုံးကို ဖိုင်အဖြစ် သိမ်းပြီး အခြား browser/device မှာ ပြန်ဖွင့်နိုင်ပါသည်။',
                )}
              </p>
              <div className="export-option-actions">
                <button
                  type="button"
                  className="button primary"
                  onClick={handleExportJson}
                >
                  <Download size={14} /> JSON Backup
                </button>
                <label className="button ghost import-backup-label">
                  <Upload size={14} /> Import Backup
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportJson}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="export-card-option">
            <div className="export-option-icon">
              <FileImage size={24} />
            </div>
            <div className="export-option-info">
              <h3>{t('Cover ဓာတ်ပုံ (PNG) ထုတ်ယူမယ်')}</h3>
              <p>
                {t(
                  'ကတ်၏ မျက်နှာဖုံးစာမျက်နှာကို Social Media (Facebook/Instagram/Viber) ပေါ် တင်နိုင်မည့် အရည်အသွေးမြင့် ဓာတ်ပုံအဖြစ် ထုတ်ယူမည်။',
                )}
              </p>
              <div className="export-option-actions">
                <button
                  type="button"
                  className="button ghost"
                  disabled={exportingImage}
                  onClick={handleExportImage}
                >
                  <FileImage size={14} />
                  {exportingImage
                    ? t('ပုံထုတ်လုပ်နေပါသည်...')
                    : t('PNG ဓာတ်ပုံ ထုတ်ယူမယ်')}
                </button>
              </div>
            </div>
          </div>

          <div className="export-card-option">
            <div className="export-option-icon">
              <Printer size={24} />
            </div>
            <div className="export-option-info">
              <h3>{t('Print & PDF ထုတ်ယူမယ်')}</h3>
              <p>
                {t(
                  'ကတ်စာမျက်နှာများကို စာရွက်ပေါ် print ထုတ်ရန် သို့မဟုတ် PDF အဖြစ် Save ရန် browser print dialogue ကို ဖွင့်ပေးမည်။',
                )}
              </p>
              <div className="export-option-actions">
                <button
                  type="button"
                  className="button ghost"
                  onClick={handlePrint}
                >
                  <Printer size={14} /> Print / Save as PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </dialog>

      <dialog
        ref={shareDialog}
        onClose={() => {
          if (!shareDialog.current?.open) setShareOpened(false)
        }}
        className="share-dialog"
        aria-labelledby="share-heading"
      >
        <div className="share-dialog-header">
          <h2 id="share-heading">{t('မျှဝေရန်')}</h2>
          <button
            className="icon-button"
            aria-label={t('ပိတ်မယ်')}
            onClick={() => shareDialog.current?.close()}
          >
            <X size={16} />
          </button>
        </div>
        <p className="share-dialog-desc">
          {t('ကတ်လက်ခံသူဆီ ပေးပို့ရန် Receiver Link နှင့် QR Code ကို ရယူပါ။')}
        </p>
        {(w.saveStatus === 'error' || w.saveStatus === 'blocked') && (
          <p role="alert" className="music-error">
            {t('Save မလုပ်ရသေးပါ။ Editor မှာပြန်စစ်ပေးပါ။')}
          </p>
        )}
        {shareOpened && (
          <PublishCard
            workspace={w}
            publishBlocked={
              w.saveStatus === 'blocked' || w.saveStatus === 'error'
            }
          />
        )}
      </dialog>
    </header>
  )
}
