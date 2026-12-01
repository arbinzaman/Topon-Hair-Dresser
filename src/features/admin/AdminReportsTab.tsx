import { useMemo } from 'react'
import { format, subDays } from 'date-fns'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AppointmentRecord, BarberProfile } from '@/types'
import { formatBdt } from '@/utils/format'

interface AdminReportsTabProps {
  appointments: AppointmentRecord[]
  barbers: BarberProfile[]
}

export function AdminReportsTab({ appointments, barbers }: AdminReportsTabProps) {
  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')
  const weekCutoff = format(subDays(today, 6), 'yyyy-MM-dd')
  const monthPrefix = todayStr.slice(0, 7)

  const summary = useMemo(() => {
    const completed = appointments.filter((a) => a.status === 'completed')
    const dailyRevenue = completed
      .filter((a) => a.appointmentDate === todayStr)
      .reduce((s, a) => s + a.priceBdt, 0)
    const weeklyRevenue = completed
      .filter((a) => a.appointmentDate >= weekCutoff)
      .reduce((s, a) => s + a.priceBdt, 0)
    const monthlyRevenue = completed
      .filter((a) => a.appointmentDate.startsWith(monthPrefix))
      .reduce((s, a) => s + a.priceBdt, 0)

    return { dailyRevenue, weeklyRevenue, monthlyRevenue }
  }, [appointments, todayStr, weekCutoff, monthPrefix])

  // Last 7 days trend
  const trendData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = subDays(today, 6 - i)
      const ds = format(d, 'yyyy-MM-dd')
      const dayAppts = appointments.filter((a) => a.appointmentDate === ds)
      return {
        day: format(d, 'EEE dd'),
        bookings: dayAppts.filter((a) => a.status !== 'cancelled').length,
        completed: dayAppts.filter((a) => a.status === 'completed').length,
        revenue: dayAppts
          .filter((a) => a.status === 'completed')
          .reduce((s, a) => s + a.priceBdt, 0),
      }
    })
  }, [appointments, today])

  // Popular Services
  const serviceStats = useMemo(() => {
    const map = new Map<string, { name: string; bookings: number; completed: number }>()
    for (const a of appointments) {
      if (a.status === 'cancelled') continue
      const prev = map.get(a.serviceName) ?? { name: a.serviceName, bookings: 0, completed: 0 }
      prev.bookings += 1
      if (a.status === 'completed') prev.completed += 1
      map.set(a.serviceName, prev)
    }
    return [...map.values()].sort((a, b) => b.bookings - a.bookings)
  }, [appointments])

  // Barber Performance
  const barberStats = useMemo(() => {
    return barbers.map((b) => {
      const mine = appointments.filter((a) => a.barberId === b.id)
      const active = mine.filter((a) => a.status !== 'cancelled')
      const completed = mine.filter((a) => a.status === 'completed')
      return {
        name: b.name,
        total: active.length,
        completed: completed.length,
        cancelled: mine.filter((a) => a.status === 'cancelled').length,
        revenue: completed.reduce((s, a) => s + a.priceBdt, 0),
      }
    })
  }, [appointments, barbers])

  return (
    <div className="space-y-6">
      {/* Revenue Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <p className="font-grotesk text-[11px] font-semibold tracking-[0.16em] text-[#A8A29E] uppercase">
            Daily Revenue
          </p>
          <p className="mt-2 font-clash text-3xl font-semibold text-[#D4FF3F]">
            {formatBdt(summary.dailyRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">Today ({todayStr})</p>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <p className="font-grotesk text-[11px] font-semibold tracking-[0.16em] text-[#A8A29E] uppercase">
            Weekly Revenue
          </p>
          <p className="mt-2 font-clash text-3xl font-semibold text-[#DA7859]">
            {formatBdt(summary.weeklyRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">Last 7 days completed</p>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <p className="font-grotesk text-[11px] font-semibold tracking-[0.16em] text-[#A8A29E] uppercase">
            Monthly Revenue
          </p>
          <p className="mt-2 font-clash text-3xl font-semibold text-[#FAF7F2]">
            {formatBdt(summary.monthlyRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">{format(today, 'MMMM yyyy')}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <h3 className="font-clash text-lg font-semibold">7-Day Appointment Trend</h3>
          <p className="text-xs text-[#A8A29E]">Total active serials vs completed sessions</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B2926" />
                <XAxis dataKey="day" stroke="#A8A29E" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#A8A29E" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141413',
                    borderColor: '#32302C',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="bookings"
                  name="Bookings"
                  stroke="#C45D3E"
                  fill="#C45D3E"
                  fillOpacity={0.28}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#D4FF3F"
                  fill="#D4FF3F"
                  fillOpacity={0.18}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <h3 className="font-clash text-lg font-semibold">Most Booked Barbers</h3>
          <p className="text-xs text-[#A8A29E]">Bookings split between Topon Roy &amp; Diponkar Roy</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barberStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B2926" />
                <XAxis dataKey="name" stroke="#A8A29E" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#A8A29E" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141413',
                    borderColor: '#32302C',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="total" name="Total Serials" fill="#C45D3E" radius={[8, 8, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#7A8E76" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Popular Services Data Table */}
      <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
        <h3 className="font-clash text-lg font-semibold">Most Popular Services &amp; Barber Table</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#F4EFE6]/10 font-grotesk text-[10px] tracking-[0.16em] text-[#93A88E] uppercase">
              <tr>
                <th className="py-2.5 pr-4">Service</th>
                <th className="py-2.5 pr-4">Active Bookings</th>
                <th className="py-2.5">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EFE6]/8">
              {serviceStats.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-6 text-center text-[#A8A29E]">
                    No completed or active bookings yet — metrics will populate live as clients book
                    from `/book`.
                  </td>
                </tr>
              ) : (
                serviceStats.map((row) => (
                  <tr key={row.name}>
                    <td className="py-3 pr-4 font-semibold text-[#FAF7F2]">{row.name}</td>
                    <td className="py-3 pr-4 text-[#DA7859] font-grotesk font-bold">
                      {row.bookings}
                    </td>
                    <td className="py-3 text-[#93A88E] font-grotesk font-bold">{row.completed}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
