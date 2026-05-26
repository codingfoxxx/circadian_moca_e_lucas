import { BrandMark, ArrowRight, LockIcon, SunIcon, MoonSmallIcon } from './Icons'

export default function TelaInicial({ onComecar }) {
  return (
    <div className="min-h-screen relative">
      {/* Decorative gradients */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(60% 50% at 80% 12%, rgba(169,166,232,0.18) 0%, transparent 65%), radial-gradient(40% 35% at 12% 88%, rgba(232,184,106,0.10) 0%, transparent 60%)',
        }}
      />

      <div className="relative max-w-[1280px] mx-auto px-12 max-[720px]:px-6" style={{ paddingTop: 24 }}>
        {/* Top bar */}
        <div className="flex items-center justify-between py-[18px]">
          <div className="flex items-center gap-3">
            <BrandMark size={32} />
            <span className="serif text-[22px]">Circadia</span>
          </div>
          <div className="flex items-center gap-7">
            <span className="mono text-[11px]" style={{ color: 'var(--color-fg-muted)', letterSpacing: '0.12em' }}>PT-BR</span>
            <span className="mono text-[11px]" style={{ color: 'var(--color-fg-muted)', letterSpacing: '0.12em' }}>V.2026.05</span>
            <a className="text-[13px]" style={{ color: 'var(--color-fg-soft)', padding: '8px 0' }} href="#metodo">Método ↘</a>
          </div>
        </div>

        {/* Hero grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-16 mt-20 items-center">
          {/* Left column */}
          <div>
            <div className="upper flex items-center gap-3 mb-7" style={{ color: 'var(--color-moon)' }}>
              <span className="inline-block w-6 h-px" style={{ background: 'var(--color-moon)' }} />
              ANÁLISE CIRCADIANA · 7 DIAS
            </div>
            <h1 className="serif animate-fade-in-1" style={{ fontSize: 'clamp(48px, 7vw, 96px)', lineHeight: 0.98, margin: 0, letterSpacing: '-0.025em' }}>
              Entenda sua<br />
              <span className="serif-i" style={{ color: 'var(--color-moon)' }}>rotina de sono</span><br />
              em poucos minutos.
            </h1>
            <p className="animate-fade-in-2" style={{ fontSize: 18, lineHeight: 1.55, color: 'var(--color-fg-soft)', maxWidth: 520, marginTop: 36 }}>
              Preencha os horários em que você dormiu e acordou durante a semana.
              Em segundos, receba uma análise da sua <em className="serif-i" style={{ color: 'var(--color-fg)' }}>duração, regularidade</em> e <em className="serif-i" style={{ color: 'var(--color-fg)' }}>qualidade</em> — junto de uma projeção para os próximos três meses.
            </p>
            <div className="animate-fade-in-3 flex items-center gap-5 flex-wrap" style={{ marginTop: 48 }}>
              <button onClick={onComecar} className="btn btn-primary" style={{ padding: '18px 28px', fontSize: 15 }}>
                Começar análise
                <ArrowRight size={14} />
              </button>
              <div className="flex items-center gap-2.5" style={{ color: 'var(--color-fg-soft)', fontSize: 13 }}>
                <LockIcon size={14} />
                <span>Dados processados <em className="serif-i">apenas no seu navegador</em>.</span>
              </div>
            </div>

            {/* Bullet metrics */}
            <div className="animate-fade-in-4 grid grid-cols-3 border-t" style={{ marginTop: 80, borderColor: 'var(--color-line-soft)' }}>
              {[
                { k: '4 min', v: 'Preenchimento médio' },
                { k: '8 dimensões', v: 'Métricas analisadas' },
                { k: '0 dados', v: 'Saem do seu navegador' },
              ].map((m, i) => (
                <div key={i} className="py-6" style={{ borderLeft: i === 0 ? 'none' : '1px solid var(--color-line-soft)', paddingLeft: i === 0 ? 0 : 24 }}>
                  <div className="serif" style={{ fontSize: 32, letterSpacing: '-0.02em' }}>{m.k}</div>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--color-fg-muted)', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 4 }}>{m.v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column: large moon + clock */}
          <div className="animate-fade-in-2 relative hidden lg:flex items-center justify-center" style={{ minHeight: 540 }}>
            <HeroVisual />
          </div>
        </div>

        {/* Footer methodology */}
        <div id="metodo" style={{ marginTop: 140, paddingBottom: 80 }}>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-16 border-t pt-16" style={{ borderColor: 'var(--color-line-soft)' }}>
            <div>
              <div className="upper mb-4" style={{ color: 'var(--color-fg-muted)' }}>O método</div>
              <h2 className="serif" style={{ fontSize: 44, lineHeight: 1.05, margin: 0, letterSpacing: '-0.02em' }}>
                Três<br /><span className="serif-i" style={{ color: 'var(--color-sunrise)' }}>dimensões</span><br />medidas.
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {[
                { n: '01', t: 'Duração', d: 'Média de horas dormidas por noite, ajustada à recomendação 7–9h.' },
                { n: '02', t: 'Regularidade', d: 'Variação dos horários ao longo da semana — quanto mais estável, melhor.' },
                { n: '03', t: 'Qualidade', d: 'Sua percepção subjetiva combinada à eficiência e fatores declarados.' },
              ].map(c => (
                <div key={c.n}>
                  <div className="mono" style={{ color: 'var(--color-fg-muted)', fontSize: 11, letterSpacing: '0.14em' }}>{c.n}</div>
                  <div className="serif" style={{ fontSize: 24, marginTop: 12, letterSpacing: '-0.01em' }}>{c.t}</div>
                  <p style={{ fontSize: 13.5, color: 'var(--color-fg-soft)', lineHeight: 1.6, marginTop: 8 }}>{c.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function HeroVisual() {
  return (
    <div className="relative" style={{ width: 480, height: 480 }}>
      {/* Outer dotted orbit, slowly rotating */}
      <svg viewBox="0 0 480 480" width="480" height="480" className="absolute inset-0" style={{ animation: 'rotateSlow 120s linear infinite' }}>
        <circle cx="240" cy="240" r="220" fill="none" stroke="#A9A6E8" strokeOpacity="0.25" strokeDasharray="1 6" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2
          const x = 240 + Math.cos(a) * 220
          const y = 240 + Math.sin(a) * 220
          return <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3 : 1.5} fill="#A9A6E8" fillOpacity={i % 3 === 0 ? 0.8 : 0.4} />
        })}
      </svg>
      {/* Second orbit with hour labels */}
      <svg viewBox="0 0 480 480" width="480" height="480" className="absolute inset-0">
        <circle cx="240" cy="240" r="170" fill="none" stroke="#F2EBDA" strokeOpacity="0.1" />
        {[0, 3, 6, 9, 12, 15, 18, 21].map(h => {
          const ang = ((h / 24) * Math.PI * 2) - Math.PI / 2
          const x = 240 + Math.cos(ang) * 195
          const y = 240 + Math.sin(ang) * 195
          return <text key={h} x={x} y={y + 3} textAnchor="middle" fontFamily="JetBrains Mono" fontSize="10" fill="#5C5749" letterSpacing="0.1em">{h.toString().padStart(2, '0')}H</text>
        })}
        {/* Sleep window arc */}
        {(() => {
          const sH = 23.5, eH = 30.5
          const a = (h) => ((h / 24) * Math.PI * 2) - Math.PI / 2
          const r = 170
          const x1 = 240 + r * Math.cos(a(sH)), y1 = 240 + r * Math.sin(a(sH))
          const x2 = 240 + r * Math.cos(a(eH)), y2 = 240 + r * Math.sin(a(eH))
          return <path d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`} fill="none" stroke="#A9A6E8" strokeWidth="3" strokeLinecap="round" />
        })()}
        {/* Sun marker */}
        {(() => {
          const a = ((6.5 / 24) * Math.PI * 2) - Math.PI / 2
          const sx = 240 + 170 * Math.cos(a) - 10
          const sy = 240 + 170 * Math.sin(a) - 10
          return <g transform={`translate(${sx}, ${sy})`}><SunIcon size={20} color="#E8B86A" /></g>
        })()}
      </svg>

      {/* Center moon */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div style={{
          width: 220, height: 220, borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, #F2EBDA 0%, #D7CFB8 45%, #8985C7 100%)',
          boxShadow: '0 0 80px -10px rgba(169,166,232,0.35), inset -30px -20px 60px rgba(0,0,0,0.4)',
          position: 'relative',
        }}>
          <div className="absolute rounded-full" style={{ top: 60, left: 50, width: 30, height: 30, background: 'rgba(58,56,86,0.25)' }} />
          <div className="absolute rounded-full" style={{ top: 95, left: 110, width: 18, height: 18, background: 'rgba(58,56,86,0.2)' }} />
          <div className="absolute rounded-full" style={{ top: 140, left: 70, width: 22, height: 22, background: 'rgba(58,56,86,0.22)' }} />
          <div className="absolute rounded-full" style={{ top: 50, left: 130, width: 12, height: 12, background: 'rgba(58,56,86,0.18)' }} />
        </div>
      </div>

      {/* Floating data pills */}
      <div className="absolute" style={{ top: 30, right: 10 }}>
        <DataPill k="DURAÇÃO" v="7h12" color="#A9A6E8" />
      </div>
      <div className="absolute" style={{ bottom: 50, left: -10 }}>
        <DataPill k="ACORDOU" v="06:30" color="#E8B86A" />
      </div>
      <div className="absolute" style={{ bottom: 130, right: -20 }}>
        <DataPill k="SCORE" v="82" color="#8FB996" />
      </div>
    </div>
  )
}

function DataPill({ k, v, color }) {
  return (
    <div style={{
      background: 'var(--color-bg-2)', border: '1px solid var(--color-line)', borderRadius: 14, padding: '10px 14px',
      minWidth: 110, backdropFilter: 'blur(4px)',
    }}>
      <div className="mono" style={{ fontSize: 9, color: 'var(--color-fg-muted)', letterSpacing: '0.14em' }}>{k}</div>
      <div className="flex items-baseline gap-2" style={{ marginTop: 4 }}>
        <span className="inline-block rounded-full" style={{ width: 6, height: 6, background: color }} />
        <span className="serif" style={{ fontSize: 22, letterSpacing: '-0.01em', color: 'var(--color-fg)' }}>{v}</span>
      </div>
    </div>
  )
}
