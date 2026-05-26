import {
  calcularDuracao, diasValidos, calcularScoreDiario, formatarHorario,
  prepararDadosHorarios, normalizarHorarioDormir, paraMinutos
} from '../calculos'

const DIAS_FULL = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
const DIAS_CURTO = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']

function gerarLabels(total) {
  if (total <= 7) return DIAS_FULL.slice(0, total)
  return Array.from({ length: total }, (_, i) => DIAS_CURTO[i % 7])
}

function calcSeparators(total) {
  const seps = []
  for (let i = 7; i < total; i += 7) seps.push(i)
  return seps
}

export default function Graficos({ dias, regularidade }) {
  const validos = diasValidos(dias)
  const labels = gerarLabels(dias.length)
  const seps = calcSeparators(dias.length)
  const numSemanas = Math.ceil(dias.length / 7)

  // Hours bar data
  const dadosDuracao = dias.map((d, i) => {
    const dur = calcularDuracao(d.horarioDormir, d.horarioAcordar)
    return { dia: labels[i], horas: dur ? +(dur / 60).toFixed(2) : 0 }
  })

  // Time line data
  const dadosHorarios = dias.map((d, i) => {
    if (!d.horarioDormir || !d.horarioAcordar) return { dia: labels[i], sleep: null, wake: null }
    return { dia: labels[i], sleep: d.horarioDormir, wake: d.horarioAcordar }
  })
  let lastValid = dadosHorarios.find(d => d.sleep) || { sleep: '23:00', wake: '07:00' }
  const timeData = dadosHorarios.map(d => {
    if (d.sleep) { lastValid = d; return d }
    return { ...d, sleep: lastValid.sleep, wake: lastValid.wake }
  })

  // Score data
  const dadosScore = dias.map((d, i) => {
    const score = calcularScoreDiario(d, regularidade)
    return { dia: labels[i], score: score ? score.score : 0 }
  })

  // Quality distribution
  const qualityCount = { good: 0, ok: 0, bad: 0 }
  validos.forEach(d => {
    const q = d.qualidade || 0
    if (q >= 4) qualityCount.good++
    else if (q === 3) qualityCount.ok++
    else if (q >= 1) qualityCount.bad++
  })
  const donutData = [
    { label: 'Bom', value: qualityCount.good, color: '#8FB996' },
    { label: 'Moderada', value: qualityCount.ok, color: '#E8B86A' },
    { label: 'Ruim', value: qualityCount.bad, color: '#D87A6B' },
  ].filter(d => d.value > 0)

  const avgHours = validos.length > 0
    ? validos.reduce((s, d) => s + (calcularDuracao(d.horarioDormir, d.horarioAcordar) || 0) / 60, 0) / validos.length
    : 0
  const validScores = dadosScore.filter(s => s.score > 0).map(s => s.score)
  const overallScore = validScores.length ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length) : 0
  const scoreColor = overallScore >= 75 ? '#8FB996' : overallScore >= 60 ? '#E8B86A' : '#D87A6B'
  const periodoLabel = numSemanas === 1 ? 'ao longo da semana' : `ao longo de ${dias.length} dias`

  return (
    <div className="space-y-4">
      <ChartCard title="Horas dormidas por dia" subtitle="comparado ao ideal de 8h" chip={`Média ${avgHours.toFixed(1)}h`} chipColor="var(--color-moon)">
        <HoursBarChart data={dadosDuracao} seps={seps} />
      </ChartCard>

      <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-4">
        <ChartCard title="Horários de dormir e acordar" subtitle="curvas no eixo das 24 horas">
          <TimeLineChart data={timeData} seps={seps} />
          <div className="flex gap-6 mt-3 pl-14">
            <Legend color="#A9A6E8" label="Dormiu" />
            <Legend color="#E8B86A" label="Acordou" />
          </div>
        </ChartCard>
        <ChartCard title="Distribuição por qualidade" subtitle={`${validos.length} dias por categoria`}>
          <div className="flex items-center justify-between gap-4">
            <QualityDonut data={donutData.length ? donutData : [{ label: '—', value: 1, color: '#3A3B5C' }]} />
            <div className="flex-1 flex flex-col gap-3.5">
              {[
                { label: 'Bom / Ótimo', value: qualityCount.good, color: '#8FB996' },
                { label: 'Regular', value: qualityCount.ok, color: '#E8B86A' },
                { label: 'Ruim / Péssimo', value: qualityCount.bad, color: '#D87A6B' },
              ].map(r => (
                <div key={r.label} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-sm" style={{ width: 10, height: 10, background: r.color }} />
                    <span style={{ fontSize: 13, color: 'var(--color-fg-soft)' }}>{r.label}</span>
                  </div>
                  <span className="mono" style={{ fontSize: 13, color: 'var(--color-fg)' }}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      <ChartCard title="Score diário" subtitle={periodoLabel} chip={`Média ${overallScore}/100`} chipColor={scoreColor}>
        <ScoreDailyChart data={dadosScore} seps={seps} />
      </ChartCard>
    </div>
  )
}

// --- Chart sub-components ---

function ChartCard({ title, subtitle, chip, chipColor, children }) {
  return (
    <div className="card" style={{ padding: '24px 24px 20px' }}>
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <div className="serif" style={{ fontSize: 22, letterSpacing: '-0.01em' }}>{title}</div>
          {subtitle && <div style={{ fontSize: 12, color: 'var(--color-fg-muted)', marginTop: 4 }}>{subtitle}</div>}
        </div>
        {chip && (
          <span className="pill" style={{ background: 'var(--color-bg-3)', color: chipColor || 'var(--color-moon)', border: '1px solid var(--color-line)' }}>
            <span className="inline-block rounded-full" style={{ width: 6, height: 6, background: chipColor || 'var(--color-moon)' }} />
            {chip}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

function Legend({ color, label }) {
  return (
    <div className="flex items-center gap-2">
      <span className="inline-block" style={{ width: 14, height: 2, background: color }} />
      <span className="mono" style={{ fontSize: 11, color: 'var(--color-fg-soft)', letterSpacing: '0.08em' }}>{label.toUpperCase()}</span>
    </div>
  )
}

function WeekSeparators({ seps, barW, padding, innerH }) {
  return seps.map(s => {
    const x = padding.left + s * barW
    return (
      <g key={`sep-${s}`}>
        <line x1={x} x2={x} y1={padding.top - 4} y2={padding.top + innerH} stroke="var(--color-line)" strokeDasharray="4 4" opacity="0.5" />
        <text x={x} y={padding.top - 10} textAnchor="middle" fontFamily="JetBrains Mono" fontSize="8" letterSpacing="0.1em" fill="#807A6C" opacity="0.7">
          SEM {Math.floor(s / 7) + 1}
        </text>
      </g>
    )
  })
}

function HoursBarChart({ data, seps = [], height = 220 }) {
  const n = data.length
  const w = 720, h = height
  const padding = { top: 20, right: 12, bottom: 36, left: 36 }
  const innerW = w - padding.left - padding.right
  const innerH = h - padding.top - padding.bottom
  const max = 12
  const barW = innerW / n
  const idealY = padding.top + innerH - (8 / max) * innerH
  const gap = n > 14 ? 4 : n > 7 ? 8 : 16
  const bw = Math.min(n > 14 ? 24 : 36, barW - gap)

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block', overflow: 'visible' }}>
      <g className="chart-grid">
        {[0, 3, 6, 9, 12].map(v => {
          const y = padding.top + innerH - (v / max) * innerH
          return <line key={v} x1={padding.left} x2={w - padding.right} y1={y} y2={y} />
        })}
      </g>
      <g className="chart-axis">
        {[0, 3, 6, 9, 12].map(v => {
          const y = padding.top + innerH - (v / max) * innerH
          return <text key={v} x={padding.left - 10} y={y + 3} textAnchor="end">{v}H</text>
        })}
      </g>
      <line x1={padding.left} x2={w - padding.right} y1={idealY} y2={idealY} stroke="#E8B86A" strokeOpacity="0.5" strokeDasharray="3 3" />
      <text x={w - padding.right} y={idealY - 6} textAnchor="end" fontFamily="JetBrains Mono" fontSize="9" letterSpacing="0.06em" fill="#E8B86A">IDEAL · 8H</text>
      <WeekSeparators seps={seps} barW={barW} padding={padding} innerH={innerH} />
      {data.map((d, i) => {
        const x = padding.left + i * barW
        const bh = (d.horas / max) * innerH
        const y = padding.top + innerH - bh
        const cx = x + barW / 2
        const goodish = d.horas >= 7
        return (
          <g key={i}>
            <rect x={cx - bw / 2} y={padding.top} width={bw} height={innerH} fill="#1E1F33" rx={n > 14 ? 4 : 6} />
            {d.horas > 0 && (
              <>
                <rect x={cx - bw / 2} y={y} width={bw} height={bh} fill={goodish ? '#A9A6E8' : '#D87A6B'} rx={n > 14 ? 4 : 6} opacity="0.85" />
                {n <= 14 && (
                  <text x={cx} y={y - 8} textAnchor="middle" fontFamily="JetBrains Mono" fontSize="10" fill="#F2EBDA" letterSpacing="0.04em">
                    {Math.floor(d.horas)}h{Math.round((d.horas % 1) * 60).toString().padStart(2, '0')}
                  </text>
                )}
              </>
            )}
            <text x={cx} y={h - 14} textAnchor="middle" fontFamily="JetBrains Mono" fontSize={n > 14 ? 8 : 10} fill="#807A6C" letterSpacing="0.08em">{d.dia.toUpperCase()}</text>
          </g>
        )
      })}
    </svg>
  )
}

function TimeLineChart({ data, seps = [], height = 240 }) {
  const w = 720, h = height
  const padding = { top: 28, right: 20, bottom: 36, left: 56 }
  const innerW = w - padding.left - padding.right
  const innerH = h - padding.top - padding.bottom
  const yMin = 21, yMax = 35
  const yToPx = (t) => padding.top + ((t - yMin) / (yMax - yMin)) * innerH
  const stepX = innerW / (data.length - 1 || 1)

  const sleepPts = data.map((d, i) => {
    const [hh, mm] = d.sleep.split(':').map(Number)
    let t = hh + mm / 60
    if (t < 12) t += 24
    return { x: padding.left + i * stepX, y: yToPx(t), label: d.sleep }
  })
  const wakePts = data.map((d, i) => {
    const [hh, mm] = d.wake.split(':').map(Number)
    let t = hh + mm / 60
    if (t < 12) t += 24
    return { x: padding.left + i * stepX, y: yToPx(t), label: d.wake }
  })

  const smooth = (pts) => {
    if (pts.length < 2) return ''
    let p = `M ${pts[0].x} ${pts[0].y}`
    for (let i = 1; i < pts.length; i++) {
      const cx = (pts[i - 1].x + pts[i].x) / 2
      p += ` C ${cx} ${pts[i - 1].y}, ${cx} ${pts[i].y}, ${pts[i].x} ${pts[i].y}`
    }
    return p
  }

  const ticks = [22, 24, 26, 28, 30, 32, 34]
  const tickLabel = (t) => {
    const hh = ((t % 24) + 24) % 24
    return `${hh.toString().padStart(2, '0')}:00`
  }

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block' }}>
      <rect x={padding.left} y={yToPx(22)} width={innerW} height={yToPx(30) - yToPx(22)} fill="#A9A6E8" opacity="0.04" />
      <g className="chart-grid">
        {ticks.map(t => <line key={t} x1={padding.left} x2={w - padding.right} y1={yToPx(t)} y2={yToPx(t)} />)}
      </g>
      <g className="chart-axis">
        {ticks.map(t => <text key={t} x={padding.left - 10} y={yToPx(t) + 3} textAnchor="end">{tickLabel(t)}</text>)}
      </g>
      {/* Week separators */}
      {seps.map(s => {
        const x = padding.left + (s - 0.5) * stepX
        return (
          <g key={`sep-${s}`}>
            <line x1={x} x2={x} y1={padding.top - 4} y2={padding.top + innerH} stroke="var(--color-line)" strokeDasharray="4 4" opacity="0.5" />
            <text x={x} y={padding.top - 10} textAnchor="middle" fontFamily="JetBrains Mono" fontSize="8" letterSpacing="0.1em" fill="#807A6C" opacity="0.7">
              SEM {Math.floor(s / 7) + 1}
            </text>
          </g>
        )
      })}
      <path d={`${smooth(sleepPts)} L ${wakePts[wakePts.length - 1].x} ${wakePts[wakePts.length - 1].y} ${smooth(wakePts.slice().reverse()).replace('M', 'L')} Z`}
        fill="#A9A6E8" opacity="0.06" />
      <path d={smooth(sleepPts)} fill="none" stroke="#A9A6E8" strokeWidth="2" />
      {sleepPts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={data.length > 14 ? 3 : 4} fill="#0E0F1F" stroke="#A9A6E8" strokeWidth="1.5" />)}
      <path d={smooth(wakePts)} fill="none" stroke="#E8B86A" strokeWidth="2" />
      {wakePts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={data.length > 14 ? 3 : 4} fill="#0E0F1F" stroke="#E8B86A" strokeWidth="1.5" />)}
      <g className="chart-axis">
        {data.map((d, i) => <text key={i} x={padding.left + i * stepX} y={h - 14} textAnchor="middle">{d.dia.toUpperCase()}</text>)}
      </g>
    </svg>
  )
}

function ScoreDailyChart({ data, seps = [], height = 200 }) {
  const n = data.length
  const w = 720, h = height
  const padding = { top: 24, right: 12, bottom: 36, left: 36 }
  const innerW = w - padding.left - padding.right
  const innerH = h - padding.top - padding.bottom
  const max = 100
  const barW = innerW / n
  const gap = n > 14 ? 6 : n > 7 ? 10 : 18
  const bw = Math.min(n > 14 ? 20 : 28, barW - gap)
  const colorFor = (s) => s >= 70 ? '#8FB996' : s >= 50 ? '#E8B86A' : '#D87A6B'

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block' }}>
      <g className="chart-grid">
        {[0, 25, 50, 75, 100].map(v => {
          const y = padding.top + innerH - (v / max) * innerH
          return <line key={v} x1={padding.left} x2={w - padding.right} y1={y} y2={y} />
        })}
      </g>
      <g className="chart-axis">
        {[0, 50, 100].map(v => {
          const y = padding.top + innerH - (v / max) * innerH
          return <text key={v} x={padding.left - 10} y={y + 3} textAnchor="end">{v}</text>
        })}
      </g>
      <WeekSeparators seps={seps} barW={barW} padding={padding} innerH={innerH} />
      {data.map((d, i) => {
        const x = padding.left + i * barW
        const bh = (d.score / max) * innerH
        const y = padding.top + innerH - bh
        const cx = x + barW / 2
        return (
          <g key={i}>
            {d.score > 0 && (
              <>
                <rect x={cx - bw / 2} y={y} width={bw} height={bh} fill={colorFor(d.score)} rx="4" />
                {n <= 14 && (
                  <text x={cx} y={y - 8} textAnchor="middle" fontFamily="JetBrains Mono" fontSize="10" fill="#F2EBDA">{d.score}</text>
                )}
              </>
            )}
            <text x={cx} y={h - 14} textAnchor="middle" fontFamily="JetBrains Mono" fontSize={n > 14 ? 8 : 10} fill="#807A6C" letterSpacing="0.08em">{d.dia.toUpperCase()}</text>
          </g>
        )
      })}
    </svg>
  )
}

function QualityDonut({ data, size = 200 }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  const cx = size / 2, cy = size / 2
  const r = size / 2 - 24
  const innerR = r - 26
  let acc = 0
  const arcs = data.map(d => {
    const startA = (acc / total) * Math.PI * 2 - Math.PI / 2
    acc += d.value
    const endA = (acc / total) * Math.PI * 2 - Math.PI / 2
    const large = endA - startA > Math.PI ? 1 : 0
    const x1 = cx + r * Math.cos(startA), y1 = cy + r * Math.sin(startA)
    const x2 = cx + r * Math.cos(endA), y2 = cy + r * Math.sin(endA)
    const x3 = cx + innerR * Math.cos(endA), y3 = cy + innerR * Math.sin(endA)
    const x4 = cx + innerR * Math.cos(startA), y4 = cy + innerR * Math.sin(startA)
    const path = `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 ${large} 0 ${x4} ${y4} Z`
    return { path, color: d.color }
  })

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ display: 'block', flexShrink: 0 }}>
      {arcs.map((a, i) => <path key={i} d={a.path} fill={a.color} opacity="0.9" />)}
      <text x={cx} y={cy - 6} textAnchor="middle" fontFamily="Instrument Serif" fontSize="38" fill="#F2EBDA">{total}</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontFamily="JetBrains Mono" fontSize="9" letterSpacing="0.14em" fill="#807A6C">DIAS</text>
    </svg>
  )
}
