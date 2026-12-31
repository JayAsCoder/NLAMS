import type { AppData, Project, Role, User, WorkflowStage } from '../types'

const internalRoles: Role[] = [
  'National Administrator', 'Central Ministry Officer', 'State Officer', 'District Officer',
  'Land Requiring Body', 'Field Officer', 'R&R Officer', 'Finance Officer', 'Auditor',
]

export const isPublicUser = (user?: User | null) => user?.role === 'Citizen/Public Viewer'
export const isAuditor = (user?: User | null) => user?.role === 'Auditor'
export const isAdministrator = (user?: User | null) => user?.role === 'National Administrator'
export const isInternalUser = (user?: User | null) => Boolean(user && internalRoles.includes(user.role))

export function canCreateProject(user?: User | null) {
  return Boolean(user && ['National Administrator', 'Central Ministry Officer', 'State Officer', 'District Officer', 'Land Requiring Body'].includes(user.role))
}

export function canUploadDocument(user?: User | null) {
  return Boolean(user && !isPublicUser(user) && !isAuditor(user) && user.role !== 'Field Officer')
}

export function canUpdateCompensation(user?: User | null) {
  return Boolean(user && ['National Administrator', 'Finance Officer'].includes(user.role))
}

export function canUpdateRR(user?: User | null) {
  return Boolean(user && ['National Administrator', 'R&R Officer'].includes(user.role))
}

export function canVerifyField(user?: User | null) {
  return Boolean(user && ['National Administrator', 'Field Officer'].includes(user.role))
}

export function canResolveRisk(user?: User | null) {
  return Boolean(user && ['National Administrator', 'Central Ministry Officer', 'State Officer', 'District Officer'].includes(user.role))
}

export function canRecordPossession(user?: User | null) {
  return Boolean(user && ['National Administrator', 'District Officer'].includes(user.role))
}

export function canActOnStage(user: User | null | undefined, stage: WorkflowStage) {
  return Boolean(user && (isAdministrator(user) || user.role === stage.responsibleRole))
}

export function canAccessRoute(user: User | null | undefined, route: string) {
  if (!user) return false
  const path = route.split('?')[0]
  if (path === '/projects/new') return canCreateProject(user)
  if (['/dashboard', '/projects', '/gis', '/help'].includes(path) || path.startsWith('/projects/') || path.startsWith('/parcels/')) return true
  if (isPublicUser(user)) return false
  if (['/integrations', '/audit'].includes(path)) return isAdministrator(user) || isAuditor(user)
  if (path === '/admin') return isAdministrator(user)
  if (path === '/compensation') return ['National Administrator', 'Central Ministry Officer', 'State Officer', 'District Officer', 'Finance Officer', 'Auditor'].includes(user.role)
  if (path === '/rr') return ['National Administrator', 'Central Ministry Officer', 'State Officer', 'District Officer', 'R&R Officer', 'Auditor'].includes(user.role)
  if (path === '/field-verification') return ['National Administrator', 'State Officer', 'District Officer', 'Field Officer', 'Auditor'].includes(user.role)
  if (path === '/analytics') return ['National Administrator', 'Central Ministry Officer', 'State Officer', 'Auditor'].includes(user.role)
  if (['/acquisition-cases', '/workflow'].includes(path)) return ['National Administrator', 'Central Ministry Officer', 'State Officer', 'District Officer', 'Land Requiring Body', 'Auditor'].includes(user.role)
  return true
}

export function canViewProject(user: User | null | undefined, project: Project) {
  if (!user || isAdministrator(user) || user.role === 'Central Ministry Officer' || user.role === 'Auditor' || isPublicUser(user)) return true
  if (user.role === 'State Officer' || user.role === 'Field Officer') return !user.state || user.state === project.state
  if (user.role === 'District Officer') return (!user.state || user.state === project.state) && (!user.district || user.district === project.district)
  if (user.role === 'Land Requiring Body') return !user.agency || user.agency === project.agency
  return true
}

export function scopeDataForUser(data: AppData, user: User | null): AppData {
  if (!user || isAdministrator(user) || user.role === 'Central Ministry Officer' || user.role === 'Auditor') return data
  const projects = data.projects.filter(project => canViewProject(user, project))
  const ids = new Set(projects.map(project => project.id))
  const parcels = data.parcels.filter(parcel => ids.has(parcel.projectId))

  if (isPublicUser(user)) {
    return {
      ...data,
      projects: projects.map(project => ({
        ...project,
        compensationAssessed: 0,
        compensationApproved: 0,
        compensationPaid: 0,
        families: 0,
        displacedFamilies: 0,
        rrCompleted: 0,
        blockers: ['Public information view — internal risk reasons are restricted.'],
      })),
      parcels: parcels.map(parcel => ({ ...parcel, ownerReference: 'Restricted public view', compensation: 0, paid: 0 })),
      documents: [], compensation: [], rr: [], fieldVerifications: [], audits: [], notifications: [],
    }
  }

  return {
    ...data,
    projects,
    parcels,
    documents: data.documents.filter(item => ids.has(item.projectId)),
    compensation: data.compensation.filter(item => ids.has(item.projectId)),
    rr: data.rr.filter(item => ids.has(item.projectId)),
    fieldVerifications: data.fieldVerifications.filter(item => ids.has(item.projectId)),
    notifications: data.notifications.filter(item => !item.projectId || ids.has(item.projectId)),
    audits: data.audits.filter(item => ids.has(item.entityId) || parcels.some(parcel => parcel.id === item.entityId)),
  }
}
