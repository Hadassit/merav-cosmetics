import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { he } from 'date-fns/locale'
import { Pencil, Trash2, MessageCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'

function buildWhatsAppMessage(clientName, dateStr, timeStr, treatmentNames) {
  const dateObj = parseISO(dateStr)
  const hebrewDate = format(dateObj, 'EEEE, d בMMMM yyyy', { locale: he })
  const time = timeStr?.slice(0, 5) || ''
  const treatments = treatmentNames?.length ? `\n💅 ${treatmentNames.join(', ')}` : ''
  const text = `היי ${clientName} 😊\nתזכורת לתור שלך אצל מירב עובדיה קוסמטיקה:\n📅 ${hebrewDate}\n🕐 שעה ${time}${treatments}\n\nמחכה לך! 💄`
  return encodeURIComponent(text)
}

export default function AppointmentCard({ appointment, onDelete, showDate = false }) {
  const navigate = useNavigate()
  const [deleting, setDeleting] = useState(false)

  const { id, clients: client, appointment_treatments, appointment_time, appointment_date, notes } = appointment
  const timeStr = appointment_time?.slice(0, 5)
  const clientName = client?.full_name || 'לקוחה'
  const phone = client?.phone?.replace(/\D/g, '') || ''
  const treatmentNames = appointment_treatments?.map(at => at.treatment_types?.name).filter(Boolean) || []

  const handleDelete = async () => {
    if (!confirm(`למחוק את התור של ${clientName}?`)) return
    setDeleting(true)
    const { error } = await supabase.from('appointments').delete().eq('id', id)
    if (!error) onDelete?.()
    else setDeleting(false)
  }

  const handleWhatsApp = () => {
    const msg = buildWhatsAppMessage(clientName, appointment_date, appointment_time, treatmentNames)
    const url = phone
      ? `https://wa.me/972${phone.replace(/^0/, '')}?text=${msg}`
      : `https://wa.me/?text=${msg}`
    window.open(url, '_blank')
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-800 text-base">{clientName}</span>
            <span className="text-gray-500 text-sm">{timeStr}</span>
          </div>

          {showDate && appointment_date && (
            <div className="text-xs text-gray-400 mt-0.5">
              {format(parseISO(appointment_date), 'EEEE, d בMMMM', { locale: he })}
            </div>
          )}

          {appointment_treatments?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {appointment_treatments.map(at => (
                <span
                  key={at.treatment_type_id}
                  className="inline-block text-xs font-medium px-2.5 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: at.treatment_types?.color }}
                >
                  {at.treatment_types?.name}
                </span>
              ))}
            </div>
          )}

          {notes ? (
            <p className="text-sm text-gray-500 mt-1.5 leading-snug">{notes}</p>
          ) : null}

          {client?.phone && (
            <p className="text-xs text-gray-400 mt-1">{client.phone}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 shrink-0">
          <button
            onClick={handleWhatsApp}
            className="flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 font-medium px-2 py-1 rounded-lg hover:bg-emerald-50 transition-colors"
            title="שלח תזכורת בווטסאפ"
          >
            <MessageCircle size={14} />
            <span>תזכורת</span>
          </button>

          <button
            onClick={() => navigate(`/new-appointment?id=${id}`)}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-primary font-medium px-2 py-1 rounded-lg hover:bg-primary-50 transition-colors"
          >
            <Pencil size={13} />
            <span>עריכה</span>
          </button>

          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 font-medium px-2 py-1 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-40"
          >
            <Trash2 size={13} />
            <span>{deleting ? '...' : 'מחיקה'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
