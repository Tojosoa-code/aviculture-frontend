import { Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { RequireAuth } from './components/RequireAuth'
import { RequireRole } from './components/RequireRole'
import { BatimentsPage } from './pages/BatimentsPage'
import { DashboardPage } from './pages/DashboardPage'
import { FinancesPage } from './pages/FinancesPage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { LotDetailPage } from './pages/LotDetailPage'
import { LotsPage } from './pages/LotsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RegistrePage } from './pages/RegistrePage'
import { NotificationsPage } from './pages/NotificationsPage'
import { StocksPage } from './pages/StocksPage'
import { UtilisateursPage } from './pages/UtilisateursPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/connexion" element={<LoginPage />} />
      <Route path="/app" element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="lots" element={<LotsPage />} />
          <Route path="lots/:id" element={<LotDetailPage />} />
          <Route path="stocks" element={<StocksPage />} />
          <Route path="batiments" element={<BatimentsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route element={<RequireRole roles={['administrateur', 'responsable']} />}>
            <Route path="registre" element={<RegistrePage />} />
          </Route>
          <Route element={<RequireRole roles={['administrateur', 'responsable']} />}>
            <Route path="finances" element={<FinancesPage />} />
          </Route>
          <Route element={<RequireRole roles={['administrateur']} />}>
            <Route path="utilisateurs" element={<UtilisateursPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
