import { useState } from 'react'
import { t } from '../../../shared/i18n/locale.ts'
import {
  borderStyles,
  frostingStyles,
  MAX_CAKE_TOPPINGS,
  MAX_CAKE_TOPPER_TEXT,
  toppingStyles,
  type CakeRecipe,
  type CakeTierDetail,
  type CakeTopper,
  type CakeTopping,
} from '../../../shared/models/cake.ts'
import { getTierDecoration } from '../lib/decoration-layout'
import { constrainPoint } from '../lib/surface'

const borderLabels = () => ({
  rosette: t('နှင်းဆီခရင်မ်'),
  shell: t('ခရုခွံခရင်မ်'),
  pearl: t('ပုလဲတန်း'),
})
const toppingLabels = () => ({
  strawberry: t('စတော်ဘယ်ရီသီး'),
  chocolate: t('ချောကလက်ချပ်'),
  flower: t('သကြားပန်း'),
  bow: t('ဖဲပြား'),
})
const frostingLabels = () => ({
  drip: t('ချောကလက်အစက်ချ'),
  ombre: t('အရောင်ပြေ'),
  ribbed: t('ခရင်မ်အကြောင်း'),
  ribbon: t('ဖဲကြိုးပတ်'),
})
const toppingColors = {
  strawberry: '#db4558',
  chocolate: '#593328',
  flower: '#e890b1',
  bow: '#c4799b',
}

function ColorField({
  label,
  color,
  change,
}: {
  label: string
  color: string
  change: (value: string) => void
}) {
  return (
    <label className="color-control cake-detail-color">
      <span>{label}</span>
      <input
        type="color"
        value={color}
        onChange={(event) => change(event.target.value)}
      />
      <span className="hex-value">{color}</span>
    </label>
  )
}

function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  change,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  suffix?: string
  change: (value: number) => void
}) {
  return (
    <label className="cake-detail-range">
      <span>
        {label}{' '}
        <output>
          {value}
          {suffix}
        </output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => change(Number(event.target.value))}
      />
    </label>
  )
}

type Tier = CakeRecipe['tiers']
type DetailPanel = 'border' | 'topping' | 'topper' | 'frosting'

export function CakeDetailFields({
  recipe,
  change,
}: {
  recipe: CakeRecipe
  change: (update: Partial<CakeRecipe>) => void
}) {
  const [panel, setPanel] = useState<DetailPanel>('border')
  const [selectedTier, setSelectedTier] = useState<Tier>(recipe.tiers)
  const [selectedToppingId, setSelectedToppingId] = useState('')
  const [newStyle, setNewStyle] = useState<CakeTopping['style']>('flower')
  const tier = Math.min(selectedTier, recipe.tiers) as Tier
  const tiers = ([1, 2, 3] as const).slice(0, recipe.tiers)
  const details = recipe.tierDetails ?? []
  const current = details.find((item) => item.tier === tier)
  const { border, frosting } = getTierDecoration(recipe, tier)
  const toppings = recipe.toppings ?? []
  const tierToppings = toppings.filter((item) => item.tier === tier)
  const selected =
    tierToppings.find((item) => item.id === selectedToppingId) ??
    tierToppings[0]
  const topper = recipe.topper ?? {
    text: '',
    color: '#542b3a',
    plaque: '#fff3de',
    size: 1,
    position: { x: 0, z: -0.22 },
  }
  const labels = toppingLabels()

  function updateTier(update: Partial<Omit<CakeTierDetail, 'tier'>>) {
    const next = { ...current, ...update, tier }
    change({
      tierDetails: [
        ...details.filter((item) => item.tier !== tier),
        ...(next.border !== undefined || next.frosting !== undefined
          ? [next]
          : []),
      ],
    })
  }

  function updateTopping(update: Partial<CakeTopping>) {
    if (!selected) return
    change({
      toppings: toppings.map((item) =>
        item.id === selected.id ? { ...item, ...update } : item,
      ),
    })
  }

  function addTopping(original?: CakeTopping) {
    if (toppings.length >= MAX_CAKE_TOPPINGS) return
    const id = crypto.randomUUID()
    const topping: CakeTopping = original
      ? {
          ...original,
          id,
          angle: (original.angle + 24) % 360,
          distance: Math.max(0.32, original.distance),
        }
      : {
          id,
          tier,
          style: newStyle,
          color: toppingColors[newStyle],
          angle: (25 + tierToppings.length * 40) % 360,
          distance: 0.68,
          rotation: 0,
          size: 1,
        }
    change({ toppings: [...toppings, topping] })
    setSelectedToppingId(id)
  }

  const updateTopper = (update: Partial<CakeTopper>) =>
    change({ topper: { ...topper, ...update } })

  const panels: { id: DetailPanel; label: string }[] = [
    { id: 'border', label: t('အနားပတ်') },
    { id: 'topping', label: t('အပေါ်တင်အလှဆင်') },
    { id: 'topper', label: t('စာတန်း') },
    { id: 'frosting', label: t('ဘေးခရင်မ်') },
  ]

  return (
    <section className="cake-decoration-fields cake-detail-fields">
      <h3>{t('အသေးစိတ် အလှဆင်')}</h3>
      <div
        className="cake-mode-buttons cake-detail-tools"
        role="group"
        aria-label={t('အသေးစိတ် အလှဆင်')}
      >
        {panels.map(({ id, label }) => (
          <button
            type="button"
            key={id}
            aria-pressed={panel === id}
            onClick={() => setPanel(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {panel !== 'topper' && (
        <label className="cake-detail-stack">
          {t('အလှဆင်မည့် အလွှာ')}
          <select
            value={tier}
            onChange={(e) => setSelectedTier(Number(e.target.value) as Tier)}
          >
            {tiers.map((value) => (
              <option key={value} value={value}>
                {value === 1
                  ? t('အောက်ဆုံးအလွှာ')
                  : t('အောက်မှ အလွှာ {0}', [value])}
              </option>
            ))}
          </select>
        </label>
      )}
      {panel === 'border' && (
        <div className="cake-detail-stack">
          <label>
            {t('အနားပတ်ပုံစံ')}
            <select
              value={
                current?.border === undefined
                  ? 'preset'
                  : (current.border?.style ?? 'none')
              }
              onChange={(event) => {
                const style = event.target.value
                updateTier({
                  border:
                    style === 'preset'
                      ? undefined
                      : style === 'none'
                        ? null
                        : {
                            color: border?.color ?? recipe.accentColor,
                            size: border?.size ?? 1,
                            spacing: border?.spacing ?? 1,
                            style: style as (typeof borderStyles)[number],
                          },
                })
              }}
            >
              <option value="preset">{t('အခြေခံပုံစံအတိုင်း')}</option>
              <option value="none">{t('အလွတ်')}</option>
              {borderStyles.map((style) => (
                <option key={style} value={style}>
                  {borderLabels()[style]}
                </option>
              ))}
            </select>
          </label>
          {border && (
            <>
              <ColorField
                label={t('အနားပတ်အရောင်')}
                color={border.color}
                change={(color) => updateTier({ border: { ...border, color } })}
              />
              <RangeField
                label={t('အလှဆင်အရွယ်')}
                value={Math.round(border.size * 100)}
                min={60}
                max={140}
                step={5}
                suffix="%"
                change={(size) =>
                  updateTier({ border: { ...border, size: size / 100 } })
                }
              />
              <RangeField
                label={t('အကွာအဝေး')}
                value={Math.round(border.spacing * 100)}
                min={80}
                max={180}
                step={5}
                suffix="%"
                change={(spacing) =>
                  updateTier({ border: { ...border, spacing: spacing / 100 } })
                }
              />
            </>
          )}
        </div>
      )}
      {panel === 'topping' && (
        <div className="cake-detail-stack">
          <label>
            {t('ထည့်မည့် အလှဆင်ပုံ')}
            <select
              value={newStyle}
              onChange={(event) =>
                setNewStyle(event.target.value as CakeTopping['style'])
              }
            >
              {toppingStyles.map((style) => (
                <option key={style} value={style}>
                  {labels[style]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="button secondary"
            disabled={toppings.length >= MAX_CAKE_TOPPINGS}
            onClick={() => addTopping()}
          >
            {t('အလှဆင်တစ်ခု ထည့်မယ်')}
          </button>
          {toppings.length >= MAX_CAKE_TOPPINGS && (
            <p className="field-hint" role="status">
              {t('အပေါ်တင်အလှဆင် {0} ခုအထိ ထည့်နိုင်ပါတယ်။', [
                MAX_CAKE_TOPPINGS,
              ])}
            </p>
          )}
          {selected && (
            <>
              <label>
                {t('ပြင်မည့် အလှဆင်')}
                <select
                  value={selected.id}
                  onChange={(event) => setSelectedToppingId(event.target.value)}
                >
                  {tierToppings.map((item, i) => (
                    <option key={item.id} value={item.id}>
                      {i + 1}. {labels[item.style]}
                    </option>
                  ))}
                </select>
              </label>
              <ColorField
                label={t('အလှဆင် အရောင်')}
                color={selected.color}
                change={(color) => updateTopping({ color })}
              />
              <RangeField
                label={t('အလွှာပတ်လည် နေရာ')}
                value={selected.angle}
                min={0}
                max={360}
                suffix="°"
                change={(angle) => updateTopping({ angle })}
              />
              <RangeField
                label={t('အနားဘက်သို့ ရွှေ့မယ်')}
                value={Math.round(selected.distance * 100)}
                min={0}
                max={100}
                suffix="%"
                change={(distance) =>
                  updateTopping({ distance: distance / 100 })
                }
              />
              <RangeField
                label={t('အလှဆင်ကို လှည့်မယ်')}
                value={selected.rotation}
                min={0}
                max={360}
                suffix="°"
                change={(rotation) => updateTopping({ rotation })}
              />
              <RangeField
                label={t('အလှဆင်အရွယ်')}
                value={Math.round(selected.size * 100)}
                min={60}
                max={140}
                step={5}
                suffix="%"
                change={(size) => updateTopping({ size: size / 100 })}
              />
              {recipe.tiers > 1 && (
                <label>
                  {t('အခြားအလွှာသို့ ရွှေ့မယ်')}
                  <select
                    value={tier}
                    onChange={(event) => {
                      const nextTier = Number(event.target.value) as Tier
                      updateTopping({ tier: nextTier })
                      setSelectedTier(nextTier)
                      setSelectedToppingId(selected.id)
                    }}
                  >
                    {tiers.map((value) => (
                      <option key={value} value={value}>
                        {t('အောက်မှ အလွှာ {0}', [value])}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <div className="cake-detail-actions">
                <button
                  type="button"
                  className="button secondary"
                  disabled={toppings.length >= MAX_CAKE_TOPPINGS}
                  onClick={() => addTopping(selected)}
                >
                  {t('အလှဆင် ပုံပွားမယ်')}
                </button>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() =>
                    change({
                      toppings: toppings.filter(
                        (item) => item.id !== selected.id,
                      ),
                    })
                  }
                >
                  {t('အလှဆင် ဖယ်မယ်')}
                </button>
              </div>
            </>
          )}
        </div>
      )}
      {panel === 'topper' && (
        <div className="cake-detail-stack">
          <label>
            {t('ကိတ်ပေါ်တင်မည့် စာသား')}
            <textarea
              rows={2}
              maxLength={MAX_CAKE_TOPPER_TEXT}
              value={topper.text}
              onChange={(event) => updateTopper({ text: event.target.value })}
            />
          </label>
          {topper.text.trim() && (
            <>
              <ColorField
                label={t('စာသားအရောင်')}
                color={topper.color}
                change={(color) => updateTopper({ color })}
              />
              <ColorField
                label={t('စာတန်းပြားအရောင်')}
                color={topper.plaque}
                change={(plaque) => updateTopper({ plaque })}
              />
              <RangeField
                label={t('စာတန်းအရွယ်')}
                value={Math.round(topper.size * 100)}
                min={60}
                max={140}
                step={5}
                suffix="%"
                change={(size) => updateTopper({ size: size / 100 })}
              />
              <RangeField
                label={t('ဘယ် / ညာ နေရာ')}
                value={Math.round(topper.position.x * 100)}
                min={-84}
                max={84}
                change={(x) =>
                  updateTopper({
                    position: constrainPoint({
                      ...topper.position,
                      x: x / 100,
                    }),
                  })
                }
              />
              <RangeField
                label={t('နောက် / ရှေ့ နေရာ')}
                value={Math.round(topper.position.z * 100)}
                min={-84}
                max={84}
                change={(z) =>
                  updateTopper({
                    position: constrainPoint({
                      ...topper.position,
                      z: z / 100,
                    }),
                  })
                }
              />
            </>
          )}
        </div>
      )}
      {panel === 'frosting' && (
        <div className="cake-detail-stack">
          <label>
            {t('ဘေးခရင်မ်ပုံစံ')}
            <select
              value={
                current?.frosting === undefined
                  ? 'preset'
                  : (current.frosting?.style ?? 'none')
              }
              onChange={(event) => {
                const style = event.target.value
                updateTier({
                  frosting:
                    style === 'preset'
                      ? undefined
                      : style === 'none'
                        ? null
                        : {
                            style: style as (typeof frostingStyles)[number],
                            color:
                              frosting?.color ??
                              (style === 'drip'
                                ? '#63382c'
                                : recipe.accentColor),
                          },
                })
              }}
            >
              <option value="preset">{t('အခြေခံပုံစံအတိုင်း')}</option>
              <option value="none">{t('အလွတ်')}</option>
              {frostingStyles.map((style) => (
                <option key={style} value={style}>
                  {frostingLabels()[style]}
                </option>
              ))}
            </select>
          </label>
          {frosting && (
            <ColorField
              label={t('ဘေးခရင်မ်အရောင်')}
              color={frosting.color}
              change={(color) =>
                updateTier({ frosting: { ...frosting, color } })
              }
            />
          )}
        </div>
      )}
    </section>
  )
}
