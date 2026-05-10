import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { he } from 'date-fns/locale'
import { ArrowRight, Phone, Pencil, Check, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import Layout from '../components/Layout'
import AppointmentCard from '../components/AppointmentCard'

export default function ClientHistory() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [client, setClient] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({ full_name: '', phone: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadData() }, [id])

  const loadData = async () => {
    setLoading(true)
    const [{ data: clientData }, { data: aptsData }] = await Promise.all([
      supabase.from('clients').select('*').eq('id', id).single(),
      supabase
        .from('appointments')
        .select('*, clients(id, full_name, phone), appointment_treatments(treatment_type_id, treatment_types(id, name, color))')
        .eq('client_id', id)
        .order('appointment_date', { ascending: false })
        .order('appointment_time', { ascending: false }),
    ])
    setClient(clientData)
    setEditForm({ full_name: clientData?.full_name || '', phone: clientData?.phone || '' })
    setAppointments(aptsData || [])
    setLoading(false)
  }

  const saveEdit = async () => {
    if (!editForm.full_name.trim()) return
    setSaving(true)
    await supabase.from('clients').update({
      full_name: editForm.full_name.trim(),
      phone: editForm.phone,
    }).eq('id', id)
    setClient(c => ({ ...c, ...editForm }))
    setEditing(false)
    setSaving(false)
  }

  if (loading) {
    return (
      <Layout title="היסטוריית לקוחה">
        <div className="text-center py-16 text-gray-400 text-sm">טוענת...</div>
      </Layout>
    )
  }

  return (
    <Layout title="היסטוריית לקוחה">
      <div className="p-4 space-y-4">
        {/* Back */}
        <button
          onClick={() => navigate('/clients')}
          className="flex items-center gap-1 text-sm text-primary font-medium"
        >
          <ArrowRight size={16} />
          חזרה ללקוחות
        </button>

        {/* Client Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          {editing ? (
            <div className="space-y-3">
              <input
                type="text"
                value={editForm.full_name}
                onChange={e => setEditForm(f => ({ ...f, full_name: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-primary"
                placeholder="שם מלא"
              />
              <input
                type="tel"
                value={editForm.phone}
                onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-primary"
                placeholder="טלפון"
                dir="ltr"
              />
              <div className="flex gap-2">
                <button
                  onClick={saveEdit}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-primary text-white rounded-xl py-2.5 text-sm font-medium disabled:opacity-60"
                >
                  <Check size={15} /> שמרי
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="flex-1 flex items-center justify-center gap-1.5 border border-gray-200 text-gray-600 rounded-xl py-2.5 text-sm"
                >
                  <X size={15} /> ביטול
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
                <span className="text-primary font-bold text-2xl">
                  {client?.full_name?.charAt(0)}
                </span>
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-800">{client?.full_name}</h2>
                {client?.phone && (
                  <a
                    href={`tel:${client.phone}`}
                    className="flex items-center gap-1 text-sm text-gray-500 mt-0.5 w-fit"
                    dir="ltr"
                  >
                    <Phone size={13} />
                    {client.phone}
                  </a>
                )}
                <p className="text-xs text-gray-400 mt-1">{appointments.length} טיפולים בסה"כ</p>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="p-2 rounded-xl hover:bg-primary-50 text-gray-400 hover:text-primary transition-colors"
              >
                <Pencil size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Appointments history */}
        <h3 className="font-semibold text-gray-700 text-sm">היסטוריית טיפולים</h3>

        {appointments.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <div className="text-2xl mb-2">📋</div>
            <div className="text-sm">אין טיפולים עדיין</div>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map(apt => (
              <AppointmentCard
                key={apt.id}
                appointment={apt}
                showDate={true}
                onDelete={loadData}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
