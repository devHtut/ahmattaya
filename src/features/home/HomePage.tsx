import { getLocale, t } from '../../shared/i18n/locale.ts'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { occasions, createCard } from '../../shared/templates/templates'
import { CardPreview } from '../../shared/ui/CardPreview'

export function HomePage() {
  const demoCard = {
    ...createCard('birthday'),
    receiverName: t('ချစ်ရသူ'),
    message: t(
      'ပျော်ရွှင်မှုတွေနဲ့ ပြည့်နေတဲ့ မွေးနေ့လေး ဖြစ်ပါစေ။ လိုရာဆန္ဒတွေလည်း ပြည့်ဝပါစေနော်။',
    ),
    senderName: t('မောင်မောင်'),
  }

  return (
    <main id="main-content" className="foyer">
      <section className="foyer-lead page-width">
        <div className="foyer-copy">
          <span className="pill">Build Cards With Love</span>
          <h1>
            {getLocale() === 'en' ? (
              <>
                Turn words from your heart into
                <br />
                <em>memories.</em>
              </>
            ) : (
              <>
                {t('ရင်ထဲက စကားလေးတွေကို')}
                <br />
                <em>{t('အမှတ်တရ')}</em> {t('ဖြစ်အောင် လုပ်ပါ။')}
              </>
            )}
          </h1>
          <p>
            {t(
              'ချစ်ရသူတွေအတွက် မွေးနေ့ဆုတောင်း၊ မင်္ဂလာဖိတ်စာနဲ့ အထူးအခိုက်အတန့်လေးတွေကို ကိုယ်တိုင်ဖန်တီးလိုက်ပါ။',
            )}
          </p>
          <div className="foyer-actions">
            <Link className="button primary" to="/create">
              {t('ကတ်စဖန်တီးမယ်')}
              <ArrowRight size={16} />
            </Link>
            <Link className="button secondary" to="/templates">
              {t('နမူနာများ ကြည့်မယ်')}
            </Link>
          </div>
        </div>

        <div className="foyer-table" aria-hidden="true">
          <span className="table-prop prop-tape" />
          <span className="table-prop prop-tape two" />
          <span className="table-prop prop-note">
            {t('ချစ်ရသူအတွက်၊ စိတ်တိုင်းကျ ✨')}
          </span>
          <span className="table-prop prop-seal">A</span>
          <CardPreview card={demoCard} />
        </div>
      </section>

      <section className="page-width">
        <div className="craft-strip">
          <div className="craft-item">
            <span className="craft-num">{t('၁')}</span>
            <h3>{t('နမူနာ ရွေးပါ')}</h3>
            <p>
              {t(
                'အသင့်ရှိပြီးသားပုံစံတစ်ခုကနေစတင်ပါ၊ ဒါမှမဟုတ် Blank Cardနဲ့ စပါ။',
              )}
            </p>
          </div>
          <div className="craft-item">
            <span className="craft-num">{t('၂')}</span>
            <h3>{t('ရင်ထဲက ခံစားချက်လေးတွေ ထည့်ပါ')}</h3>
            <p>
              {t(
                'အမည်၊ ခေါင်းစဉ်၊ စကားလေးတွေ၊ ပုံတွေ၊ သီချင်းနဲ့ ကိတ်မုန့် ထည့်ပါ။',
              )}
            </p>
          </div>
          <div className="craft-item">
            <span className="craft-num">{t('၃')}</span>
            <h3>{t('ချစ်ရသူဆီ ပို့ပါ')}</h3>
            <p>
              {t('ဖိတ်စာကို ဖွင့်ကြည့်ပြီး၊ မျှဝေဖို့ link လေးကို Copy ပါ။')}
            </p>
          </div>
        </div>
      </section>

      <section className="occasion-section page-width">
        <span className="eyebrow">Which Occasion?</span>
        <h2>{t('ဖန်တီးချင်တဲ့ အထိမ်းအမှတ် ရွေးပါ')}</h2>
        <div className="occasion-grid">
          {occasions.map((item) => (
            <Link
              key={item.id}
              to={`/templates?occasion=${item.id}`}
              className="occasion-card"
            >
              <span className="occasion-icon">{item.icon}</span>
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <span className="card-link">
                {t('စဖန်တီးမယ်')}
                <ArrowUpRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="page-width">
        <span>{t('အမှတ်တရ ဖြစ်စေမယ့် အရာလေးတွေ၊ ချစ်ခြင်းနဲ့ ဖန်တီးပါ။')}</span>
        <span>AhMatTaYa · Atelier</span>
      </footer>
    </main>
  )
}
