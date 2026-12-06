import { t } from '../../../shared/i18n/locale.ts'
import { useState } from 'react'
import type { CardConfig } from '../../../shared/models/card'
import { cakeFlavors, type CakeRecipe } from '../../../shared/models/cake'
import { cakeFromPreset, cakePresets } from '../lib/presets'
import type { CakeEditorSession } from '../lib/useCakeEditor'
import { CakeDecorationFields } from './CakeDecorationFields'
import { CakeDetailFields } from './CakeDetailFields'
import { CakeIllustration } from './CakeIllustration'
import { WebARModal } from './WebARModal'

export function CakeFields({
  card,
  onChange,
  editor,
}: {
  card: CardConfig
  onChange: (card: CardConfig) => void
  editor: CakeEditorSession
}) {
  const [arModalOpen, setArModalOpen] = useState(false)
  const update = (change: Partial<CakeRecipe>) =>
    onChange({ ...card, cake: { ...card.cake, ...change } })
  return (
    <div className="cake-fields">
      <label className="shadow-toggle">
        <input
          type="checkbox"
          checked={card.cake.enabled}
          onChange={(e) => update({ enabled: e.target.checked })}
        />{' '}
        {t('ဒီအမှတ်တရမှာ Cake ထည့်မယ်')}
      </label>
      {!card.cake.enabled && (
        <p className="field-hint">
          {t(
            'Cake မလိုရင် ဒီအဆင့်ကို ကျော်နိုင်ပါတယ်။ ပြင်ထားတဲ့ settings တွေ ဆက်သိမ်းထားပေးပါတယ်။',
          )}
        </p>
      )}
      {card.cake.enabled && (
        <>
          <fieldset className="cake-preset-picker">
            <legend>{t('အသင့်သုံး design ရွေးမယ်')}</legend>
            <div className="cake-preset-grid">
              {cakePresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() =>
                    onChange({
                      ...card,
                      cake: {
                        ...cakeFromPreset(preset.id),
                        placement: card.cake.placement,
                      },
                    })
                  }
                >
                  <CakeIllustration recipe={preset.recipe} />
                  <strong>{preset.name}</strong>
                  <span>{preset.description}</span>
                </button>
              ))}
            </div>
            <button
              className="button secondary cake-scratch"
              onClick={() =>
                onChange({
                  ...card,
                  cake: {
                    ...cakeFromPreset('blank'),
                    placement: card.cake.placement,
                  },
                })
              }
            >
              {t('အကြမ်းထည်ကနေ စမယ်')}
            </button>
          </fieldset>
          <div className="fields">
            <label>
              {t('ကိတ်မုန့် ပေါ်စေချင်သည့် နေရာ')}
              <select
                value={card.cake.placement || 'end'}
                onChange={(e) => update({ placement: e.target.value })}
              >
                <option value="end">
                  {t('ကတ်ရဲ့ နောက်ဆုံးတွင် (မူရင်းပုံစံ · Climax)')}
                </option>
                <option value="cover">{t('မျက်နှာဖုံး အပြီးတွင်')}</option>
                {card.pages.map((p, idx) => (
                  <option key={p.id} value={p.id}>
                    {t('စာမျက်နှာ')}
                    {idx + 1} {p.title ? `(${p.title})` : ''} {t('အပြီးတွင်')}
                  </option>
                ))}
              </select>
              <small className="field-hint">
                {!card.cake.placement || card.cake.placement === 'end'
                  ? t(
                      'စာမျက်နှာများ အားလုံး ဖတ်ပြီးမှ အဆုံးသတ်တွင် Surprise အဖြစ် ပေါ်ပါမည်။',
                    )
                  : card.cake.placement === 'cover'
                    ? t(
                        'မျက်နှာဖုံးဖွင့်ပြီးသည်နှင့် ချက်ချင်း ကိတ်မုန့် ပေါ်ပါမည်။',
                      )
                    : t(
                        'ရွေးချယ်ထားသော စာမျက်နှာ အပြီးတွင် ကိတ်မုန့် ပေါ်ပါမည်။',
                      )}
              </small>
            </label>

            <label>
              {t('Cake သား')}
              <select
                value={card.cake.flavor}
                onChange={(e) =>
                  update({ flavor: e.target.value as CakeRecipe['flavor'] })
                }
              >
                {cakeFlavors.map((flavor) => (
                  <option key={flavor} value={flavor}>
                    {flavor === 'vanilla'
                      ? t('Vanilla · ဗနီလာ')
                      : flavor === 'chocolate'
                        ? t('Chocolate · ချောကလက်')
                        : t('Strawberry · စတော်ဘယ်ရီ')}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('အလွှာအရေအတွက်')}
              <select
                value={card.cake.tiers}
                onChange={(e) =>
                  update({
                    tiers: Number(e.target.value) as CakeRecipe['tiers'],
                  })
                }
              >
                <option value={1}>{t('၁ ထပ်')}</option>
                <option value={2}>{t('၂ ထပ်')}</option>
                <option value={3}>{t('၃ ထပ်')}</option>
              </select>
            </label>
            <div className="color-controls">
              <label className="color-control">
                <span>{t('Cream အရောင်')}</span>
                <input
                  type="color"
                  value={card.cake.creamColor}
                  onChange={(e) => update({ creamColor: e.target.value })}
                />
                <span className="hex-value">{card.cake.creamColor}</span>
              </label>
              <label className="color-control">
                <span>{t('အလှဆင် အရောင်')}</span>
                <input
                  type="color"
                  value={card.cake.accentColor}
                  onChange={(e) => update({ accentColor: e.target.value })}
                />
                <span className="hex-value">{card.cake.accentColor}</span>
              </label>
            </div>
            <label>
              {t('အခြေခံအလှဆင်')}
              <select
                value={card.cake.decoration}
                onChange={(e) =>
                  update({
                    decoration: e.target.value as CakeRecipe['decoration'],
                  })
                }
              >
                <option value="plain">{t('အလွတ်')}</option>
                <option value="pearls">{t('Cream ပုလဲလေးတွေ')}</option>
                <option value="floral">{t('နှင်းဆီခရင်မ်တန်း')}</option>
                <option value="chocolate">{t('ချောကလက်အစက်ချ')}</option>
                <option value="ribbon">{t('ဖဲကြိုးပတ်')}</option>
                {card.cake.decoration === 'berries' && (
                  <option value="berries">
                    {t('Berry အလှဆင် (သိမ်းထားသည့်ပုံစံ)')}
                  </option>
                )}
              </select>
            </label>
          </div>
          <CakeDetailFields recipe={card.cake} change={update} />
          <CakeDecorationFields recipe={card.cake} editor={editor} />
          <div className="cake-ar-section" style={{ marginTop: '12px' }}>
            <button
              type="button"
              className="button secondary cake-ar-test-btn"
              onClick={() => setArModalOpen(true)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              {t('(WebAR) စမ်းကြည့်မယ်')}
            </button>
          </div>
        </>
      )}
      {arModalOpen && (
        <WebARModal
          recipe={card.cake}
          cakeTitle={card.receiverName || 'Cake'}
          onClose={() => setArModalOpen(false)}
        />
      )}
    </div>
  )
}
