import { t } from '../../../shared/i18n/locale.ts'
import { Clock } from 'lucide-react'
import type { AnniversaryEvent } from '../../../shared/models/event'
import type { CardAppearance } from '../../../shared/models/card'
import { formatEnglishDate } from '../../../shared/lib/anniversary-calc'
import { resolveFontFamily } from '../../../shared/fonts/fonts-catalog'

function getOrdinalSuffix(n: number): string {
  const mod100 = n % 100
  if (mod100 >= 11 && mod100 <= 13) {
    return `${n}th`
  }
  switch (n % 10) {
    case 1:
      return `${n}st`
    case 2:
      return `${n}nd`
    case 3:
      return `${n}rd`
    default:
      return `${n}th`
  }
}

function getMilestoneTitle(
  anniversary: AnniversaryEvent,
  isBirthday?: boolean,
): string {
  const years = anniversary.yearsValue ?? anniversary.yearsCount ?? 0
  const months = anniversary.monthsValue ?? 0
  const days = anniversary.daysValue ?? 0
  const mode = anniversary.displayMode || 'years-months'

  if (isBirthday) {
    if (years > 0) {
      return `🎈 Happy ${getOrdinalSuffix(years)} Birthday 🎉`
    }
    return '🎈 Happy Birthday 🎉'
  }

  // Anniversary
  if (mode === 'days' && days > 0) {
    return `🥰 Happy ${days} Days Together 💗`
  }
  if (years > 0) {
    return `🥰 Happy ${getOrdinalSuffix(years)} Anniversary 💗`
  }
  if (months > 0) {
    return `🥰 Happy ${months} Months Anniversary 💗`
  }
  return '🥰 Happy Anniversary 💗'
}

export function AnniversaryTimeline({
  anniversary,
  colors,
  isBirthday,
  appearance,
}: {
  anniversary?: AnniversaryEvent
  coupleNames?: string
  colors?: CardAppearance['colors']
  isBirthday?: boolean
  appearance?: CardAppearance
}) {
  if (!anniversary) return null
  if (isBirthday && anniversary.enabled === false) return null

  const hasTimeline = anniversary.timeline && anniversary.timeline.length > 0
  const milestoneTitle = getMilestoneTitle(anniversary, isBirthday)
  const hasDateOrYears = Boolean(
    anniversary.date ||
    (anniversary.yearsValue ?? anniversary.yearsCount ?? 0) > 0 ||
    anniversary.durationText?.trim(),
  )

  if (!hasTimeline && !hasDateOrYears) return null

  const effectiveColors = anniversary.colors ?? colors
  const containerStyle = effectiveColors
    ? ({
        '--accent': effectiveColors.accent,
        '--card': effectiveColors.surface,
        '--ink': effectiveColors.text,
        '--background': effectiveColors.background,
      } as React.CSSProperties)
    : undefined

  const effectiveHeading = {
    ...appearance?.heading,
    ...(anniversary.heading ?? {}),
  }
  const effectiveBody = {
    ...appearance?.body,
    ...(anniversary.body ?? {}),
  }

  const resolveFont = (fontId?: string) =>
    fontId
      ? resolveFontFamily(fontId) ||
        `'${fontId}', 'Noto Sans Myanmar', sans-serif`
      : undefined

  const headingStyle: React.CSSProperties = {
    fontFamily: resolveFont(effectiveHeading.font),
    fontSize: effectiveHeading.size ? `${effectiveHeading.size}px` : undefined,
    fontWeight:
      effectiveHeading.bold !== undefined
        ? effectiveHeading.bold
          ? 700
          : 400
        : undefined,
    fontStyle:
      effectiveHeading.italic !== undefined
        ? effectiveHeading.italic
          ? 'italic'
          : 'normal'
        : undefined,
    textAlign: effectiveHeading.align,
  }

  const bodyStyle: React.CSSProperties = {
    fontFamily: resolveFont(effectiveBody.font),
    fontSize: effectiveBody.size ? `${effectiveBody.size}px` : undefined,
    fontWeight:
      effectiveBody.bold !== undefined
        ? effectiveBody.bold
          ? 700
          : 400
        : undefined,
    fontStyle:
      effectiveBody.italic !== undefined
        ? effectiveBody.italic
          ? 'italic'
          : 'normal'
        : undefined,
    textAlign: effectiveBody.align,
  }

  return (
    <div className="anniversary-timeline-container" style={containerStyle}>
      <div className="anniversary-header">
        <span className="anniversary-badge">
          {isBirthday
            ? t(' မွေးနေ့မှာ ပျော်ရွှင်ပါစေ')
            : t(' အတူရှိနေပေးလို့ ကျေးဇူးတင်ပါတယ်')}
        </span>

        {milestoneTitle ? (
          <div className="anniversary-milestone-highlight">
            <span className="milestone-english-title">{milestoneTitle}</span>
          </div>
        ) : null}

        {anniversary.date && !isBirthday && (
          <p className="anniversary-date-line">
            <Clock size={14} /> Date —{' '}
            <strong>
              {formatEnglishDate(anniversary.rawDate || anniversary.date)}
            </strong>
          </p>
        )}
      </div>

      {hasTimeline && (
        <div
          className="anniversary-timeline-tree is-zigzag"
          role="feed"
          aria-label={t('အမှတ်တရ မှတ်တိုင်များ')}
        >
          <div className="timeline-vertical-stem" aria-hidden="true" />
          {anniversary.timeline.map((item, index) => {
            const isLeft = index % 2 === 0
            return (
              <article
                key={item.id}
                className={`timeline-card-node ${isLeft ? 'is-left' : 'is-right'} reveal-step-${Math.min(index + 1, 5)}`}
              >
                <div className="timeline-node-pin" aria-hidden="true">
                  <span className="pin-dot" />
                </div>

                <div className="timeline-node-content">
                  <span className="timeline-year-tag">{item.year}</span>
                  <h4 className="timeline-node-title" style={headingStyle}>
                    {item.title}
                  </h4>
                  {item.photo && (
                    <div className="timeline-photo-wrap">
                      <img
                        src={item.photo}
                        alt={item.title}
                        className="timeline-milestone-photo"
                      />
                    </div>
                  )}
                  {item.description && (
                    <p className="timeline-node-desc" style={bodyStyle}>
                      {item.description}
                    </p>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
