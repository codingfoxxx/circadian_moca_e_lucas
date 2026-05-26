import { MoonSmallIcon, SunIcon } from './Icons'

export default function SleepRing({ sleepHour = 23.5, wakeHour = 6, size = 200, label }) {
  const cx = size / 2, cy = size / 2
  const r = size / 2 - 14
  const innerR = r - 14

  const a = (h) => ((h / 24) * Math.PI * 2) - Math.PI / 2

  const s = sleepHour
  const e = wakeHour < sleepHour ? wakeHour + 24 : wakeHour
  const startA = a(s)
  const endA = a(e)
  const large = (endA - startA) > Math.PI ? 1 : 0

  const x1 = cx + r * Math.cos(startA), y1 = cy + r * Math.sin(startA)
  const x2 = cx + r * Math.cos(endA), y2 = cy + r * Math.sin(endA)
  const x3 = cx + innerR * Math.cos(endA), y3 = cy + innerR * Math.sin(endA)
  const x4 = cx + innerR * Math.cos(startA), y4 = cy + innerR * Math.sin(startA)
  const arc = `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 ${large} 0 ${x4} ${y4} Z`

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
      {/* Outer ring track */}
      <circle cx={cx} cy={cy} r={(r + innerR) / 2} fill="none" stroke="#1E1F33" strokeWidth={r - innerR} />
      {/* Sleep arc */}
      <path d={arc} fill="#A9A6E8" opacity="0.6" />
      {/* Hour ticks */}
      {[0, 3, 6, 9, 12, 15, 18, 21].map(h => {
        const ang = a(h)
        const x1t = cx + (innerR - 4) * Math.cos(ang)
        const y1t = cy + (innerR - 4) * Math.sin(ang)
        const x2t = cx + (innerR - 9) * Math.cos(ang)
        const y2t = cy + (innerR - 9) * Math.sin(ang)
        const xL = cx + (innerR - 18) * Math.cos(ang)
        const yL = cy + (innerR - 18) * Math.sin(ang)
        return (
          <g key={h}>
            <line x1={x1t} y1={y1t} x2={x2t} y2={y2t} stroke="#5C5749" strokeWidth="1" />
            <text x={xL} y={yL + 3} textAnchor="middle" fontFamily="JetBrains Mono" fontSize="9" fill="#807A6C">{h}</text>
          </g>
        )
      })}
      {/* Center label */}
      <text x={cx} y={cy - 4} textAnchor="middle" fontFamily="JetBrains Mono" fontSize="9" letterSpacing="0.14em" fill="#807A6C">JANELA DE SONO</text>
      <text x={cx} y={cy + 16} textAnchor="middle" fontFamily="Instrument Serif" fontSize="22" fill="#F2EBDA">{label}</text>
      {/* Moon/sun markers */}
      <g transform={`translate(${cx + r * Math.cos(startA) - 8}, ${cy + r * Math.sin(startA) - 8})`}>
        <circle cx="8" cy="8" r="9" fill="#0E0F1F" stroke="#A9A6E8" />
        <MoonSmallIcon size={12} color="#A9A6E8" />
      </g>
      <g transform={`translate(${cx + r * Math.cos(endA) - 8}, ${cy + r * Math.sin(endA) - 8})`}>
        <circle cx="8" cy="8" r="9" fill="#0E0F1F" stroke="#E8B86A" />
        <SunIcon size={12} color="#E8B86A" />
      </g>
    </svg>
  )
}
