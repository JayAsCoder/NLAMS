export type Role =
  | 'National Administrator'
  | 'Central Ministry Officer'
  | 'State Officer'
  | 'District Officer'
  | 'Land Requiring Body'
  | 'Field Officer'
  | 'R&R Officer'
  | 'Finance Officer'
  | 'Auditor'
  | 'Citizen/Public Viewer'

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical'
export type ProjectStatus = 'Submitted' | 'Active' | 'On Track' | 'Delayed' | 'Closed'
export type StageStatus = 'Completed' | 'Active' | 'Pending' | 'Blocked' | 'Rejected'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  state?: string
  district?: string
  agency?: string
}

export interface WorkflowStage {
  id: string
  name: string
  order: number
  responsibleRole: Role
  status: StageStatus
  startDate?: string
  dueDate: string
  completedDate?: string
  officer: string
  requiredDocuments: string[]
  approvalRequired: boolean
  comments: string[]
}

export interface Project {
  id: string
  name: string
  agency: string
  state: string
  district: string
  act: string
  type: string
  objective: string
  status: ProjectStatus
  currentStage: string
  createdAt: string
  updatedAt: string
  proposedHa: number
  acquiredHa: number
  notifiedHa: number
  families: number
  displacedFamilies: number
  compensationAssessed: number
  compensationApproved: number
  compensationPaid: number
  rrCompleted: number
  possession: number
  riskScore: number
  risk: RiskLevel
  delayDays: number
  progress: number
  workflow: WorkflowStage[]
  blockers: string[]
}

export interface Parcel {
  id: string
  ulpin: string
  surveyNumber: string
  projectId: string
  state: string
  district: string
  village: string
  area: number
  landUse: string
  acquisitionPercent: number
  acquisitionStatus: 'Acquired' | 'In progress' | 'Pending' | 'Disputed' | 'Verified'
  fieldStatus: 'Verified' | 'Pending' | 'Failed' | 'Pending Sync'
  compensation: number
  paid: number
  rrStatus: 'Completed' | 'Pending' | 'Not applicable'
  possession: 'Completed' | 'Pending' | 'Not started'
  dispute: boolean
  risk: RiskLevel
  ownerReference: string
  x: number
  y: number
}

export interface NotificationItem {
  id: string
  title: string
  message: string
  type: 'Approval required' | 'Alert' | 'Assignment' | 'Update' | 'System'
  severity: RiskLevel | 'Info'
  projectId?: string
  createdAt: string
  read: boolean
  snoozed?: boolean
}

export interface AuditEvent {
  id: string
  user: string
  role: Role
  action: string
  entity: string
  entityId: string
  timestamp: string
  oldStatus?: string
  newStatus?: string
  comment?: string
}

export interface DocumentItem {
  id: string
  projectId: string
  parcelId?: string
  name: string
  type: string
  version: number
  uploadedBy: string
  uploadedAt: string
  status: 'Approved' | 'Under review' | 'Rejected' | 'Draft'
  stage: string
  size: string
  source: 'Uploaded' | 'Mock Integration'
  versions: { version: number; date: string; by: string; note: string }[]
}

export interface CompensationRecord {
  id: string
  projectId: string
  parcelId: string
  familyId: string
  assessed: number
  approved: number
  paid: number
  status: 'Paid' | 'Part paid' | 'Pending' | 'Disputed'
  paymentDate?: string
  paymentRef?: string
  reason?: string
}

export interface RRRecord {
  id: string
  projectId: string
  parcelId: string
  familyId: string
  kind: 'Affected' | 'Displaced'
  entitlement: string
  awardStatus: 'Approved' | 'Pending'
  paymentStatus: 'Paid' | 'Pending'
  relocation: 'Completed' | 'In progress' | 'Not started'
  completion: number
}

export interface FieldVerification {
  id: string
  projectId: string
  parcelId: string
  officer: string
  timestamp: string
  status: 'Approved' | 'Submitted' | 'Pending Sync' | 'Assigned'
  result: 'Verified' | 'Boundary mismatch' | 'Needs review'
  observation: string
  gps: string
  photos: number
}

export interface AppData {
  projects: Project[]
  parcels: Parcel[]
  notifications: NotificationItem[]
  audits: AuditEvent[]
  documents: DocumentItem[]
  compensation: CompensationRecord[]
  rr: RRRecord[]
  fieldVerifications: FieldVerification[]
}
