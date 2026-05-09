import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CalendarDays, PlusCircle, Users, Settings, LogOut } from 'lucide-react'

const NAV_ITEMS = [
  { path: '/', label: 'יומן', Icon: CalendarDays },
  { path: '/new-appointment', label: 'תור חדש', Icon: PlusCircle },
  { path: '/clients', label: 'לקוחות', Icon: Users },
  { path: '/admin', label: 'ניהול', Icon: Settings },
]

export default function Layout({ children, title }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="flex flex-col min-h-screen min-h-dvh bg-primary-50 max-w-lg mx-auto">
      {/* Header */}
      <header className="bg-primary text-white px-4 py-3 flex items-center justify-between shadow-md sticky top-0 z-20">
        <button
          onClick={handleLogout}
          className="p-1.5 rounded-full hover:bg-primary-dark transition-colors"
          title="יציאה"
        >
          <LogOut size={18} />
        </button>
        <div className="text-center">
          <div className="font-bold text-base leading-tight">מירב עובדיה קוסמטיקה</div>
          {title && <div className="text-xs opacity-80">{title}</div>}
        </div>
        <div className="text-sm font-light opacity-80">M.A</div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white border-t border-gray-100 shadow-lg z-20 safe-bottom">
        <div className="flex">
          {NAV_ITEMS.map(({ path, label, Icon }) => {
            const isActive = location.pathname === path ||
              (path === '/new-appointment' && location.pathname === '/new-appointment')
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 transition-colors ${
                  isActive ? 'text-primary' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
                <span className="text-xs font-medium">{label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
