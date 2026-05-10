import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Layout from '../components/Layout'
import { BookUser } from 'lucide-react'

export default function NewAppointment() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const editId = searchParams.get('id')
  const isEditing = !!editId

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    date: location.state?.date || new Date().toISOString().split('T')[0],
    time: '',
    treatment_ids: [],
    notes: '',
  })
  const [treatments, setTreatments] = useState([])
  const [clients, setClients] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [showSugg, setShowSugg] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editClientId, setEditClientId] = useState(null)
  const [contactsSupported, setContactsSupported] = useState(false)
  const nameRef = useRef()

  useEffect(() => {
    loadData()
    if ('contacts' in navigator && 'ContactsManager' in window) {
      setContactsSupported(true)
    }
  }, [])

  const loadData = async () => {
    const [t, c] = await Promise.all([
      supabase.from('treatment_types').select('*').order('sort_order'),
      supabase.from('clients').select('*').order('full_name'),
    ])
    if (t.data) setTreatments(t.data)
    if (c.data) setClients(c.data)

    if (isEditing) {
      const { data } = await supabase
        .from('appointments')
        .select('*, clients(*), appointment_treatments(treatment_type_id)')
        .eq('id', editId)
        .single()
      if (data) {
        setEditClientId(data.client_id)
        setForm({
          full_name: data.clients?.full_name || '',
          phone: data.clients?.phone || '',
          date: data.appointment_date,
          time: data.appointment_time?.slice(0, 5) || '',
          treatment_ids: data.appointment_treatments?.map(t => t.treatment_type_id) || [],
          notes: data.notes || '',
        })
      }
    }
  }

  const handleNameChange = (val) => {
    setForm(f => ({ ...f, full_name: val }))
    if (val.length >= 1) {
      const filtered = clients.filter(c =>
        c.full_name.toLowerCase().includes(val.toLowerCase())
      )
      setSuggestions(filtered.slice(0, 6))
      setShowSugg(filtered.length > 0)
    } else {
      setShowSugg(false)
    }
  }

  const selectClient = (c) => {
    setForm(f => ({ ...f, full_name: c.full_name, phone: c.phone || '' }))
    setEditClientId(c.id)
    setShowSugg(false)
  }

  const pickFromContacts = async () => {
    try {
      const contacts = await navigator.contacts.select(['name', 'tel'], { multiple: false })
      if (contacts?.length) {
        const contact = contacts[0]
        const name = contact.name?.[0] || ''
        const phone = contact.tel?.[0] || ''
        setForm(f => ({ ...f, full_name: name, phone }))
        setEditClientId(null)
      }
    } catch {
      // user cancelled or permission denied
    }
  }

  const toggleTreatment = (id) => {
    setForm(f => ({
      ...f,
      treatment_ids: f.treatment_ids.includes(id)
        ? f.treatment_ids.filter(t => t !== id)
        : [...f.treatment_ids, id],
    }))
  }

  const findOrCreateClient = async () => {
    if (editClientId) {
      const orig = clients.find(c => c.id === editClientId)
      if (orig) {
        const updates = {}
        if (form.full_name !== orig.full_name) updates.full_name = form.full_name
        if (form.phone !== orig.phone) updates.phone = form.phone
        if (Object.keys(updates).length) {
          await supabase.from('clients').update(updates).eq('id', editClientId)
        }
        return editClientId
      }
    }
    const match = clients.find(c =>
      c.full_name.trim().toLowerCase() === form.full_name.trim().toLowerCase()
    )
    if (match) {
      if (form.phone && form.phone !== match.phone) {
        await supabase.from('clients').update({ phone: form.phone }).eq('id', match.id)
      }
      return match.id
    }
    const { data, error } = await supabase
      .from('clients')
      .insert({ full_name: form.full_name.trim(), phone: form.phone })
      .select()
      .single()
    if (error) throw error
    return data.id
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.full_name.trim() || !form.date || !form.time || !form.treatment_ids.length) {
      setError('נא למלא שם, תאריך, שעה וסוג טיפול אחד לפחות')
      return
    }
    setSaving(true)
    setError('')
    try {
      const clientId = await findOrCreateClient()
      const payload = {
        client_id: clientId,
        appointment_date: form.date,
        appointment_time: form.time,
        notes: form.notes,
      }

      let appointmentId = editId
      if (isEditing) {
        await supabase.from('appointments').update(payload).eq('id', editId)
        await supabase.from('appointment_treatments').delete().eq('appointment_id', editId)
      } else {
        const { data } = await supabase.from('appointments').insert(payload).select().single()
        appointmentId = data.id
      }

      await supabase.from('appointment_treatments').insert(
        form.treatment_ids.map(tid => ({ appointment_id: appointmentId, treatment_type_id: tid }))
      )

      navigate('/')
    } catch {
      setError('שגיאה בשמירת התור. נסי שוב.')
      setSaving(false)
    }
  }

  const field = (key, val) => setForm(f => ({ ...f, [key]: val }))

  return (
    <Layout title={isEditing ? 'עריכת תור' : 'תור חדש'}>
      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl text-sm text-center">
            {error}
          </div>
        )}

        {/* Client Name */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            שם מלא <span className="text-primary">*</span>
          </label>
          <div className="flex gap-2">
            <input
              ref={nameRef}
              type="text"
              value={form.full_name}
              onChange={e => handleNameChange(e.target.value)}
              onBlur={() => setTimeout(() => setShowSugg(false), 180)}
              onFocus={() => form.full_name && handleNameChange(form.full_name)}
              className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              placeholder="שם הלקוחה"
            />
            {contactsSupported && (
              <button
                type="button"
                onClick={pickFromContacts}
                className="shrink-0 border border-gray-200 rounded-xl px-3 py-3 hover:bg-primary-50 hover:border-primary text-gray-400 hover:text-primary transition-colors"
                title="בחרי מאנשי קשר"
              >
                <BookUser size={18} />
              </button>
            )}
          </div>
          {showSugg && (
            <div className="absolute top-full right-0 left-0 bg-white border border-gray-200 rounded-xl shadow-lg z-30 overflow-hidden mt-1">
              {suggestions.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onMouseDown={() => selectClient(c)}
                  className="w-full px-4 py-2.5 text-right hover:bg-primary-50 text-sm flex justify-between items-center border-b border-gray-50 last:border-0"
                >
                  <span className="font-medium text-gray-800">{c.full_name}</span>
                  {c.phone && <span className="text-gray-400 text-xs">{c.phone}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">טלפון</label>
          <input
            type="tel"
            value={form.phone}
            onChange={e => field('phone', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            placeholder="050-0000000"
            dir="ltr"
          />
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              תאריך <span className="text-primary">*</span>
            </label>
            <input
              type="date"
              value={form.date}
              onChange={e => field('date', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              שעה <span className="text-primary">*</span>
            </label>
            <input
              type="time"
              value={form.time}
              onChange={e => field('time', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {/* Treatment types — multi-select pills */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            סוג טיפול <span className="text-primary">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {treatments.map(t => {
              const selected = form.treatment_ids.includes(t.id)
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTreatment(t.id)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all border-2 ${
                    selected
                      ? 'text-white border-transparent shadow-sm'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                  }`}
                  style={selected ? { backgroundColor: t.color, borderColor: t.color } : {}}
                >
                  {t.name}
                </button>
              )
            })}
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">הערות</label>
          <textarea
            value={form.notes}
            onChange={e => field('notes', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
            rows={3}
            placeholder="הערות נוספות (אופציונלי)..."
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-3.5 font-medium text-sm hover:bg-gray-50 transition-colors"
          >
            ביטול
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-2 flex-grow bg-primary hover:bg-primary-dark text-white rounded-xl py-3.5 font-semibold text-base transition-colors disabled:opacity-60"
          >
            {saving ? 'שומרת...' : isEditing ? 'עדכני תור' : 'שמרי תור'}
          </button>
        </div>
      </form>
    </Layout>
  )
}
