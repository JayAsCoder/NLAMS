import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import type { Role } from '../types'
import { Button, Icon, Modal, StatusBadge } from './ui'

type NavItem = { label: string; route: string; icon: string; roles?: Role[] }
const allRoles: Role[] = ['National Administrator', 'Central Ministry Officer', 'State Officer', 'District Officer', 'Land Requiring Body', 'Field Officer', 'R&R Officer', 'Finance Officer', 'Auditor', 'Citizen/Public Viewer']
const internalRoles: Role[] = allRoles.filter(role => role !== 'Citizen/Public Viewer')
const caseRoles: Role[] = ['National Administrator', 'Central Ministry Officer', 'State Officer', 'District Officer', 'Land Requiring Body', 'Auditor']
const nav: NavItem[] = [
  { label: 'Dashboard', route: '/dashboard', icon: 'dashboard', roles: allRoles }, { label: 'Projects', route: '/projects', icon: 'projects', roles: allRoles }, { label: 'Acquisition Cases', route: '/acquisition-cases', icon: 'cases', roles: caseRoles },
  { label: 'GIS / Parcel Explorer', route: '/gis', icon: 'map', roles: allRoles }, { label: 'Workflow', route: '/workflow', icon: 'workflow', roles: caseRoles }, { label: 'Notifications', route: '/notifications', icon: 'bell', roles: internalRoles },
  { label: 'Compensation', route: '/compensation', icon: 'money', roles: ['National Administrator', 'Central Ministry Officer', 'State Officer', 'District Officer', 'Finance Officer', 'Auditor'] },
  { label: 'R&R', route: '/rr', icon: 'rr', roles: ['National Administrator', 'Central Ministry Officer', 'State Officer', 'District Officer', 'R&R Officer', 'Auditor'] },
  { label: 'Field Verification', route: '/field-verification', icon: 'field', roles: ['National Administrator', 'State Officer', 'District Officer', 'Field Officer', 'Auditor'] }, { label: 'Documents', route: '/documents', icon: 'documents', roles: internalRoles },
  { label: 'Analytics', route: '/analytics', icon: 'analytics', roles: ['National Administrator', 'Central Ministry Officer', 'State Officer', 'Auditor'] }, { label: 'Risk & Alerts', route: '/risk', icon: 'risk', roles: internalRoles },
  { label: 'Reports', route: '/reports', icon: 'reports', roles: internalRoles }, { label: 'Integrations', route: '/integrations', icon: 'integrations', roles: ['National Administrator', 'Auditor'] }, { label: 'Audit Log', route: '/audit', icon: 'audit', roles: ['National Administrator', 'Auditor'] },
]
const bottom: NavItem[] = [{ label: 'Administration', route: '/admin', icon: 'admin', roles: ['National Administrator'] }, { label: 'Settings', route: '/settings', icon: 'settings', roles: internalRoles }, { label: 'Help', route: '/help', icon: 'help', roles: allRoles }]
function routeName(path: string) { if (path.startsWith('/projects/')) return 'Project Details'; if (path.startsWith('/parcels/')) return 'Parcel Details'; return nav.find(item => item.route === path)?.label ?? bottom.find(item => item.route === path)?.label ?? 'NLAMS' }

export function useRoute() {
  const [route, setRoute] = useState(() => window.location.hash.replace('#', '') || '/dashboard')
  useEffect(() => { const change = () => setRoute(window.location.hash.replace('#', '') || '/dashboard'); window.addEventListener('hashchange', change); return () => window.removeEventListener('hashchange', change) }, [])
  return route
}

export function Shell({ route, children }: { route: string; children: React.ReactNode }) {
  const { data, user, toast, logout, navigate, markNotification } = useApp()
  const [search, setSearch] = useState('')
  const [openSearch, setOpenSearch] = useState(false)
  const [openAlerts, setOpenAlerts] = useState(false)
  const available = useMemo(() => nav.filter(item => !item.roles || (user && item.roles.includes(user.role))), [user])
  const routes = (items: NavItem[]) => items.filter(item => !item.roles || (user && item.roles.includes(user.role)))
  const results = useMemo(() => { const query = search.toLowerCase().trim(); if (!query || !data) return []; return [
    ...data.projects.filter(p => `${p.name} ${p.id} ${p.district}`.toLowerCase().includes(query)).slice(0, 4).map(item => ({ kind: 'Project', title: item.name, detail: item.id, route: `/projects/${item.id}` })),
    ...data.parcels.filter(p => `${p.ulpin} ${p.surveyNumber} ${p.id} ${p.village}`.toLowerCase().includes(query)).slice(0, 4).map(item => ({ kind: 'Parcel', title: item.ulpin, detail: `${item.surveyNumber} · ${item.village}`, route: `/parcels/${item.id}` })),
    ...data.documents.filter(p => p.name.toLowerCase().includes(query)).slice(0, 3).map(item => ({ kind: 'Document', title: item.name, detail: item.id, route: '/documents' })),
  ] }, [data, search])
  const unread = data?.notifications.filter(item => !item.read && !item.snoozed).length ?? 0
  return <div className="app-shell">
    <aside className="sidebar"><div className="brand" onClick={() => navigate('/dashboard')} role="button" tabIndex={0}><div className="brand-crest">▦</div><div><b>NLAMS</b><span>National Land Acquisition</span></div></div>
      <nav aria-label="Primary navigation"><p className="nav-label">WORKSPACE</p>{available.map(item => <button key={item.route} className={route === item.route || (item.route === '/projects' && route.startsWith('/projects/')) ? 'nav-item active' : 'nav-item'} onClick={() => navigate(item.route)}><Icon name={item.icon} /><span>{item.label}</span></button>)}<p className="nav-label nav-space">SYSTEM</p>{routes(bottom).map(item => <button key={item.route} className={route === item.route ? 'nav-item active' : 'nav-item'} onClick={() => navigate(item.route)}><Icon name={item.icon} /><span>{item.label}</span></button>)}</nav>
      <div className="sidebar-footer"><span className="online-dot" />Secure demo workspace <small>v0.1.0</small></div>
    </aside>
    <main className="main"><header className="topbar"><div className="breadcrumb"><span>NLAMS</span><Icon name="chevron" size={14} /><strong>{routeName(route)}</strong></div><div className="top-actions"><button className="global-search" onClick={() => setOpenSearch(true)}><Icon name="search" /> <span>Search projects, parcels, documents</span><kbd>⌘ K</kbd></button><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setOpenAlerts(true)}><Icon name="bell" />{unread > 0 && <i>{unread > 9 ? '9+' : unread}</i>}</button><button className="profile" onClick={logout}><span>{user?.name.split(' ').map(part => part[0]).join('').slice(0, 2)}</span><div><b>{user?.name}</b><small>{user?.role}</small></div><Icon name="chevron" size={14} /></button></div></header>
      <div className="demo-strip"><span>DEMO ENVIRONMENT</span><p>Fictional seeded records • Mock integrations • Decision support is not a legal determination</p><button onClick={() => navigate('/integrations')}>Integration status <Icon name="arrow" size={14} /></button></div>
      <div className="page-content">{children}</div>
    </main>
    {toast && <div className="toast" role="status"><Icon name="check" />{toast}</div>}
    <Modal open={openSearch} title="Global search" onClose={() => setOpenSearch(false)}><div className="search-modal"><input autoFocus placeholder="Search by project, ULPIN, survey number or document…" value={search} onChange={event => setSearch(event.target.value)} />{search && <div className="search-results">{results.length ? results.map(result => <button key={`${result.kind}-${result.title}`} onClick={() => { navigate(result.route); setOpenSearch(false) }}><span className="result-kind">{result.kind}</span><div><b>{result.title}</b><small>{result.detail}</small></div><Icon name="chevron" /></button>) : <p>No authorized records match “{search}”.</p>}</div>}<p className="modal-note">Results respect your demo role permissions. Owner and payment data is restricted from public users.</p></div></Modal>
    <Modal open={openAlerts} title={`Notifications (${unread} unread)`} onClose={() => setOpenAlerts(false)}><div className="notification-popover">{data?.notifications.filter(item => !item.snoozed).slice(0, 7).map(item => <article key={item.id} className={item.read ? 'notif-row read' : 'notif-row'}><StatusBadge value={item.severity} /><div><b>{item.title}</b><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleString('en-IN')}</small></div><Button variant="ghost" onClick={() => markNotification(item.id, 'read')}>{item.read ? 'Read' : 'Mark read'}</Button></article>)}<Button variant="secondary" className="full-width" onClick={() => { navigate('/notifications'); setOpenAlerts(false) }}>View notification centre</Button></div></Modal>
  </div>
}
