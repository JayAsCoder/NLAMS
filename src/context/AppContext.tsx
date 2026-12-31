import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { demoUsers } from '../data/seed'
import { riskFromScore } from '../lib/format'
import { canActOnStage, canCreateProject, canRecordPossession, canResolveRisk, canUpdateCompensation, canUpdateRR, canUploadDocument, canVerifyField, scopeDataForUser } from '../lib/access'
import { applyCompensationPayment, completeRRRecord } from '../lib/caseUpdates'
import { applyWorkflowAction, type WorkflowAction } from '../lib/workflow'
import { mockApi } from '../services/mockApi'
import type { AppData, DocumentItem, FieldVerification, Project, Role, User } from '../types'

type NewProject = Pick<Project, 'name' | 'agency' | 'state' | 'district' | 'act' | 'type' | 'objective' | 'proposedHa' | 'families'>
interface AppContextValue {
  data: AppData | null
  user: User | null
  loading: boolean
  toast: string | null
  login: (email: string, role?: Role) => boolean
  logout: () => void
  navigate: (route: string) => void
  resetDemo: () => Promise<void>
  markNotification: (id: string, mode: 'read' | 'snooze') => void
  workflowAction: (projectId: string, stageId: string, action: WorkflowAction, remark?: string) => void
  createProject: (payload: NewProject) => Project
  uploadDocument: (projectId: string, name: string, type: string, stage: string) => void
  updateCompensation: (id: string, paid: number) => void
  completeRR: (id: string) => void
  recordPossession: (projectId: string) => void
  completeFieldVerification: (record: Omit<FieldVerification, 'id' | 'timestamp' | 'officer'>) => void
  resolveRisk: (projectId: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)
const userKey = 'nlams-demo-user-v1'

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData | null>(null)
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem(userKey)
    return raw ? JSON.parse(raw) as User : null
  })
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<string | null>(null)
  const visibleData = useMemo(() => data ? scopeDataForUser(data, user) : null, [data, user])

  useEffect(() => { mockApi.load().then(setData).finally(() => setLoading(false)) }, [])
  useEffect(() => { if (!data) return; void mockApi.persist(data) }, [data])
  useEffect(() => { if (!toast) return; const timeout = window.setTimeout(() => setToast(null), 3500); return () => window.clearTimeout(timeout) }, [toast])

  const audit = useCallback((next: AppData, action: string, entity: string, entityId: string, oldStatus?: string, newStatus?: string, comment?: string): AppData => ({
    ...next,
    audits: [{ id: `AUD-${Date.now()}`, user: user?.name ?? 'Demo User', role: user?.role ?? 'National Administrator', action, entity, entityId, timestamp: new Date().toISOString(), oldStatus, newStatus, comment }, ...next.audits],
  }), [user])
  const login = (email: string, role?: Role) => {
    const match = demoUsers.find(item => item.email === email) ?? (role ? demoUsers.find(item => item.role === role) : undefined)
    if (!match) return false
    setUser(match); localStorage.setItem(userKey, JSON.stringify(match)); setToast(`Signed in as ${match.role}`); return true
  }
  const logout = () => { setUser(null); localStorage.removeItem(userKey); window.location.hash = '#/login' }
  const navigate = (route: string) => { window.location.hash = `#${route}` }
  const resetDemo = async () => { setLoading(true); const reset = await mockApi.reset(); setData(reset); setLoading(false); setToast('Demo data restored to the presentation baseline.') }
  const markNotification = (id: string, mode: 'read' | 'snooze') => setData(previous => previous ? { ...previous, notifications: previous.notifications.map(item => item.id === id ? { ...item, read: mode === 'read' ? true : item.read, snoozed: mode === 'snooze' } : item) } : previous)
  const workflowAction = (projectId: string, stageId: string, action: WorkflowAction, remark?: string) => setData(previous => {
    if (!previous) return previous
    const project = previous.projects.find(item => item.id === projectId)
    const stage = project?.workflow.find(item => item.id === stageId)
    if (!project || !stage) return previous
    if (!canActOnStage(user, stage)) { setToast(`Only the ${stage.responsibleRole} can act on this stage.`); return previous }
    const result = applyWorkflowAction(project, stageId, action, remark)
    if (!result) return previous
    const { project: updatedProject, oldStatus, newStatus } = result
    const next: AppData = { ...previous, projects: previous.projects.map(item => item.id === projectId ? updatedProject : item), notifications: [{ id: `NTF-${Date.now()}`, projectId, title: action === 'approve' || action === 'complete' ? `Next stage activated: ${updatedProject.currentStage}` : `Workflow action: ${action}`, message: `${projectId} has been updated by ${user?.name ?? 'Demo User'}.`, type: action === 'escalate' ? 'Alert' : 'Update', severity: action === 'escalate' ? 'High' : 'Info', createdAt: new Date().toISOString(), read: false }, ...previous.notifications] }
    setToast(action === 'approve' || action === 'complete' ? 'Stage completed. The next task, alert, and audit record were generated.' : `Workflow action “${action}” recorded.`)
    return audit(next, `${action.replace('-', ' ')} workflow stage`, 'Workflow stage', stageId, oldStatus, newStatus, remark)
  })
  const createProject = (payload: NewProject) => {
    if (!data) throw new Error('Data is still loading')
    if (!canCreateProject(user)) throw new Error('Your demo role cannot create acquisition projects.')
    const id = `ACQ-2026-${String(data.projects.length + 37).padStart(4, '0')}`
    const first: Project = { id, ...payload, status: 'Submitted', currentStage: 'Project Proposal', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), acquiredHa: 0, notifiedHa: 0, displacedFamilies: Math.round(payload.families * .28), compensationAssessed: 0, compensationApproved: 0, compensationPaid: 0, rrCompleted: 0, possession: 0, riskScore: 22, risk: 'Low', delayDays: 0, progress: 0, blockers: ['Submission review pending'], workflow: [{ id: `STG-${Date.now()}`, name: 'Project Proposal', order: 1, responsibleRole: 'Land Requiring Body', status: 'Active', startDate: new Date().toISOString(), dueDate: new Date(Date.now() + 7 * 86400000).toISOString(), officer: user?.name ?? 'Agency User', requiredDocuments: ['Project dossier'], approvalRequired: false, comments: ['Project submitted in Demo Environment.'] }, ...['Preliminary Scrutiny', 'Land Identification', 'SIA / Applicable Study', 'Preliminary Notification', 'Publication', 'Objection Period', 'Objection Review', 'Declaration', 'Award', 'Compensation', 'R&R', 'Payment', 'Possession', 'Closure'].map((name, index) => ({ id: `STG-${Date.now()}-${index}`, name, order: index + 2, responsibleRole: 'District Officer' as Role, status: 'Pending' as const, dueDate: new Date(Date.now() + (index + 2) * 10 * 86400000).toISOString(), officer: 'To be assigned', requiredDocuments: [], approvalRequired: false, comments: [] }))] }
    setData(previous => previous ? audit({ ...previous, projects: [first, ...previous.projects], notifications: [{ id: `NTF-${Date.now()}`, projectId: id, title: 'New project requires preliminary scrutiny', message: `${id} was submitted and routed to the District Officer.`, type: 'Approval required', severity: 'Info', createdAt: new Date().toISOString(), read: false }, ...previous.notifications] }, 'Created project', 'Project', id, undefined, 'Submitted') : previous)
    setToast(`Project ${id} submitted and workflow task generated.`)
    return first
  }
  const uploadDocument = (projectId: string, name: string, type: string, stage: string) => setData(previous => {
    if (!previous) return previous
    if (!canUploadDocument(user)) { setToast('Your demo role cannot upload protected case documents.'); return previous }
    const document: DocumentItem = { id: `DOC-${Date.now()}`, projectId, name, type, version: 1, uploadedBy: user?.name ?? 'Demo User', uploadedAt: new Date().toISOString(), status: 'Under review', stage, size: '1.2 MB', source: 'Uploaded', versions: [{ version: 1, date: new Date().toISOString(), by: user?.name ?? 'Demo User', note: 'Uploaded in demo mode' }] }
    setToast('Document uploaded as version 1 and sent for review.')
    return audit({ ...previous, documents: [document, ...previous.documents] }, 'Uploaded document', 'Document', document.id, undefined, 'Under review')
  })
  const updateCompensation = (id: string, paid: number) => setData(previous => {
    if (!previous) return previous
    if (!canUpdateCompensation(user)) { setToast('Only a Finance Officer or National Administrator can update payments.'); return previous }
    const record = previous.compensation.find(item => item.id === id); if (!record) return previous
    const updated = applyCompensationPayment(record, paid)
    const compensation = previous.compensation.map(item => item.id === id ? updated : item)
    const project = previous.projects.find(item => item.id === record.projectId)
    const delta = updated.paid - record.paid
    const projects = project ? previous.projects.map(item => item.id === project.id ? { ...item, compensationPaid: Math.max(0, item.compensationPaid + delta), updatedAt: new Date().toISOString() } : item) : previous.projects
    setToast('Compensation payment status updated, with project financials refreshed.')
    return audit({ ...previous, compensation, projects }, 'Updated compensation payment', 'Compensation', id, record.status, updated.status)
  })
  const completeRR = (id: string) => setData(previous => {
    if (!previous) return previous
    if (!canUpdateRR(user)) { setToast('Only an R&R Officer or National Administrator can update family support milestones.'); return previous }
    const record = previous.rr.find(item => item.id === id); if (!record) return previous
    const updated = completeRRRecord(record)
    const rr = previous.rr.map(item => item.id === id ? updated : item)
    const projects = previous.projects.map(project => project.id === record.projectId ? { ...project, rrCompleted: record.completion === 100 ? project.rrCompleted : project.rrCompleted + 1, updatedAt: new Date().toISOString() } : project)
    setToast('R&R completion recorded; the family record, project KPI and audit history are updated.')
    return audit({ ...previous, rr, projects, notifications: [{ id: `NTF-${Date.now()}`, projectId: record.projectId, title: 'R&R milestone completed', message: `${record.familyId} has completed the recorded rehabilitation and resettlement milestone.`, type: 'Update', severity: 'Info', createdAt: new Date().toISOString(), read: false }, ...previous.notifications] }, 'Completed R&R milestone', 'R&R record', id, `${record.completion}%`, '100%')
  })
  const recordPossession = (projectId: string) => setData(previous => {
    if (!previous) return previous
    if (!canRecordPossession(user)) { setToast('Only a District Officer or National Administrator can record possession.'); return previous }
    const project = previous.projects.find(item => item.id === projectId)
    const activeStage = project?.workflow.find(stage => stage.status === 'Active')
    if (!project || activeStage?.name !== 'Possession') { setToast('Possession can be recorded when the Possession workflow stage is active.'); return previous }
    const projects = previous.projects.map(item => item.id === projectId ? { ...item, possession: 100, updatedAt: new Date().toISOString() } : item)
    setToast('Possession has been explicitly recorded; the closure task can now be completed by its responsible authority.')
    return audit({ ...previous, projects, notifications: [{ id: `NTF-${Date.now()}`, projectId, title: 'Possession recorded', message: `${projectId} is ready for closure-stage review.`, type: 'Approval required', severity: 'Info', createdAt: new Date().toISOString(), read: false }, ...previous.notifications] }, 'Recorded possession', 'Project', projectId, `${project.possession}%`, '100%')
  })
  const completeFieldVerification = (record: Omit<FieldVerification, 'id' | 'timestamp' | 'officer'>) => setData(previous => {
    if (!previous) return previous
    if (!canVerifyField(user)) { setToast('Only a Field Officer or National Administrator can submit field verification.'); return previous }
    const item: FieldVerification = { ...record, id: `FV-${Date.now()}`, timestamp: new Date().toISOString(), officer: user?.name ?? 'Field Officer' }
    const parcels = previous.parcels.map(parcel => parcel.id === item.parcelId ? { ...parcel, fieldStatus: item.result === 'Verified' ? 'Verified' as const : 'Failed' as const, risk: item.result === 'Verified' ? 'Low' as const : 'High' as const } : parcel)
    setToast(item.status === 'Pending Sync' ? 'Verification saved locally and marked Pending Sync.' : 'Field verification submitted with GPS evidence and audit trail.')
    return audit({ ...previous, parcels, fieldVerifications: [item, ...previous.fieldVerifications] }, 'Submitted field verification', 'Parcel', item.parcelId, undefined, item.status, item.observation)
  })
  const resolveRisk = (projectId: string) => setData(previous => {
    if (!previous) return previous
    if (!canResolveRisk(user)) { setToast('Your demo role can view risk signals but cannot record mitigation.'); return previous }
    const projects = previous.projects.map(project => project.id === projectId ? { ...project, riskScore: Math.max(18, project.riskScore - 20), risk: riskFromScore(Math.max(18, project.riskScore - 20)), blockers: ['Resolution recorded; monitor updated milestone.'], updatedAt: new Date().toISOString() } : project)
    setToast('Risk mitigation recorded. Risk score, dashboard, alert and audit trail updated.')
    return audit({ ...previous, projects, notifications: [{ id: `NTF-${Date.now()}`, projectId, title: 'Risk mitigation recorded', message: 'The project risk score has been recalculated after the resolution action.', type: 'Update', severity: 'Info', createdAt: new Date().toISOString(), read: false }, ...previous.notifications] }, 'Resolved risk event', 'Project', projectId, 'High', 'Medium')
  })
  const value = useMemo(() => ({ data: visibleData, user, loading, toast, login, logout, navigate, resetDemo, markNotification, workflowAction, createProject, uploadDocument, updateCompensation, completeRR, recordPossession, completeFieldVerification, resolveRisk }), [visibleData, user, loading, toast, audit])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
export function useApp() { const context = useContext(AppContext); if (!context) throw new Error('useApp must be used inside AppProvider'); return context }
