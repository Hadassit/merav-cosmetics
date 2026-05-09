import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ChevronLeft, Phone } from 'lucide-react'
import { supabase } from '../lib/supabase'
import Layout from '../components/Layout'

export default function Clients() {
  const navigate = useNavigate()
  const [clients, setClients] = useState([])
  const [counts, setCounts] = useState({})
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadClients()
  }, [])

  const loadClients = async () => {
    setLoading(true)
    const { data: clientsData } = await supabase
      .from('clients')
      .select('*')
      .order('full_name')

    const { data: aptsData } = await supabase
      .from('appointments')
      .select('client_id')

    const countMap = {}
    aptsData?.forEach(a => {
      countMap[a.client_id] = (countMap[a.client_id] || 0) + 1
    })

    setClients(clientsData || [])
    setCounts(countMap)
    setLoading(false)
  }

  const filtered = clients.filter(c =>
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || '').includes(search)
  )

  return (
    <Layout title="לקוחות">
      <div className="p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="חיפוש לפי שם או טלפון..."
            className="w-full bg-white border border-gray-200 rounded-xl pr-4 pl-10 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>

        {loading ? (
          <div className="text-center py-10 text-gray-400 text-sm">טוענת לקוחות...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <div className="text-3xl mb-2">👥</div>
            <div className="text-sm">{search ? 'לא נמצאו תוצאות' : 'אין לקוחות עדיין'}</div>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-gray-400 text-left">{filtered.length} לקוחות</p>
            {filtered.map(client => (
              <button
                key={client.id}
                onClick={() => navigate(`/clients/${client.id}`)}
                className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-3 hover:border-primary-light transition-colors text-right"
              >
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
                  <span className="text-primary font-bold text-base">
                    {client.full_name.charAt(0)}
                  </span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-800 text-sm">{client.full_name}</div>
                  {client.phone && (
                    <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                      <Phone size={11} />
                      <span dir="ltr">{client.phone}</span>
                    </div>
                  )}
                </div>

                {/* Appointment count */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {counts[client.id] ? (
                    <span className="bg-primary-50 text-primary text-xs font-medium px-2 py-0.5 rounded-full">
                      {counts[client.id]} תורים
                    </span>
                  ) : null}
                  <ChevronLeft size={16} className="text-gray-300" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
