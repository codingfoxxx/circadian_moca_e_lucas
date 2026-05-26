import { BrandMark, ArrowLeft, ArrowRight } from './Icons'
import CardDia from './CardDia'
import { exemploSonoBom, exemploSonoRuim } from '../dados-exemplo'
import { diasValidos, calcularMediaDuracao, formatarDuracao } from '../calculos'

const DIA_VAZIO = {
  horarioDormir: '',
  horarioAcordar: '',
  qualidade: 0,
  acordouNoite: false,
  despertares: 0,
  usouCafeina: false,
  horarioCafeina: '',
  plantao: false,
  fatores: [],
  observacoes: '',
}

export function criarDiasVazios() {
  return Array(7).fill(null).map(() => ({ ...DIA_VAZIO }))
}

export default function FormularioDias({ dias, setDias, semanasAnteriores, setSemanasAnteriores, onGerarAnalise, onVoltar }) {
  const handleChange = (indice, novosDados) => {
    const novosDias = [...dias]
    novosDias[indice] = novosDados
    setDias(novosDias)
  }

  const preencherExemplo = (tipo) => {
    setDias(tipo === 'bom' ? [...exemploSonoBom] : [...exemploSonoRuim])
  }

  const limpar = () => {
    setDias(criarDiasVazios())
  }

  const validos = diasValidos(dias)
  const mediaDuracao = calcularMediaDuracao(dias)
  const totalDormido = validos.length > 0 ? mediaDuracao * validos.length : 0

  return (
    <div className="min-h-screen">
      {/* Top nav */}
      <div className="nav">
        <div className="max-w-[1280px] mx-auto px-12 max-[720px]:px-6 flex items-center justify-between py-[18px]">
          <div className="flex items-center gap-6">
            <button className="text-[13px] flex items-center gap-2" style={{ color: 'var(--color-fg-soft)', background: 'none', border: 0, padding: '8px 0', cursor: 'pointer' }} onClick={onVoltar}>
              <ArrowLeft size={12} /> Voltar
            </button>
            <div className="flex items-center gap-3">
              <BrandMark size={24} />
              <span className="serif text-[18px]">Circadia</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="mono text-[11px]" style={{ color: 'var(--color-fg-muted)', letterSpacing: '0.14em' }}>
              {validos.length}/7 DIAS PREENCHIDOS
            </span>
            <div style={{ width: 120, height: 4, background: 'var(--color-bg-3)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ width: `${(validos.length / 7) * 100}%`, height: '100%', background: 'var(--color-moon)', transition: 'width 300ms ease' }} />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-12 max-[720px]:px-6 pt-14 pb-20">
        {/* Section header */}
        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-12 mb-14">
          <div>
            <div className="upper mb-4" style={{ color: 'var(--color-moon)' }}>ETAPA 01 · PREENCHIMENTO</div>
            <h1 className="serif" style={{ fontSize: 'clamp(36px, 4.5vw, 56px)', lineHeight: 1.0, margin: 0, letterSpacing: '-0.02em' }}>
              Conte sobre sua <span className="serif-i" style={{ color: 'var(--color-moon)' }}>última semana</span>.
            </h1>
          </div>
          <div className="flex items-end">
            <p style={{ color: 'var(--color-fg-soft)', fontSize: 15, lineHeight: 1.6, margin: 0, maxWidth: 460 }}>
              Informe os horários em que dormiu e acordou em cada dia. Não é preciso preencher todos — quanto mais completo, mais precisa a análise.
            </p>
          </div>
        </div>

        {/* Day cards */}
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-5">
          {dias.map((dia, i) => (
            <CardDia key={i} indice={i} dados={dia} onChange={handleChange} />
          ))}
          {/* Summary card */}
          <SummaryCard dias={dias} validos={validos} mediaDuracao={mediaDuracao} totalDormido={totalDormido} />
        </div>

        {/* Semanas anteriores */}
        {validos.length > 0 && (
          <div className="card-flat mt-5 animate-fade-in">
            <h3 className="serif text-xl mb-2" style={{ color: 'var(--color-fg)' }}>E nas semanas anteriores?</h3>
            <p className="text-xs mb-6" style={{ color: 'var(--color-fg-muted)' }}>
              Compare com a semana atual para enriquecer a análise com mais dados.
            </p>
            <div className="space-y-5">
              <SemanaAnteriorRow label="Semana passada" valor={semanasAnteriores.passada} onChange={(v) => setSemanasAnteriores({ ...semanasAnteriores, passada: v })} />
              <SemanaAnteriorRow label="Semana retrasada" valor={semanasAnteriores.retrasada} onChange={(v) => setSemanasAnteriores({ ...semanasAnteriores, retrasada: v })} />
            </div>
          </div>
        )}

        {/* Action row */}
        <div className="mt-12 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex gap-3 flex-wrap">
            <button className="btn btn-ghost" onClick={() => preencherExemplo('bom')} style={{ fontSize: 13 }}>
              <span className="inline-block rounded-full" style={{ width: 6, height: 6, background: 'var(--color-good)' }} />
              Exemplo: sono bom
            </button>
            <button className="btn btn-ghost" onClick={() => preencherExemplo('ruim')} style={{ fontSize: 13 }}>
              <span className="inline-block rounded-full" style={{ width: 6, height: 6, background: 'var(--color-bad)' }} />
              Exemplo: sono ruim
            </button>
            <button className="btn btn-ghost" onClick={limpar} style={{ fontSize: 13, color: 'var(--color-fg-muted)' }}>
              Limpar
            </button>
          </div>
          <button className="btn btn-primary" onClick={onGerarAnalise} style={{ padding: '18px 28px', fontSize: 15, opacity: validos.length < 1 ? 0.4 : 1 }} disabled={validos.length < 1}>
            Gerar análise do sono
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

function SummaryCard({ dias, validos, mediaDuracao, totalDormido }) {
  if (validos.length === 0) {
    return (
      <div className="card-flat flex items-center justify-center" style={{ gridColumn: '1 / -1', minHeight: 120, color: 'var(--color-fg-muted)', fontSize: 13, fontStyle: 'italic' }}>
        Preencha pelo menos um dia para ver o resumo aqui.
      </div>
    )
  }
  return (
    <div className="card-flat grid grid-cols-4 gap-8" style={{ gridColumn: '1 / -1', padding: '24px 28px' }}>
      <Stat label="Dias com dados" v={`${validos.length}/7`} />
      <Stat label="Duração média (estim.)" v={formatarDuracao(mediaDuracao)} />
      <Stat label="Total dormido" v={formatarDuracao(totalDormido)} />
      <Stat label="Análise" v="Pronta" pill />
    </div>
  )
}

function Stat({ label, v, pill }) {
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, color: 'var(--color-fg-muted)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>{label}</div>
      <div className="serif" style={{ fontSize: 28, letterSpacing: '-0.01em', marginTop: 6, color: pill ? 'var(--color-moon)' : 'var(--color-fg)' }}>{v}</div>
    </div>
  )
}

const OPCOES_SEMANA = [
  { key: 'muito_melhor', label: 'Muito melhor', color: '#8FB996' },
  { key: 'melhor', label: 'Melhor', color: '#A9A6E8' },
  { key: 'igual', label: 'Igual', color: 'var(--color-fg-muted)' },
  { key: 'pior', label: 'Pior', color: '#E8B86A' },
  { key: 'muito_pior', label: 'Muito pior', color: '#D87A6B' },
]

function SemanaAnteriorRow({ label, valor, onChange }) {
  return (
    <div>
      <span className="upper block mb-2" style={{ color: 'var(--color-fg-muted)' }}>{label}</span>
      <div className="flex flex-wrap gap-2">
        {OPCOES_SEMANA.map(({ key, label: lbl, color }) => {
          const selected = valor === key
          return (
            <button
              key={key} type="button"
              onClick={() => onChange(selected ? null : key)}
              className="pill cursor-pointer transition-all"
              style={{
                background: selected ? `${color}22` : 'var(--color-bg-3)',
                color: selected ? color : 'var(--color-fg-muted)',
                border: selected ? `1px solid ${color}44` : '1px solid var(--color-line)',
              }}
            >{lbl}</button>
          )
        })}
      </div>
    </div>
  )
}
