import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Calendar from './pages/Calendar'
import NewAppointment from './pages/NewAppointment'
import Clients from './pages/Clients'
import ClientHistory from './pages/ClientHistory'
import BackOffice from './pages/BackOffice'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Calendar />} />
            <Route path="/new-appointment" element={<NewAppointment />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/clients/:id" element={<ClientHistory />} />
            <Route path="/admin" element={<BackOffice />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
