import { useMemo } from 'react'
import { ArrowLeft, BrandMark, MoonSmallIcon, SunIcon } from './Icons'
import SleepRing from './SleepRing'
import Graficos from './Graficos'
import Projecao from './Projecao'
import {
  diasValidos, calcularRegularidade, calcularScoreSemanal,
  calcularMediaDuracao, formatarDuracao, identificarFatorNegativo,
  gerarRecomendacoes, paraMinutos, normalizarHorarioDormir,
  gerarSemanaEstimada
} from '../calculos'

export default function Resultados({ dias, semanasAnteriores, onVoltar, onLimpar }) {
  // Build combined data: oldest weeks first, current week last
  const diasTotais = useMemo(() => {
    const semP = semanasAnteriores.passada ? gerarSemanaEstimada(dias, semanasAnteriores.passada) : null
    const semR = semanasAnteriores.retrasada ? gerarSemanaEstimada(dias, semanasAnteriores.retrasada) : null
    return [...(semR || []), ...(semP || []), ...dias]
  }, [dias, semanasAnteriores.passada, semanasAnteriores.retrasada])

  const totalDias = diasTotais.length
  const numSemanas = totalDias / 7

  // ALL metrics computed from the FULL combined data
  const validos = diasValidos(diasTotais)
  const regularidade = calcularRegularidade(diasTotais)
  const scoreSemanal = calcularScoreSemanal(diasTotais, regularidade)
  const mediaDuracao = calcularMediaDuracao(diasTotais)
  const fatorNegativo = identificarFatorNegativo(diasTotais, regularidade)
  const recomendacoes = gerarRecomendacoes(diasTotais, regularidade)

  // Per-week breakdown (for evolution section)
  const semanaAtualScore = calcularScoreSemanal(dias, calcularRegularidade(dias))
  const semanaPassadaDias = semanasAnteriores.passada ? diasTotais.slice(numSemanas === 3 ? 7 : 0, numSemanas === 3 ? 14 : 7) : null
  const semanaRetrasadaDias = semanasAnteriores.retrasada ? diasTotais.slice(0, 7) : null
  const scorePassada = semanaPassadaDias ? calcularScoreSemanal(semanaPassadaDias, calcularRegularidade(semanaPassadaDias)) : null
  const scoreRetrasada = semanaRetrasadaDias ? calcularScoreSemanal(semanaRetrasadaDias, calcularRegularidade(semanaRetrasadaDias)) : null
  const duracaoPassada = semanaPassadaDias ? calcularMediaDuracao(semanaPassadaDias) : null
  const duracaoRetrasada = semanaRetrasadaDias ? calcularMediaDuracao(semanaRetrasadaDias) : null

  // Average sleep/wake for ring (from ALL valid days)
  const dormirMedia = validos.reduce((acc, d) => acc + normalizarHorarioDormir(paraMinutos(d.horarioDormir)), 0) / validos.length
  const acordarMedia = validos.reduce((acc, d) => acc + paraMinutos(d.horarioAcordar), 0) / validos.length
  const sleepHour = (dormirMedia % 1440) / 60
  const wakeHour = acordarMedia / 60

  const scoreColor = scoreSemanal.classificacao === 'ruim' ? 'var(--color-bad)' : scoreSemanal.classificacao === 'excelente' ? 'var(--color-good)' : scoreSemanal.classificacao === 'boa' ? 'var(--color-moon)' : 'var(--color-warn)'
  const scoreLabel = scoreSemanal.classificacao

  // Period labels
  const periodoNav = totalDias === 7 ? 'RELATÓRIO · SEMANA' : `RELATÓRIO · ${totalDias} DIAS`
  const periodoTitulo = totalDias === 7
    ? 'Seu sono semanal'
    : numSemanas === 2
      ? 'Seu sono nas últimas 2 semanas'
      : 'Seu sono nas últimas 3 semanas'
  const periodoDesc = totalDias === 7 ? 'nos últimos sete dias' : `nos últimos ${totalDias} dias`
  const periodoNarrativa = totalDias === 7 ? 'Esta semana' : numSemanas === 2 ? 'Nas últimas duas semanas' : 'Nas últimas três semanas'
  const temSemanasAnteriores = numSemanas > 1

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <div className="nav">
        <div className="max-w-[1280px] mx-auto px-12 max-[720px]:px-6 flex items-center justify-between py-[18px]">
          <div className="flex items-center gap-6">
            <button className="text-[13px] flex items-center gap-2" style={{ color: 'var(--color-fg-soft)', background: 'none', border: 0, padding: '8px 0', cursor: 'pointer' }} onClick={onVoltar}>
              <ArrowLeft size={12} /> Editar dados
            </button>
            <div className="flex items-center gap-3">
              <BrandMark size={24} />
              <span className="serif text-[18px]">Circadia</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="mono text-[11px]" style={{ color: 'var(--color-fg-muted)', letterSpacing: '0.14em' }}>{periodoNav}</span>
            {totalDias > 7 && (
              <span className="pill" style={{ background: 'var(--color-moon-soft)', color: 'var(--color-moon)', border: '1px solid var(--color-moon-soft)', fontSize: 10 }}>
                {totalDias} dias
              </span>
            )}
            <button className="btn btn-ghost" onClick={onLimpar} style={{ fontSize: 12, padding: '8px 14px' }}>Recomeçar</button>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-12 max-[720px]:px-6 pt-14 pb-24">
        {/* Hero summary */}
        <div className="animate-fade-in grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-16 mb-14 items-end">
          <div>
            <div className="upper mb-4 flex items-center gap-2.5" style={{ color: scoreColor }}>
              <span className="inline-block rounded-full" style={{ width: 8, height: 8, background: scoreColor }} />
              RESULTADO · {scoreLabel.toUpperCase()}
              {totalDias > 7 && <span className="ml-2" style={{ color: 'var(--color-fg-muted)' }}>· {totalDias} DIAS</span>}
            </div>
            <h1 className="serif" style={{ fontSize: 'clamp(40px, 5.5vw, 72px)', lineHeight: 1.05, margin: 0, letterSpacing: '-0.025em' }}>
              {periodoTitulo}<br />
              está em <span className="serif-i" style={{ color: scoreColor }}>{scoreLabel}</span>.
            </h1>
            {validos.length < totalDias && (
              <p className="text-xs pill mt-3" style={{ background: 'rgba(232,184,106,0.12)', color: 'var(--color-warn)' }}>
                Análise baseada em {validos.length} de {totalDias} dias preenchidos.
              </p>
            )}
            <p style={{ color: 'var(--color-fg-soft)', fontSize: 16, lineHeight: 1.6, maxWidth: 560, marginTop: 24 }}>
              Você dormiu em média <span className="serif-i" style={{ color: 'var(--color-fg)' }}>{formatarDuracao(mediaDuracao)}</span> por noite,
              com regularidade <span className="serif-i" style={{ color: 'var(--color-fg)' }}>{regularidade.pontuacao >= 75 ? 'estável' : regularidade.pontuacao >= 50 ? 'moderada' : 'irregular'}</span>.
              {fatorNegativo && <> O principal ponto de atenção foi <span className="serif-i" style={{ color: scoreColor }}>{fatorNegativo}</span>.</>}
            </p>
          </div>
          <div className="flex justify-end">
            <SleepRing sleepHour={sleepHour} wakeHour={wakeHour} size={220} label={formatarDuracao(mediaDuracao)} />
          </div>
        </div>

        {/* Metric tiles */}
        <div className="animate-fade-in-1 grid grid-cols-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-4 mb-16">
          <MetricTile label="Score Geral" value={scoreSemanal.media} sub={`${scoreLabel} · ${totalDias} dias`} color={scoreColor} unit="/100" />
          <MetricTile label="Duração Média" value={formatarDuracao(mediaDuracao)} sub="por noite" color="var(--color-moon)" />
          <MetricTile label="Regularidade" value={regularidade.pontuacao} unit="/100" sub={regularidade.pontuacao >= 75 ? 'estável' : regularidade.pontuacao >= 50 ? 'moderada' : 'irregular'} color={regularidade.pontuacao >= 75 ? 'var(--color-good)' : regularidade.pontuacao >= 50 ? 'var(--color-sunrise)' : 'var(--color-bad)'} />
          <MetricTile label="Principal fator" value={fatorNegativo || 'Nenhum crítico'} sub="atenção" color="var(--color-fg)" isText />
        </div>

        {/* S/01 - Charts (using FULL combined data) */}
        <SectionHeader num="01" title={`Padrões ${periodoDesc}`} sub={`Como suas horas e horários se distribuíram ${periodoDesc}.`} />
        <div className="animate-fade-in-2 mb-16">
          <Graficos dias={diasTotais} regularidade={regularidade} />
        </div>

        {/* S/02 - Projection (using FULL combined data) */}
        <SectionHeader num="02" title="Projeção para 3 meses" sub={`Tendência estimada baseada em ${totalDias} dias de dados.`} />
        <div className="animate-fade-in-3 mb-16">
          <Projecao dias={diasTotais} />
        </div>

        {/* S/03 - Per-week breakdown (only if multi-week) */}
        {temSemanasAnteriores && (
          <>
            <SectionHeader num="03" title="Desempenho por semana" sub="Como cada semana individual contribuiu para o resultado geral." />
            <div className="card mb-16">
              <div className={`grid gap-4 text-center`} style={{ gridTemplateColumns: `repeat(${numSemanas}, 1fr)` }}>
                {numSemanas === 3 && (
                  <div style={{ opacity: semanaRetrasadaDias ? 1 : 0.3 }}>
                    <span className="upper block mb-2" style={{ color: 'var(--color-fg-muted)' }}>Retrasada</span>
                    {scoreRetrasada ? (
                      <>
                        <span className="mono text-2xl block" style={{ color: 'var(--color-fg)' }}>{scoreRetrasada.media}</span>
                        <span className="mono text-xs" style={{ color: 'var(--color-fg-muted)' }}>score</span>
                        <span className="block mono text-xs mt-1" style={{ color: 'var(--color-moon)' }}>{formatarDuracao(duracaoRetrasada)}/noite</span>
                      </>
                    ) : (
                      <span className="mono text-xs" style={{ color: 'var(--color-fg-dim)' }}>—</span>
                    )}
                  </div>
                )}
                {numSemanas >= 2 && (
                  <div style={{ opacity: semanaPassadaDias ? 1 : 0.3 }}>
                    <span className="upper block mb-2" style={{ color: 'var(--color-fg-muted)' }}>Passada</span>
                    {scorePassada ? (
                      <>
                        <span className="mono text-2xl block" style={{ color: 'var(--color-fg)' }}>{scorePassada.media}</span>
                        <span className="mono text-xs" style={{ color: 'var(--color-fg-muted)' }}>score</span>
                        <span className="block mono text-xs mt-1" style={{ color: 'var(--color-moon)' }}>{formatarDuracao(duracaoPassada)}/noite</span>
                      </>
                    ) : (
                      <span className="mono text-xs" style={{ color: 'var(--color-fg-dim)' }}>—</span>
                    )}
                  </div>
                )}
                <div>
                  <span className="upper block mb-2" style={{ color: 'var(--color-moon)' }}>Atual</span>
                  <span className="mono text-2xl block" style={{ color: 'var(--color-fg)' }}>{semanaAtualScore.media}</span>
                  <span className="mono text-xs" style={{ color: 'var(--color-fg-muted)' }}>score</span>
                  <span className="block mono text-xs mt-1" style={{ color: 'var(--color-moon)' }}>{formatarDuracao(calcularMediaDuracao(dias))}/noite</span>
                </div>
              </div>
              {scorePassada && (
                <div className="mt-6 pt-4 border-t text-center" style={{ borderColor: 'var(--color-line-soft)' }}>
                  {semanaAtualScore.media > scorePassada.media ? (
                    <span className="text-xs" style={{ color: 'var(--color-good)' }}>↑ Melhora de {semanaAtualScore.media - scorePassada.media} pontos em relação à semana passada</span>
                  ) : semanaAtualScore.media < scorePassada.media ? (
                    <span className="text-xs" style={{ color: 'var(--color-bad)' }}>↓ Queda de {scorePassada.media - semanaAtualScore.media} pontos em relação à semana passada</span>
                  ) : (
                    <span className="text-xs" style={{ color: 'var(--color-fg-muted)' }}>→ Score estável em relação à semana passada</span>
                  )}
                </div>
              )}
              <p className="mt-4 text-[10px] italic" style={{ color: 'var(--color-fg-dim)' }}>
                Dados de semanas anteriores são estimativas baseadas na comparação informada. O score geral ({scoreSemanal.media}/100) considera todos os {totalDias} dias combinados.
              </p>
            </div>
          </>
        )}

        {/* Narrative and Recommendations */}
        <SectionHeader num={temSemanasAnteriores ? '04' : '03'} title="Resumo & recomendações" sub="Leitura editorial dos seus dados e sugestões práticas." />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Narrative */}
          <div className="card-flat">
            <div className="upper mb-4 flex items-center gap-2" style={{ color: 'var(--color-moon)' }}>
              <MoonSmallIcon size={12} color="var(--color-moon)" /> Resumo {totalDias > 7 ? `· ${totalDias} dias` : 'da semana'}
            </div>
            <p style={{ fontSize: 17, lineHeight: 1.65, color: 'var(--color-fg-soft)', margin: 0 }}>
              {periodoNarrativa}, você dormiu em média
              <span className="serif" style={{ color: 'var(--color-fg)', fontSize: 19 }}> {formatarDuracao(mediaDuracao)} </span>
              por noite. Seu score médio foi de
              <span className="serif" style={{ color: 'var(--color-fg)', fontSize: 19 }}> {scoreSemanal.media}/100</span>,
              classificado como <em className="serif-i" style={{ color: 'var(--color-fg)' }}>{scoreLabel}</em>.
            </p>
            <hr style={{ height: 1, background: 'var(--color-line-soft)', border: 0, margin: '24px 0' }} />
            <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--color-fg-soft)', margin: 0 }}>
              {regularidade.feedback}
              {fatorNegativo && <> O principal fator que influenciou foi <strong style={{ color: 'var(--color-fg)' }}>{fatorNegativo}</strong>.</>}
              {totalDias > 7 && <> A análise contemplou <strong style={{ color: 'var(--color-fg)' }}>{totalDias} dias</strong> de dados, oferecendo uma visão mais robusta do seu padrão.</>}
            </p>
          </div>

          {/* Recommendations */}
          <div className="card-flat">
            <div className="upper mb-4 flex items-center gap-2" style={{ color: 'var(--color-sunrise)' }}>
              <SunIcon size={12} /> Recomendações
            </div>
            {recomendacoes.length > 0 ? recomendacoes.map((r, i) => (
              <div key={i} className="rec">
                <span className="mono" style={{ fontSize: 11, color: 'var(--color-fg-muted)', paddingTop: 2 }}>R{(i + 1).toString().padStart(2, '0')}</span>
                <p style={{ margin: 0, lineHeight: 1.6, color: 'var(--color-fg-soft)' }}>{r}</p>
              </div>
            )) : (
              <p style={{ fontSize: 14, color: 'var(--color-fg-soft)', lineHeight: 1.6 }}>
                Sua rotina está equilibrada. Mantenha a regularidade e considere expor-se à luz natural pela manhã para reforçar o ritmo circadiano.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-24 pt-8 border-t flex items-center justify-between flex-wrap gap-4" style={{ borderColor: 'var(--color-line-soft)' }}>
          <div className="flex gap-3">
            <button className="btn btn-primary" onClick={onVoltar} style={{ fontSize: 14 }}>
              <ArrowLeft size={12} /> Voltar e ajustar
            </button>
            <button className="btn btn-ghost" onClick={onLimpar} style={{ fontSize: 14 }}>Recomeçar do zero</button>
          </div>
          <span className="serif-i" style={{ color: 'var(--color-fg-muted)', fontSize: 13 }}>
            Análise educativa — não substitui avaliação profissional.
          </span>
        </div>
      </div>
    </div>
  )
}

function SectionHeader({ num, title, sub }) {
  return (
    <div className="grid grid-cols-[auto_1fr_auto] gap-6 items-end mb-8 pb-4 border-b" style={{ borderColor: 'var(--color-line-soft)' }}>
      <span className="mono" style={{ color: 'var(--color-fg-muted)', fontSize: 11, letterSpacing: '0.16em' }}>S/{num}</span>
      <div>
        <h2 className="serif" style={{ fontSize: 36, margin: 0, letterSpacing: '-0.015em', lineHeight: 1.1 }}>{title}</h2>
        <p style={{ color: 'var(--color-fg-muted)', fontSize: 13, margin: '8px 0 0' }}>{sub}</p>
      </div>
      <span className="mono" style={{ color: 'var(--color-fg-dim)', fontSize: 11, letterSpacing: '0.16em' }}>↓</span>
    </div>
  )
}

function MetricTile({ label, value, unit, sub, color, isText }) {
  return (
    <div className="metric">
      <div className="flex items-center justify-between">
        <span className="mono" style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-fg-muted)' }}>{label}</span>
        <span className="inline-block rounded-full" style={{ width: 6, height: 6, background: color }} />
      </div>
      <div className="serif" style={{
        color: isText ? 'var(--color-fg)' : color,
        fontSize: isText ? 26 : 56,
        lineHeight: isText ? 1.15 : 0.95,
        marginTop: isText ? 18 : 12,
        letterSpacing: isText ? '-0.005em' : '-0.02em',
      }}>
        {value}{unit && <span className="mono" style={{ fontSize: isText ? 14 : 18, color: 'var(--color-fg-muted)', marginLeft: 4 }}>{unit}</span>}
      </div>
      <div style={{ fontSize: 12, color: 'var(--color-fg-muted)', marginTop: 6 }}>{sub}</div>
    </div>
  )
}
