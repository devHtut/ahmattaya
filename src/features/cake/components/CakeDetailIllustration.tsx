import type {
  CakeRecipe,
  CakeTierDetail,
  CakeTopping,
} from '../../../shared/models/cake.ts'
import {
  getBorderCount,
  getToppingPosition,
  topperLines,
} from '../lib/decoration-layout'
import { tierRadii } from '../lib/surface'

export function CakeBorderIllustration({
  border,
  width,
  y,
  radius,
}: {
  border: NonNullable<CakeTierDetail['border']>
  width: number
  y: number
  radius: number
}) {
  const count = Math.ceil(
    getBorderCount(radius, border.size, border.spacing) / 2,
  )
  return (
    <g fill={border.color}>
      {Array.from({ length: count + 1 }, (_, index) => {
        const angle = (index * Math.PI) / count
        const cx = 180 - Math.cos(angle) * (width / 2 - 2)
        const cy = y + 2 + Math.sin(angle) * 16
        const size = border.size
        if (border.style === 'shell')
          return (
            <ellipse
              key={index}
              cx={cx}
              cy={cy}
              rx={4.1 * size}
              ry={2.2 * size}
              transform={`rotate(${(angle - Math.PI / 2) * 22} ${cx} ${cy})`}
            />
          )
        if (border.style === 'rosette')
          return (
            <g key={index} transform={`translate(${cx} ${cy}) scale(${size})`}>
              {[0, 60, 120].map((turn) => (
                <ellipse
                  key={turn}
                  rx="4.3"
                  ry="2.25"
                  transform={`rotate(${turn})`}
                />
              ))}
              <circle r="1.5" fill="#fff" opacity="0.36" />
            </g>
          )
        return <circle key={index} cx={cx} cy={cy} r={3 * size} />
      })}
    </g>
  )
}

export function CakeFrostingIllustration({
  frosting,
  width,
  y,
  id,
  cream,
}: {
  frosting: NonNullable<CakeTierDetail['frosting']>
  width: number
  y: number
  id: string
  cream: string
}) {
  const left = 180 - width / 2
  if (frosting.style === 'drip')
    return (
      <g fill={frosting.color}>
        {Array.from({ length: 7 }, (_, i) => (
          <rect
            key={i}
            x={left + ((width - 9) * i) / 6}
            y={y + 3}
            width="9"
            height={12 + ((i * 7) % 16)}
            rx="4.5"
          />
        ))}
        <ellipse cx="180" cy={y + 2} rx={width / 2} ry="17" />
      </g>
    )
  if (frosting.style === 'ombre')
    return (
      <>
        <defs>
          <linearGradient id={id} x2="0" y2="100%">
            <stop stopColor={cream} />
            <stop offset="100%" stopColor={frosting.color} />
          </linearGradient>
        </defs>
        <rect
          x={left}
          y={y}
          width={width}
          height="51"
          rx="7"
          fill={`url(#${id})`}
        />
        <ellipse cx="180" cy={y + 2} rx={width / 2} ry="17" fill={cream} />
      </>
    )
  if (frosting.style === 'ribbed')
    return (
      <g fill={frosting.color}>
        <rect x={left} y={y} width={width} height="51" rx="7" />
        {Array.from({ length: Math.floor(width / 8) }, (_, i) => (
          <path
            key={i}
            d={`M${left + 6 + i * 8} ${y + 8} v36`}
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.28"
          />
        ))}
        <ellipse cx="180" cy={y + 2} rx={width / 2} ry="17" fill={cream} />
      </g>
    )
  return (
    <rect
      x={left}
      y={y + 34}
      width={width}
      height="10"
      rx="2"
      fill={frosting.color}
      stroke="#fff4df"
      strokeWidth="0.9"
    />
  )
}

export function CakeToppingIllustration({
  topping,
  tiers,
  width,
  y,
}: {
  topping: CakeTopping
  tiers: CakeRecipe['tiers']
  width: number
  y: number
}) {
  const point = getToppingPosition(topping, tiers)
  const radius = tierRadii[topping.tier - 1]
  return (
    <g
      fill={topping.color}
      transform={`translate(${180 + ((point.x / radius) * width) / 2} ${y + 2 + (point.z / radius) * 16}) scale(${point.scale}) rotate(${topping.rotation})`}
    >
      {topping.style === 'flower' && (
        <>
          {[0, 60, 120].map((turn) => (
            <ellipse key={turn} rx="9" ry="3.4" transform={`rotate(${turn})`} />
          ))}
          <circle r="2.7" fill="#edbb58" />
        </>
      )}
      {topping.style === 'strawberry' && (
        <>
          <path d="M-7 -5 Q-8 -12 0 -12 Q9 -12 7 -5 L2 1 Q0 3 -2 1Z" />
          <path d="M-6 -12 Q0 -15 6 -12 L0 -10Z" fill="#4b763d" />
          <path
            d="M-3 -7 h1 M2 -7 h1 M0 -3 h1"
            stroke="#ffe2aa"
            strokeLinecap="round"
          />
        </>
      )}
      {topping.style === 'chocolate' && (
        <path d="M-7 0 L-8 -9 L-2 -14 L7 -11 L5 0Z" />
      )}
      {topping.style === 'bow' && (
        <path d="M0 -6 Q-13 -15 -11 -4 Q-9 0 -1 -4 L-5 3 L-1 3 L0 -3 L4 3 L8 2 L2 -5 Q12 0 12 -7 Q12 -14 0 -6Z" />
      )}
    </g>
  )
}

export function CakeTopperIllustration({ recipe }: { recipe: CakeRecipe }) {
  const topper = recipe.topper
  if (!topper?.text.trim()) return null
  const tier = recipe.tiers - 1
  const width = [236, 176, 116][tier]
  const plaqueWidth = Math.min(104, width * 0.68)
  const lines = topperLines(topper.text)
  return (
    <g
      transform={`translate(${180 + (topper.position.x * width) / 2} ${204 - tier * 58 + topper.position.z * 14}) scale(${topper.size})`}
    >
      <path
        d="M0 1 v-17"
        stroke={topper.plaque}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect
        x={-plaqueWidth / 2}
        y="-40"
        width={plaqueWidth}
        height="29"
        rx="4"
        fill={topper.plaque}
        stroke={topper.color}
        strokeWidth="0.6"
      />
      <text
        fill={topper.color}
        fontFamily="Padauk, Noto Sans Myanmar, sans-serif"
        fontSize={lines.length === 1 ? 11 : 8}
        fontWeight="700"
        textAnchor="middle"
        dominantBaseline="central"
      >
        {lines.map((line, i) => (
          <tspan
            key={i}
            x="0"
            y={-25.5 + (i - (lines.length - 1) / 2) * 8}
            textLength={line.length > 13 ? plaqueWidth - 8 : undefined}
            lengthAdjust="spacingAndGlyphs"
          >
            {line}
          </tspan>
        ))}
      </text>
    </g>
  )
}
