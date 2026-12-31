import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { inr } from '../lib/format'
import type { RiskLevel, StageStatus } from '../types'

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const symbols: Record<string, string> = { dashboard: '▦', projects: '◫', cases: '⌘', map: '⌖', workflow: '⇄', bell: '◉', money: '₹', rr: '⌂', field: '⌖', documents: '▤', analytics: '◔', risk: '⚠', reports: '▥', integrations: '↯', audit: '◷', admin: '⚙', settings: '⚙', help: '?', search: '⌕', plus: '+', close: '×', chevron: '›', download: '⇩', upload: '⇧', check: '✓', filter: '≡', more: '•••', arrow: '→', reset: '↻', globe: '◎', lock: '▣', user: '●' }
  return <span className="icon" style={{ width: size, fontSize: size }} aria-hidden="true">{symbols[name] ?? '•'}</span>
}

export function Button({ children, variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{children}</button>
}

export function StatusBadge({ value }: { value: string }) {
  const normalized = value.toLowerCase().replace(/\s/g, '-')
  const tone = normalized.includes('critical') || normalized.includes('rejected') || normalized.includes('disputed') || normalized.includes('delayed') || normalized.includes('blocked') || normalized.includes('failed') ? 'red'
    : normalized.includes('high') || normalized.includes('pending') || normalized.includes('part') || normalized.includes('medium') || normalized.includes('review') ? 'amber'
      : normalized.includes('completed') || normalized.includes('approved') || normalized.includes('paid') || normalized.includes('on-track') || normalized.includes('verified') || normalized.includes('active') ? 'green' : 'blue'
  return <span className={`status status-${tone}`}><span className="status-dot" />{value}</span>
}

export function RiskBadge({ risk, score }: { risk: RiskLevel; score?: number }) { return <span className={`risk risk-${risk.toLowerCase()}`}>{score !== undefined && <b>{score}</b>}{risk}</span> }

export function MetricCard({ label, value, trend, tone = 'blue', sub }: { label: string; value: string | number; trend?: string; tone?: 'blue' | 'green' | 'amber' | 'red'; sub?: string }) {
  return <article className="metric-card"><div className={`metric-mark metric-${tone}`} /><p>{label}</p><strong>{value}</strong>{trend && <span className={trend.startsWith('+') ? 'positive' : trend.startsWith('−') ? 'negative' : 'muted'}>{trend}</span>}{sub && <small>{sub}</small>}</article>
}

export function Card({ title, action, children, className = '', subtitle }: { title?: string; action?: ReactNode; children: ReactNode; className?: string; subtitle?: string }) {
  return <section className={`card ${className}`}>{(title || action) && <header className="card-head"><div>{title && <h3>{title}</h3>}{subtitle && <p>{subtitle}</p>}</div>{action}</header>}{children}</section>
}

export function Progress({ value, tone = 'blue', label }: { value: number; tone?: 'blue' | 'green' | 'amber' | 'red'; label?: string }) {
  return <div className="progress-wrap">{label && <span>{label}</span>}<div className="progress"><i className={`progress-${tone}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div><b>{value}%</b></div>
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) { return <div className="empty"><div className="empty-icon">⌕</div><h3>{title}</h3><p>{body}</p>{action}</div> }
export function Money({ value }: { value: number }) { return <>{inr(value)}</> }
export function LoadingScreen() { return <div className="loading-screen"><div className="crest">▦</div><strong>Loading NLAMS</strong><span>Preparing the secure demo workspace…</span><div className="loader" /></div> }

export function Modal({ open, title, children, onClose }: { open: boolean; title: string; children: ReactNode; onClose: () => void }) {
  if (!open) return null
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><div className="modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={event => event.stopPropagation()}><header><h2>{title}</h2><Button variant="ghost" onClick={onClose} aria-label="Close dialog"><Icon name="close" /></Button></header>{children}</div></div>
}
export const stageTone = (status: StageStatus) => status === 'Completed' ? 'green' : status === 'Active' ? 'blue' : status === 'Blocked' || status === 'Rejected' ? 'red' : 'slate'
