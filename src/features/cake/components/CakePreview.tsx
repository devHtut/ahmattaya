import { t } from '../../../shared/i18n/locale.ts'
import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useState,
  type ReactNode,
} from 'react'
import type { CakeRecipe } from '../../../shared/models/cake'
import type { CakeEditorSession } from '../lib/useCakeEditor'
import { CakeIllustration } from './CakeIllustration'

const CakeScene = lazy(() => import('./CakeScene'))
class SceneBoundary extends Component<
  { onFailure: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFailure()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export function CakePreview({
  recipe,
  editor,
  extinguishedCandleIds = [],
  onToggleCandle,
}: {
  recipe: CakeRecipe
  editor?: CakeEditorSession
  extinguishedCandleIds?: string[]
  onToggleCandle?: (id: string) => void
}) {
  const [failed, setFailed] = useState(false)
  const onFailure = useCallback(() => setFailed(true), [])
  if (!recipe.enabled)
    return (
      <div className="cake-preview cake-disabled">
        <CakeIllustration
          recipe={recipe}
          extinguishedCandleIds={extinguishedCandleIds}
        />
        <h2>{t('Cake လေး ထည့်မလား?')}</h2>
        <p>
          {t(
            'ညာဘက်မှာ Cake ထည့်မယ်ကို ရွေးပြီး ကိုယ်ပိုင် design လေး ဖန်တီးနိုင်ပါတယ်။',
          )}
        </p>
      </div>
    )
  return (
    <div className="cake-preview">
      <div className="cake-preview-heading">
        <span className="eyebrow">CAKE STUDIO</span>
        <span>
          {recipe.tiers} {t('ထပ် ·')} {recipe.flavor}
        </span>
      </div>
      {failed ? (
        <>
          <CakeIllustration
            recipe={recipe}
            extinguishedCandleIds={extinguishedCandleIds}
          />
          <p className="cake-fallback-note" role="status">
            {t(
              'ဒီ browser မှာ 3D မပြနိုင်လို့ အရောင်နဲ့ အလွှာတူ 2D နမူနာ ပြထားပါတယ်။ Cake ကို ဆက်ပြင်နိုင်ပါတယ်။',
            )}
          </p>
        </>
      ) : (
        <SceneBoundary onFailure={onFailure}>
          <Suspense
            fallback={
              <>
                <CakeIllustration
                  recipe={recipe}
                  extinguishedCandleIds={extinguishedCandleIds}
                />
                <p role="status">{t('3D cake ပြင်ဆင်နေပါတယ်…')}</p>
              </>
            }
          >
            <CakeScene
              recipe={recipe}
              onFailure={onFailure}
              editor={editor}
              extinguishedCandleIds={extinguishedCandleIds}
              onToggleCandle={onToggleCandle}
            />
          </Suspense>
        </SceneBoundary>
      )}
      {!failed && (
        <p className="field-hint">
          {editor?.tools.mode === 'cream'
            ? t(
                'အပေါ်ဆုံး cake မျက်နှာပြင်ပေါ်မှာ Cream ဆွဲပါ။ လက်လွှတ်မှ သိမ်းပေးပါတယ်။',
              )
            : editor?.tools.mode === 'candles'
              ? t(
                  'မျက်နှာပြင်ကို နှိပ်ပြီး Candle စိုက်ပါ။ Candle ကို ဆွဲရွှေ့နိုင်ပါတယ်။',
                )
              : t('Cake ပေါ်မှာ ဆွဲပြီး လှည့်ကြည့်ပါ။')}
        </p>
      )}
    </div>
  )
}
