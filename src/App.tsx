import { AppProvider, useApp } from './context/AppContext'
import { EmptyState, LoadingScreen } from './components/ui'
import { Shell, useRoute } from './components/shell'
import { canAccessRoute } from './lib/access'
import { LoginPage } from './pages/Auth'
import { Dashboard } from './pages/Dashboard'
import { NewProjectWizard, ProjectDetails, ProjectsPage } from './pages/Projects'
import { GISPage, ParcelDetails } from './pages/GIS'
import { AcquisitionCasesPage, AnalyticsPage, AuditPage, CompensationPage, DocumentsPage, FieldVerificationPage, IntegrationsPage, NotificationsPage, ReportsPage, RiskPage, RRPage, SimplePage } from './pages/Operations'

function ProtectedApp() {
  const { user, loading } = useApp()
  const route = useRoute()
  if (loading) return <LoadingScreen />
  if (!user || route === '/login') return <LoginPage />
  if (!canAccessRoute(user, route)) return <Shell route={route}><EmptyState title="Access restricted" body="Your current demonstration role does not have permission to open this workspace." /></Shell>
  const content = () => {
    if (route === '/dashboard') return <Dashboard />
    if (route === '/projects') return <ProjectsPage />
    if (route === '/projects/new') return <NewProjectWizard />
    if (route.startsWith('/projects/')) return <ProjectDetails id={route.split('/')[2].split('?')[0]} />
    if (route === '/acquisition-cases') return <AcquisitionCasesPage />
    if (route === '/gis' || route.startsWith('/gis?')) return <GISPage />
    if (route.startsWith('/parcels/')) return <ParcelDetails id={route.split('/')[2]} />
    if (route === '/notifications') return <NotificationsPage />
    if (route === '/compensation') return <CompensationPage />
    if (route === '/rr') return <RRPage />
    if (route === '/field-verification') return <FieldVerificationPage />
    if (route === '/documents') return <DocumentsPage />
    if (route === '/analytics') return <AnalyticsPage />
    if (route === '/risk') return <RiskPage />
    if (route === '/reports') return <ReportsPage />
    if (route === '/integrations') return <IntegrationsPage />
    if (route === '/audit') return <AuditPage />
    if (route === '/admin') return <SimplePage page="admin" />
    if (route === '/settings') return <SimplePage page="settings" />
    if (route === '/help') return <SimplePage page="help" />
    if (route === '/workflow') return <ProjectsPage />
    return <Dashboard />
  }
  return <Shell route={route}>{content()}</Shell>
}
export default function App() { return <AppProvider><ProtectedApp /></AppProvider> }
