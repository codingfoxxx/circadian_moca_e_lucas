import { SunIcon } from './Icons'
import { diasValidos, calcularMediaDuracao, calcularRegularidade, calcularScoreSemanal } from '../calculos'

function calcularProjecoes(dias) {
  const validos = diasValidos(dias)
  if (validos.length === 0) return null

  const mediaDuracao = calcularMediaDuracao(dias) / 60
  const regularidade = calcularRegularidade(dias)
  const scoreSemanal = calcularScoreSemanal(dias, regularidade)

  const debitoDeSono = Math.max(0, 7.5 - mediaDuracao)
  const irregularidadeFator = (100 - regularidade.pontuacao) / 100
  const despertaresMedio = validos.reduce((acc, d) => acc + (d.acordouNoite ? (d.despertares || 1) : 0), 0) / validos.length
  const cafeinaTardia = validos.filter(d => {
    if (!d.usouCafeina || !d.horarioCafeina) return false
    const [h] = d.horarioCafeina.split(':').map(Number)
    return h >= 16
  }).length / validos.length
  const plantoes = validos.filter(d => d.plantao).length / validos.length

  let burnout = debitoDeSono * 18 + irregularidadeFator * 25 + despertaresMedio * 8 + cafeinaTardia * 15 + plantoes * 20
  burnout = Math.min(100, Math.max(0, Math.round(burnout)))

  let energia = 100 - debitoDeSono * 15 - irregularidadeFator * 20 - despertaresMedio * 7 - cafeinaTardia * 10 - plantoes * 12
  if (mediaDuracao >= 7 && mediaDuracao <= 9) energia += 5
  if (regularidade.pontuacao >= 80) energia += 5
  energia = Math.min(100, Math.max(0, Math.round(energia)))

  let estresseFisico = debitoDeSono * 14 + irregularidadeFator * 18 + despertaresMedio * 10 + plantoes * 22 + cafeinaTardia * 8
  if (mediaDuracao > 9.5) estresseFisico += 10
  estresseFisico = Math.min(100, Math.max(0, Math.round(estresseFisico)))

  let cognitivo = 100 - debitoDeSono * 16 - irregularidadeFator * 15 - despertaresMedio * 9 - cafeinaTardia * 8
  if (mediaDuracao >= 7) cognitivo += 5
  cognitivo = Math.min(100, Math.max(0, Math.round(cognitivo)))

  let humor = 100 - debitoDeSono * 12 - irregularidadeFator * 22 - despertaresMedio * 8 - plantoes * 15
  if (scoreSemanal && scoreSemanal.media >= 70) humor += 5
  humor = Math.min(100, Math.max(0, Math.round(humor)))

  return { burnout, energia, estresseFisico, cognitivo, humor }
}

function getTag(valor, invertido) {
  if (invertido) {
    if (valor > 65) return { tag: 'Alto', color: '#D87A6B' }
    if (valor > 40) return { tag: 'Moderado', color: '#E8B86A' }
    return { tag: 'Baixo', color: '#8FB996' }
  }
  if (valor < 35) return { tag: 'Baixa', color: '#D87A6B' }
  if (valor < 60) return { tag: 'Moderada', color: '#E8B86A' }
  return { tag: 'Alta', color: '#8FB996' }
}

export default function Projecao({ dias }) {
  const proj = calcularProjecoes(dias)
  if (!proj) return null

  const projections = [
    { label: 'Risco de burnout', value: proj.burnout, ...getTag(proj.burnout, true) },
    { label: 'Energia & disposição', value: proj.energia, ...getTag(proj.energia, false) },
    { label: 'Estresse físico', value: proj.estresseFisico, ...getTag(proj.estresseFisico, true) },
    { label: 'Saúde cognitiva', value: proj.cognitivo, ...getTag(proj.cognitivo, false) },
    { label: 'Equilíbrio emocional', value: proj.humor, ...getTag(proj.humor, false) },
  ]

  const isCritical = proj.burnout > 60 || proj.energia < 40 || proj.estresseFisico > 60

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Projection bars */}
      <div className="card">
        <div className="flex items-center gap-2.5 mb-5">
          <span className="flex items-center justify-center rounded-md" style={{ width: 24, height: 24, background: 'var(--color-bad)', color: 'var(--color-bg)', fontSize: 13, fontWeight: 700 }}>!</span>
          <div className="serif" style={{ fontSize: 22 }}>Tendência estimada</div>
        </div>
        <div className="flex flex-col gap-5">
          {projections.map((p, i) => (
            <div key={i}>
              <div className="flex items-center justify-between mb-2">
                <span style={{ fontSize: 13.5, color: 'var(--color-fg)' }}>{p.label}</span>
                <span className="pill" style={{ background: 'transparent', border: '1px solid ' + p.color, color: p.color }}>
                  {p.tag}
                </span>
              </div>
              <div className="pbar">
                <div className="pbar-fill" style={{ width: `${p.value}%`, background: p.color, opacity: 0.9 }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Warning card */}
      <div className="card flex flex-col justify-between" style={{ borderColor: isCritical ? 'var(--color-bad)' : 'var(--color-line)' }}>
        <div>
          <div className="upper mb-3" style={{ color: isCritical ? 'var(--color-bad)' : 'var(--color-sunrise)' }}>
            {isCritical ? 'ATENÇÃO IMPORTANTE' : 'PROJEÇÃO ESTIMATIVA'}
          </div>
          <p className="serif" style={{ fontSize: 30, lineHeight: 1.2, margin: 0, letterSpacing: '-0.01em' }}>
            {isCritical
              ? <>Há <em className="serif-i" style={{ color: 'var(--color-bad)' }}>risco significativo</em> de acúmulo de cansaço e queda de desempenho.</>
              : <>Mantendo essa rotina, sua tendência é <em className="serif-i" style={{ color: 'var(--color-good)' }}>estabilizar</em> nos próximos meses.</>
            }
          </p>
          <p style={{ color: 'var(--color-fg-soft)', fontSize: 14, lineHeight: 1.6, marginTop: 20 }}>
            {isCritical
              ? 'Pequenos ajustes hoje podem prevenir problemas maiores. Procure regularizar o horário de dormir antes de aumentar a duração.'
              : 'Pequenos ajustes na regularidade podem elevar o score nas próximas semanas — mantenha o ritmo atual.'
            }
          </p>
        </div>
        <div className="flex justify-between" style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--color-line-soft)' }}>
          <span className="mono" style={{ fontSize: 10, color: 'var(--color-fg-muted)', letterSpacing: '0.14em' }}>HORIZONTE</span>
          <span className="serif-i" style={{ fontSize: 14, color: 'var(--color-fg-soft)' }}>próximos 90 dias</span>
        </div>
      </div>
    </div>
  )
}
