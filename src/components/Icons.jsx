import React from 'react'

// --- Brand ---

export function BrandMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="14" stroke="#A9A6E8" strokeOpacity="0.35" strokeDasharray="1 3" />
      <circle cx="16" cy="16" r="9" stroke="#F2EBDA" strokeOpacity="0.4" />
      <path d="M21 11a7 7 0 1 1-5.5 11.5A8 8 0 0 0 21 11z" fill="#F2EBDA" />
      <circle cx="16" cy="3.2" r="1" fill="#E8B86A" />
    </svg>
  )
}

// --- Decorative Moon (large, for hero) ---

export function MoonLarge({ size = 24, phase = 0.65, glow = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={glow ? { filter: 'drop-shadow(0 0 12px rgba(169,166,232,0.6))' } : undefined}>
      <defs>
        <radialGradient id="moonG" cx="0.35" cy="0.35" r="0.7">
          <stop offset="0%" stopColor="#F2EBDA" />
          <stop offset="55%" stopColor="#D7CFB8" />
          <stop offset="100%" stopColor="#A9A6E8" />
        </radialGradient>
        <mask id="moonMask">
          <rect width="32" height="32" fill="black" />
          <circle cx="16" cy="16" r="11.5" fill="white" />
          <ellipse cx={16 + (1 - phase) * 18} cy="16" rx="11" ry="11.5" fill="black" />
        </mask>
      </defs>
      <circle cx="16" cy="16" r="11.5" stroke="#A9A6E8" strokeOpacity="0.4" strokeWidth="0.5" />
      <rect width="32" height="32" fill="url(#moonG)" mask="url(#moonMask)" />
    </svg>
  )
}

// --- Small Icons ---

export function SunIcon({ size = 16, color = "#E8B86A" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="3" fill={color} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
        const a = (i * Math.PI) / 4
        const x1 = 8 + Math.cos(a) * 5
        const y1 = 8 + Math.sin(a) * 5
        const x2 = 8 + Math.cos(a) * 6.8
        const y2 = 8 + Math.sin(a) * 6.8
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      })}
    </svg>
  )
}

export function MoonSmallIcon({ size = 16, color = "#A9A6E8" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M11 2.5a5.5 5.5 0 1 0 2.5 7c-3 0.3-5.8-2.5-5.5-5.5 0 -.6 .3-1.1 .6-1.6 .8 -.4 1.6 -.4 2.4 0 z" fill={color} />
    </svg>
  )
}

export function ArrowRight({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ArrowLeft({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <path d="M12 7H2M6 3 2 7l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ClockIcon({ size = 14, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="5.5" stroke={color} strokeWidth="1.2" />
      <path d="M7 4v3l2 1.5" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function LockIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <rect x="2.5" y="6" width="9" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

// --- Generic Icons (kept for backward compat) ---

export function ChevronDown({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function ChevronUp({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m18 15-6-6-6 6" />
    </svg>
  )
}

export function Coffee({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
      <line x1="6" x2="6" y1="2" y2="4" />
      <line x1="10" x2="10" y1="2" y2="4" />
      <line x1="14" x2="14" y1="2" y2="4" />
    </svg>
  )
}

export function AlertTriangle({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" x2="12" y1="9" y2="13" />
      <line x1="12" x2="12.01" y1="17" y2="17" />
    </svg>
  )
}

// --- Face SVG Set for Quality (design style: takes color parameter) ---

export const FaceSet = {
  1: (color) => (
    <svg viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="11" stroke={color} strokeWidth="1.4" />
      <path d="M9 19c1.5-2 3-3 5-3s3.5 1 5 3" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M8 10l3 2m0-2-3 2M17 10l3 2m0-2-3 2" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  ),
  2: (color) => (
    <svg viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="11" stroke={color} strokeWidth="1.4" />
      <path d="M9 18.5c1.4-1.4 3-2 5-2s3.6.6 5 2" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="10" cy="12" r="1" fill={color} />
      <circle cx="18" cy="12" r="1" fill={color} />
    </svg>
  ),
  3: (color) => (
    <svg viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="11" stroke={color} strokeWidth="1.4" />
      <path d="M9.5 18h9" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="10" cy="12" r="1" fill={color} />
      <circle cx="18" cy="12" r="1" fill={color} />
    </svg>
  ),
  4: (color) => (
    <svg viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="11" stroke={color} strokeWidth="1.4" />
      <path d="M9 16c1.4 2 3.2 3 5 3s3.6-1 5-3" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="10" cy="12" r="1" fill={color} />
      <circle cx="18" cy="12" r="1" fill={color} />
    </svg>
  ),
  5: (color) => (
    <svg viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="11" stroke={color} strokeWidth="1.4" />
      <path d="M8 15c2 3 4 4.5 6 4.5s4-1.5 6-4.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" fill={color} fillOpacity="0.1" />
      <path d="M8 11l3-1m-3 1 3 1M17 11l3-1m-3 1 3 1" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  ),
}

export const QUALITIES = [
  { key: 1, label: 'Péssimo', color: '#D87A6B' },
  { key: 2, label: 'Ruim', color: '#D87A6B' },
  { key: 3, label: 'Regular', color: '#E8B86A' },
  { key: 4, label: 'Bom', color: '#8FB996' },
  { key: 5, label: 'Ótimo', color: '#8FB996' },
]
