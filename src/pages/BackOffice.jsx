import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { he } from 'date-fns/locale'
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import Layout from '../components/Layout'

// ────────────────────────────────────────────────────────────
//  Treatment Types Tab
// ────────────────────────────────────────────────────────────
function TreatmentsTab() {
  const [items, setItems] = useState([])
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', color: '#b5507a' })
  const [addForm, setAddForm] = useState({ name: '', color: '#b5507a' })
  const [adding, setAdding] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    const { data } = await supabase.from('treatment_types').select('*').order('sort_order')
    setItems(data || [])
  }

  const startEdit = (item) => {
    setEditId(item.id)
    setEditForm({ name: item.name, color: item.color })
  }

  const saveEdit = async () => {
    if (!editForm.name.trim()) return
    setSaving(true)
    await supabase.from('treatment_types').update({
      name: editForm.name.trim(),
      color: editForm.color,
    }).eq('id', editId)
    setEditId(null)
    setSaving(false)
    load()
  }

  const deleteItem = async (id, name) => {
    if (!confirm(`למחוק את הטיפול "${name}"?\nכל התורים המשויכים לא יימחקו.`)) return
    await supabase.from('treatment_types').delete().eq('id', id)
    load()
  }

  const addItem = async () => {
    if (!addForm.name.trim()) return
    setSaving(true)
    await supabase.from('treatment_types').insert({
      name: addForm.name.trim(),
      color: addForm.color,
      sort_order: items.length + 1,
    })
    setAddForm({ name: '', color: '#b5507a' })
    setAdding(false)
    setSaving(false)
    load()
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-700 text-sm">סוגי טיפולים</h3>
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1 text-sm text-primary font-medium hover:text-primary-dark"
        >
          <Plus size={16} /> הוסיפי טיפול
        </button>
      </div>

      {/* Add form */}
      {adding && (
        <div className="bg-primary-50 rounded-2xl p-4 border border-primary-100 space-y-3">
          <input
            type="text"
            value={addForm.name}
            onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-primary"
            placeholder="שם הטיפול"
            autoFocus
          />
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-600">צבע:</label>
            <input
              type="color"
              value={addForm.color}
              onChange={e => setAddForm(f => ({ ...f, color: e.target.value }))}
              className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200"
            />
            <span className="text-sm text-gray-500">{addForm.color}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={addItem}
              disabled={saving || !addForm.name.trim()}
              className="flex-1 flex items-center justify-center gap-1.5 bg-primary text-white rounded-xl py-2.5 text-sm font-medium disabled:opacity-60"
            >
              <Check size={15} /> הוסיפי
            </button>
            <button
              onClick={() => setAdding(false)}
              className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-2.5 text-sm"
            >
              ביטול
            </button>
          </div>
        </div>
      )}

      {/* List */}
      {items.map(item => (
        <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          {editId === item.id ? (
            <div className="space-y-3">
              <input
                type="text"
                value={editForm.name}
                onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-primary"
                autoFocus
              />
              <div className="flex items-center gap-3">
                <label className="text-sm text-gray-600">צבע:</label>
                <input
                  type="color"
                  value={editForm.color}
                  onChange={e => setEditForm(f => ({ ...f, color: e.target.value }))}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={saveEdit} disabled={saving} className="flex-1 flex items-center justify-center gap-1 bg-primary text-white rounded-xl py-2 text-sm disabled:opacity-60">
                  <Check size={14} /> שמרי
                </button>
                <button onClick={() => setEditId(null)} className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-2 text-sm">
                  ביטול
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="flex-1 font-medium text-gray-800 text-sm">{item.name}</span>
              <button onClick={() => startEdit(item)} className="p-1.5 hover:bg-primary-50 rounded-lg text-gray-400 hover:text-primary transition-colors">
                <Pencil size={14} />
              </button>
              <button onClick={() => deleteItem(item.id, item.name)} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ────────────────────────────────────────────────────────────
//  Appointments Tab
// ────────────────────────────────────────────────────────────
function AppointmentsTab() {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('upcoming')

  useEffect(() => { load() }, [filter])

  const load = async () => {
    setLoading(true)
    const today = format(new Date(), 'yyyy-MM-dd')
    let query = supabase
      .from('appointments')
      .select('*, clients(id, full_name, phone), treatment_types(id, name, color)')
      .order('appointment_date', { ascending: filter === 'upcoming' })
      .order('appointment_time')

    if (filter === 'upcoming') {
      query = query.gte('appointment_date', today)
    } else {
      query = query.lt('appointment_date', today)
    }

    const { data } = await query.limit(50)
    setAppointments(data || [])
    setLoading(false)
  }

  const deleteApt = async (id, name) => {
    if (!confirm(`למחוק את התור של ${name}?`)) return
    await supabase.from('appointments').delete().eq('id', id)
    load()
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {[['upcoming', 'עתידיים'], ['past', 'עברו']].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFilter(val)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
              filter === val ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-400 text-sm">טוענת...</div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">אין תורים</div>
      ) : (
        appointments.map(apt => {
          const timeStr = apt.appointment_time?.slice(0, 5)
          const clientName = apt.clients?.full_name || 'לקוחה'
          const dateFormatted = apt.appointment_date
            ? format(parseISO(apt.appointment_date), 'dd/MM/yyyy', { locale: he })
            : ''
          return (
            <div key={apt.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-800 text-sm">{clientName}</span>
                    <span className="text-gray-400 text-xs">{dateFormatted} | {timeStr}</span>
                  </div>
                  {apt.treatment_types && (
                    <span
                      className="inline-block text-xs font-medium px-2 py-0.5 rounded-full text-white mt-1.5"
                      style={{ backgroundColor: apt.treatment_types.color }}
                    >
                      {apt.treatment_types.name}
                    </span>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => navigate(`/new-appointment?id=${apt.id}`)} className="p-1.5 hover:bg-primary-50 rounded-lg text-gray-400 hover:text-primary transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => deleteApt(apt.id, clientName)} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}

// ────────────────────────────────────────────────────────────
//  Clients Tab
// ────────────────────────────────────────────────────────────
function ClientsTab() {
  const [clients, setClients] = useState([])
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState({ full_name: '', phone: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    const { data } = await supabase.from('clients').select('*').order('full_name')
    setClients(data || [])
  }

  const startEdit = (c) => {
    setEditId(c.id)
    setEditForm({ full_name: c.full_name, phone: c.phone || '' })
  }

  const saveEdit = async () => {
    if (!editForm.full_name.trim()) return
    setSaving(true)
    await supabase.from('clients').update({
      full_name: editForm.full_name.trim(),
      phone: editForm.phone,
    }).eq('id', editId)
    setEditId(null)
    setSaving(false)
    load()
  }

  const deleteClient = async (id, name) => {
    if (!confirm(`למחוק את הלקוחה ${name}?\nכל התורים שלה יימחקו גם כן.`)) return
    await supabase.from('appointments').delete().eq('client_id', id)
    await supabase.from('clients').delete().eq('id', id)
    load()
  }

  return (
    <div className="space-y-3">
      {clients.map(c => (
        <div key={c.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          {editId === c.id ? (
            <div className="space-y-3">
              <input
                type="text"
                value={editForm.full_name}
                onChange={e => setEditForm(f => ({ ...f, full_name: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-primary"
                autoFocus
              />
              <input
                type="tel"
                value={editForm.phone}
                onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-primary"
                dir="ltr"
                placeholder="טלפון"
              />
              <div className="flex gap-2">
                <button onClick={saveEdit} disabled={saving} className="flex-1 flex items-center justify-center gap-1 bg-primary text-white rounded-xl py-2 text-sm disabled:opacity-60">
                  <Check size={14} /> שמרי
                </button>
                <button onClick={() => setEditId(null)} className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-2 text-sm">
                  ביטול
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-800 text-sm">{c.full_name}</div>
                {c.phone && <div className="text-xs text-gray-400 mt-0.5" dir="ltr">{c.phone}</div>}
              </div>
              <button onClick={() => startEdit(c)} className="p-1.5 hover:bg-primary-50 rounded-lg text-gray-400 hover:text-primary transition-colors">
                <Pencil size={14} />
              </button>
              <button onClick={() => deleteClient(c.id, c.full_name)} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ────────────────────────────────────────────────────────────
//  Main BackOffice Page
// ────────────────────────────────────────────────────────────
const TABS = [
  { key: 'treatments', label: 'טיפולים' },
  { key: 'appointments', label: 'תורים' },
  { key: 'clients', label: 'לקוחות' },
]

export default function BackOffice() {
  const [activeTab, setActiveTab] = useState('treatments')

  return (
    <Layout title="ניהול">
      <div className="p-4 space-y-4">
        {/* Tabs */}
        <div className="flex gap-2 bg-white rounded-2xl p-1 shadow-sm">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === key
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'treatments' && <TreatmentsTab />}
        {activeTab === 'appointments' && <AppointmentsTab />}
        {activeTab === 'clients' && <ClientsTab />}
      </div>
    </Layout>
  )
}
