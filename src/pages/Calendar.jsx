import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  format, startOfMonth, endOfMonth,
  startOfWeek, endOfWeek, eachDayOfInterval,
  isSameMonth, isSameDay, addMonths, subMonths, parseISO
} from 'date-fns'
import { he } from 'date-fns/locale'
import { ChevronRight, ChevronLeft, Plus } from 'lucide-react'
import { supabase } from '../lib/supabase'
import Layout from '../components/Layout'
import AppointmentCard from '../components/AppointmentCard'

const DAY_HEADERS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳']

export default function Calendar() {
  const navigate = useNavigate()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchMonthAppointments = useCallback(async () => {
    setLoading(true)
    const start = format(startOfMonth(currentMonth), 'yyyy-MM-dd')
    const end = format(endOfMonth(currentMonth), 'yyyy-MM-dd')

    const { data } = await supabase
      .from('appointments')
      .select('*, clients(id, full_name, phone), appointment_treatments(treatment_type_id, treatment_types(id, name, color))')
      .gte('appointment_date', start)
      .lte('appointment_date', end)
      .order('appointment_time')

    setAppointments(data || [])
    setLoading(false)
  }, [currentMonth])

  useEffect(() => { fetchMonthAppointments() }, [fetchMonthAppointments])

  // Group appointments by date string
  const byDate = appointments.reduce((acc, apt) => {
    const d = apt.appointment_date
    if (!acc[d]) acc[d] = []
    acc[d].push(apt)
    return acc
  }, {})

  // Calendar grid
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd })

  const selectedStr = format(selectedDate, 'yyyy-MM-dd')
  const selectedApts = byDate[selectedStr] || []

  const goToPrevMonth = () => setCurrentMonth(m => subMonths(m, 1))
  const goToNextMonth = () => setCurrentMonth(m => addMonths(m, 1))

  return (
    <Layout title="יומן">
      <div className="p-4 space-y-4">

        {/* Month Navigation */}
        <div className="flex items-center justify-between bg-white rounded-2xl px-4 py-3 shadow-sm">
          <button onClick={goToPrevMonth} className="p-1.5 rounded-full hover:bg-primary-50 text-primary transition-colors">
            <ChevronRight size={20} />
          </button>
          <h2 className="font-bold text-gray-800 text-base">
            {format(currentMonth, 'MMMM yyyy', { locale: he })}
          </h2>
          <button onClick={goToNextMonth} className="p-1.5 rounded-full hover:bg-primary-50 text-primary transition-colors">
            <ChevronLeft size={20} />
          </button>
        </div>

        {/* Calendar */}
        <div className="bg-white rounded-2xl shadow-sm p-3">
          {/* Day Headers */}
          <div className="grid grid-cols-7 mb-2">
            {DAY_HEADERS.map(d => (
              <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
            ))}
          </div>

          {/* Day Grid */}
          <div className="grid grid-cols-7 gap-1">
            {days.map(day => {
              const dateStr = format(day, 'yyyy-MM-dd')
              const dayApts = byDate[dateStr] || []
              const inMonth = isSameMonth(day, currentMonth)
              const isSelected = isSameDay(day, selectedDate)
              const isToday = isSameDay(day, new Date())

              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDate(day)}
                  className={`
                    relative flex flex-col items-center justify-start rounded-xl py-1.5 px-0.5 min-h-[52px] transition-colors
                    ${!inMonth ? 'opacity-25' : ''}
                    ${isSelected ? 'bg-primary text-white' : isToday ? 'bg-primary-50 text-primary' : 'hover:bg-gray-50'}
                  `}
                >
                  <span className={`text-sm font-semibold leading-none ${isSelected ? 'text-white' : isToday ? 'text-primary' : 'text-gray-700'}`}>
                    {format(day, 'd')}
                  </span>
                  {dayApts.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-0.5 mt-1">
                      {dayApts.slice(0, 4).map((apt, i) => (
                        <div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: isSelected ? 'rgba(255,255,255,0.8)' : (apt.appointment_treatments?.[0]?.treatment_types?.color || '#b5507a') }}
                        />
                      ))}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Selected Day Header */}
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">
            {format(selectedDate, 'EEEE, d בMMMM', { locale: he })}
            {selectedApts.length > 0 && (
              <span className="mr-2 text-sm font-normal text-gray-400">({selectedApts.length} תורים)</span>
            )}
          </h3>
          <button
            onClick={() => navigate('/new-appointment', { state: { date: selectedStr } })}
            className="flex items-center gap-1 text-sm text-primary font-medium hover:text-primary-dark transition-colors"
          >
            <Plus size={16} />
            תור חדש
          </button>
        </div>

        {/* Appointments for selected day */}
        {loading ? (
          <div className="text-center py-10 text-gray-400 text-sm">טוענת תורים...</div>
        ) : selectedApts.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <div className="text-3xl mb-2">📭</div>
            <div className="text-sm">אין תורים ביום זה</div>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedApts.map(apt => (
              <AppointmentCard key={apt.id} appointment={apt} onDelete={fetchMonthAppointments} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
