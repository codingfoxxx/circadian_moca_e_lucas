import { useState, useEffect, useCallback } from 'react'
import { MoonSmallIcon, SunIcon, ClockIcon, FaceSet, QUALITIES } from './Icons'
import { calcularDuracao, formatarDuracao } from '../calculos'

const DIAS_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
const HORARIOS_DORMIR = ['22:00', '22:30', '23:00', '23:30', '00:00', '00:30', '01:00', '01:30', '02:00']
const HORARIOS_ACORDAR = ['05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00']
const FATORES = ['cafeína', 'telas', 'estresse', 'barulho', 'álcool', 'calor', 'luz']

export default function CardDia({ indice, dados, onChange }) {
  const dia = DIAS_SEMANA[indice]
  const [expandido, setExpandido] = useState(false)

  const atualizar = (campo, valor) => {
    onChange(indice, { ...dados, [campo]: valor })
  }

  const toggleFator = (fator) => {
    const fatores = dados.fatores || []
    if (fatores.includes(fator)) {
      atualizar('fatores', fatores.filter(f => f !== fator))
    } else {
      atualizar('fatores', [...fatores, fator])
    }
  }

  const preenchido = dados.horarioDormir && dados.horarioAcordar
  const duracao = preenchido ? calcularDuracao(dados.horarioDormir, dados.horarioAcordar) : null
  const numDia = String(indice + 1).padStart(2, '0')

  return (
    <div className="card" style={{ padding: 0, borderColor: preenchido ? 'var(--color-line)' : 'var(--color-line-soft)' }}>
      {/* Header strip */}
      <div className="flex items-center justify-between" style={{ padding: '18px 24px 14px', borderBottom: '1px solid var(--color-line-soft)' }}>
        <div className="flex items-center gap-3.5">
          <span className="mono" style={{ fontSize: 11, color: 'var(--color-fg-muted)', letterSpacing: '0.16em' }}>D{numDia}</span>
          <span className="serif" style={{ fontSize: 22, letterSpacing: '-0.01em' }}>{dia}</span>
        </div>
        {duracao ? (
          <span className="pill" style={{ background: 'var(--color-bg-3)', color: 'var(--color-moon)', border: '1px solid var(--color-moon-soft)' }}>
            <span className="inline-block rounded-full" style={{ width: 6, height: 6, background: 'var(--color-moon)' }} />
            {dados.horarioDormir} → {dados.horarioAcordar} · {formatarDuracao(duracao)}
          </span>
        ) : (
          <span className="pill" style={{ background: 'transparent', color: 'var(--color-fg-muted)', border: '1px solid var(--color-line)' }}>
            VAZIO
          </span>
        )}
      </div>

      {/* Two time columns side by side */}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <TimeColumn
          label="Dormiu"
          icon={<MoonSmallIcon size={14} color="#A9A6E8" />}
          value={dados.horarioDormir}
          slots={HORARIOS_DORMIR}
          kind="moon"
          onChange={(v) => atualizar('horarioDormir', v)}
        />
        <TimeColumn
          label="Acordou"
          icon={<SunIcon size={14} color="#E8B86A" />}
          value={dados.horarioAcordar}
          slots={HORARIOS_ACORDAR}
          kind="sunrise"
          onChange={(v) => atualizar('horarioAcordar', v)}
          borderLeft
        />
      </div>

      {/* Quality row */}
      <div style={{ padding: '20px 24px', borderTop: '1px solid var(--color-line-soft)' }}>
        <div className="upper mb-3" style={{ color: 'var(--color-fg-muted)' }}>Como dormiu?</div>
        <div className="grid grid-cols-5 gap-2">
          {QUALITIES.map(q => {
            const selected = dados.qualidade === q.key
            return (
              <button
                key={q.key}
                className={'face' + (selected ? ' selected' : '')}
                onClick={() => atualizar('qualidade', q.key === dados.qualidade ? 0 : q.key)}
                style={{ width: '100%', flexDirection: 'column', gap: 6, padding: '10px 0', height: 'auto' }}
              >
                {FaceSet[q.key](selected ? q.color : '#807A6C')}
                <span className="mono" style={{ fontSize: 9, letterSpacing: '0.08em', color: selected ? 'var(--color-fg)' : 'var(--color-fg-muted)' }}>
                  {q.label.toUpperCase()}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Expand details */}
      <button
        onClick={() => setExpandido(!expandido)}
        style={{
          width: '100%', background: 'transparent', border: 0,
          borderTop: '1px solid var(--color-line-soft)', padding: '12px 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          color: 'var(--color-fg-muted)', fontSize: 12, fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
          letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer',
        }}
      >
        <span>Mais detalhes</span>
        <span style={{ transform: expandido ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }}>↓</span>
      </button>
      {expandido && (
        <div style={{ padding: '0 24px 24px' }}>
          <div className="upper mb-2.5" style={{ color: 'var(--color-fg-muted)' }}>Fatores</div>
          <div className="flex gap-2 flex-wrap mb-5">
            {FATORES.map(f => {
              const on = (dados.fatores || []).includes(f)
              return (
                <button
                  key={f}
                  onClick={() => toggleFator(f)}
                  className="pill"
                  style={{
                    background: on ? 'var(--color-bg-3)' : 'transparent',
                    border: '1px solid ' + (on ? 'var(--color-moon-soft)' : 'var(--color-line)'),
                    color: on ? 'var(--color-moon)' : 'var(--color-fg-muted)',
                    cursor: 'pointer', textTransform: 'lowercase', padding: '5px 10px',
                  }}
                >{f}</button>
              )
            })}
          </div>

          {/* Acordou durante a noite */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs" style={{ color: 'var(--color-fg-soft)' }}>Acordou durante a noite?</span>
            <button
              type="button"
              onClick={() => atualizar('acordouNoite', !dados.acordouNoite)}
              className="relative w-10 h-5 rounded-full transition-colors cursor-pointer"
              style={{ background: dados.acordouNoite ? 'var(--color-moon)' : 'var(--color-bg-3)', border: 0 }}
            >
              <span
                className="absolute top-0.5 w-4 h-4 rounded-full shadow transition-transform"
                style={{
                  background: 'var(--color-fg)',
                  transform: dados.acordouNoite ? 'translateX(20px)' : 'translateX(2px)',
                }}
              />
            </button>
          </div>
          {dados.acordouNoite && (
            <div className="pl-3 border-l-2 ml-1 mb-4" style={{ borderColor: 'var(--color-moon-soft)' }}>
              <label className="block text-xs mb-1" style={{ color: 'var(--color-fg-muted)' }}>Quantas vezes?</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n} type="button"
                    onClick={() => atualizar('despertares', n)}
                    className="w-7 h-7 rounded-md text-xs mono cursor-pointer transition-all"
                    style={{
                      background: dados.despertares === n ? 'var(--color-moon)' : 'var(--color-bg-3)',
                      color: dados.despertares === n ? 'var(--color-bg)' : 'var(--color-fg-muted)',
                      border: 0,
                    }}
                  >{n}</button>
                ))}
              </div>
            </div>
          )}

          {/* Cafeina */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs" style={{ color: 'var(--color-fg-soft)' }}>Usou cafeína?</span>
            <button
              type="button"
              onClick={() => atualizar('usouCafeina', !dados.usouCafeina)}
              className="relative w-10 h-5 rounded-full transition-colors cursor-pointer"
              style={{ background: dados.usouCafeina ? 'var(--color-sunrise)' : 'var(--color-bg-3)', border: 0 }}
            >
              <span
                className="absolute top-0.5 w-4 h-4 rounded-full shadow transition-transform"
                style={{
                  background: 'var(--color-fg)',
                  transform: dados.usouCafeina ? 'translateX(20px)' : 'translateX(2px)',
                }}
              />
            </button>
          </div>
          {dados.usouCafeina && (
            <div className="pl-3 border-l-2 ml-1 mb-4" style={{ borderColor: 'var(--color-sunrise-soft)' }}>
              <label className="block text-xs mb-1" style={{ color: 'var(--color-fg-muted)' }}>Horário da cafeína</label>
              <input
                type="time"
                value={dados.horarioCafeina}
                onChange={e => atualizar('horarioCafeina', e.target.value)}
                className="time-input-big"
                style={{ fontSize: '18px' }}
              />
            </div>
          )}

          {/* Plantao */}
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: 'var(--color-fg-soft)' }}>Plantão?</span>
            <button
              type="button"
              onClick={() => atualizar('plantao', !dados.plantao)}
              className="relative w-10 h-5 rounded-full transition-colors cursor-pointer"
              style={{ background: dados.plantao ? 'var(--color-warn)' : 'var(--color-bg-3)', border: 0 }}
            >
              <span
                className="absolute top-0.5 w-4 h-4 rounded-full shadow transition-transform"
                style={{
                  background: 'var(--color-fg)',
                  transform: dados.plantao ? 'translateX(20px)' : 'translateX(2px)',
                }}
              />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function TimeColumn({ label, icon, value, slots, kind, onChange, borderLeft }) {
  const [picking, setPicking] = useState(false)
  const isCustom = value && !slots.includes(value)
  const accent = kind === 'moon' ? 'var(--color-moon)' : 'var(--color-sunrise)'

  return (
    <div style={{ padding: '20px 24px', borderLeft: borderLeft ? '1px solid var(--color-line-soft)' : 'none' }}>
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          {icon}
          <span className="upper" style={{ color: 'var(--color-fg-muted)' }}>{label} às</span>
        </div>
        <button
          onClick={() => setPicking(p => !p)}
          title="Definir horário exato"
          className="mono"
          style={{
            background: picking || isCustom ? 'var(--color-bg-3)' : 'transparent',
            border: '1px solid ' + (picking || isCustom ? accent : 'var(--color-line)'),
            color: picking || isCustom ? accent : 'var(--color-fg-muted)',
            borderRadius: 999, padding: '4px 8px',
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer',
            transition: 'all 150ms ease',
          }}
        >
          <ClockIcon size={11} color="currentColor" />
          {isCustom ? 'exato' : 'outro'}
        </button>
      </div>
      <div className="flex items-baseline gap-2 mb-3.5">
        <span className="mono" style={{ fontSize: 32, letterSpacing: '0.04em', color: value ? (isCustom ? accent : 'var(--color-fg)') : 'var(--color-fg-dim)' }}>
          {value || '——:——'}
        </span>
      </div>
      {picking && (
        <PrecisePicker
          value={value}
          accent={accent}
          onChange={(v) => onChange(v)}
          onClose={() => setPicking(false)}
        />
      )}
      <div className="grid grid-cols-5 gap-1" style={{ gridTemplateColumns: 'repeat(5, minmax(0,1fr))' }}>
        {slots.map(s => (
          <button
            key={s}
            onClick={() => { onChange(s); setPicking(false) }}
            className={'slot' + (value === s ? ' selected ' + kind : '')}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}

function PrecisePicker({ value, accent, onChange, onClose }) {
  const [h, m] = (value && value.includes(':') ? value : '00:00').split(':').map(Number)
  const [hour, setHour] = useState(Number.isFinite(h) ? h : 0)
  const [min, setMin] = useState(Number.isFinite(m) ? m : 0)

  useEffect(() => {
    if (value && value.includes(':')) {
      const [nh, nm] = value.split(':').map(Number)
      if (Number.isFinite(nh)) setHour(nh)
      if (Number.isFinite(nm)) setMin(nm)
    }
  }, [value])

  const apply = useCallback((nh, nm) => {
    const hh = ((nh % 24) + 24) % 24
    const mm = ((nm % 60) + 60) % 60
    setHour(hh)
    setMin(mm)
    onChange(`${hh.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}`)
  }, [onChange])

  const pad = (n) => n.toString().padStart(2, '0')

  return (
    <div className="flex items-center gap-2.5 mb-3.5" style={{
      padding: 12, borderRadius: 12,
      border: '1px solid var(--color-line)', background: 'var(--color-bg-3)',
    }}>
      <Stepper value={hour} pad={pad} accent={accent} onStep={(d) => apply(hour + d, min)} onSet={(v) => apply(v, min)} />
      <span className="mono" style={{ fontSize: 22, color: 'var(--color-fg-muted)' }}>:</span>
      <Stepper value={min} pad={pad} accent={accent} step={5} onStep={(d) => apply(hour, min + d)} onSet={(v) => apply(hour, v)} />
      <div style={{ flex: 1 }} />
      <button
        onClick={onClose}
        className="mono"
        style={{
          background: 'transparent', border: '1px solid var(--color-line)',
          color: 'var(--color-fg-soft)', borderRadius: 999, padding: '6px 12px',
          fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer',
        }}
      >OK</button>
    </div>
  )
}

function Stepper({ value, pad, accent, step = 1, onStep, onSet }) {
  const btnStyle = {
    width: 22, height: 22, borderRadius: 6,
    background: 'transparent', border: '1px solid var(--color-line)',
    color: 'var(--color-fg-soft)', fontFamily: '"JetBrains Mono", monospace',
    fontSize: 12, lineHeight: 1, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  }
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex flex-col gap-0.5">
        <button style={btnStyle} onClick={() => onStep(+step)}>▲</button>
        <button style={btnStyle} onClick={() => onStep(-step)}>▼</button>
      </div>
      <input
        type="text"
        inputMode="numeric"
        value={pad(value)}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^0-9]/g, '').slice(-2)
          const n = parseInt(raw || '0', 10)
          if (n >= 0 && n <= (step === 1 ? 23 : 59)) onSet(n)
          else if (raw === '') onSet(0)
        }}
        className="mono"
        style={{
          width: 52, background: 'var(--color-bg-2)', border: '1px solid var(--color-line)',
          color: accent, fontSize: 22, letterSpacing: '0.04em', textAlign: 'center',
          padding: '6px 0', borderRadius: 8, outline: 'none',
        }}
      />
    </div>
  )
}
