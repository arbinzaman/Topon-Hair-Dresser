import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight, CalendarDays, MapPin, QrCode } from 'lucide-react'
import type { BarberProfile, BusinessSettings } from '@/types'
import { cn } from '@/utils/cn'

interface AboutTeamSectionProps {
  barbers: BarberProfile[]
  settings: BusinessSettings
}

const ALL_DAYS = ['Sat', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sun']

export function AboutTeamSection({ barbers, settings }: AboutTeamSectionProps) {
  const activeBarbers = barbers.filter((b) => b.isActive)

  return (
    <div className="bg-[#141413] text-[#F4EFE6]">
      {/* ABOUT THE STUDIO — Editorial Men's Barbering Story */}
      <section id="about" className="border-b border-[#F4EFE6]/10 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Wide Studio Image */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7"
            >
              <div className="relative overflow-hidden rounded-[26px] border border-[#F4EFE6]/12 bg-[#1C1B19]">
                <img
                  src="/images/studio-interior.jpg"
                  alt="Topon Hair Dresser men's barber studio atmosphere"
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F4EFE6]/10 bg-[#1A1917] px-5 py-3.5">
                  <span className="inline-flex items-center gap-2 font-grotesk text-[11px] font-medium tracking-[0.16em] text-[#A8A29E] uppercase">
                    <MapPin className="h-3.5 w-3.5 text-[#C45D3E]" />
                    {settings.addressLine}
                  </span>
                  <a
                    href={settings.shopPhotoMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-grotesk text-[11px] font-semibold text-[#D4FF3F] hover:underline"
                  >
                    View Real Shop on Street View
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>

            {/* Studio Philosophy Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <p className="font-grotesk text-xs font-semibold tracking-[0.22em] text-[#C45D3E] uppercase">
                03 / About Topon Hair Dresser
              </p>
              <h2 className="mt-3 font-clash text-4xl leading-[0.98] font-semibold text-[#F4EFE6] sm:text-5xl">
                CRAFT WITHOUT THE WAIT.
              </h2>
              <p className="mt-6 text-base leading-relaxed text-[#F4EFE6]/75">
                Led by master barber <strong className="text-[#FAF7F2]">Topon Roy</strong> alongside{' '}
                <strong className="text-[#FAF7F2]">Diponkar Roy</strong>, Topon Hair Dresser is a
                dedicated men&apos;s barber shop in Nabagram, Rupganj built on clean precision and
                respect for your time.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#A8A29E]">
                Open from 8:00 AM all day (Saturday &amp; Monday–Friday; closed every Sunday), our
                easy QR serial booking lets you pick Haircut or Shave, select your barber, and walk
                straight into your reserved chair.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#F4EFE6]/12 pt-6">
                <div>
                  <p className="font-clash text-2xl font-semibold text-[#F4EFE6]">8:00 AM</p>
                  <p className="mt-1 font-grotesk text-xs text-[#A8A29E]">
                    Morning start with all-day serial slots (Sunday Closed)
                  </p>
                </div>
                <div>
                  <p className="font-clash text-2xl font-semibold text-[#D4FF3F]">QR Ready</p>
                  <p className="mt-1 font-grotesk text-xs text-[#A8A29E]">
                    Scan in-shop QR to book Haircut or Shave with zero fee
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 rounded-full border border-[#F4EFE6]/20 bg-[#1A1917] px-5 py-2.5 font-grotesk text-xs font-semibold tracking-[0.12em] text-[#F4EFE6] uppercase transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
                >
                  <QrCode className="h-4 w-4 text-[#D4FF3F]" />
                  Open Quick QR Booking Page
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* MEET OUR TEAM — Exclusively Topon Roy & Diponkar Roy */}
      <section id="team" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#F4EFE6]/12 pb-10 lg:flex-row lg:items-end">
            <div>
              <p className="font-grotesk text-xs font-semibold tracking-[0.22em] text-[#93A88E] uppercase">
                04 / Our Barbers
              </p>
              <h2 className="mt-3 font-clash text-4xl leading-[0.98] font-semibold text-[#F4EFE6] sm:text-5xl lg:text-6xl">
                MEET THE TEAM.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#A8A29E] sm:text-base">
              Book directly with <span className="text-[#F4EFE6]">Topon Roy</span> or{' '}
              <span className="text-[#F4EFE6]">Diponkar Roy</span> — or choose{' '}
              <span className="text-[#D4FF3F]">Any Available Barber</span> for the fastest open
              serial.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2">
            {activeBarbers.map((barber, idx) => (
              <motion.article
                key={barber.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="group flex flex-col overflow-hidden rounded-[24px] border border-[#F4EFE6]/12 bg-[#1A1917] transition-all duration-300 hover:border-[#C45D3E]/55"
              >
                <div className="relative overflow-hidden bg-[#23221F]">
                  <img
                    src={barber.photoUrl}
                    alt={`${barber.name} — ${barber.role} at Topon Hair Dresser`}
                    loading="lazy"
                    className="aspect-[3/3.5] w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1917] via-transparent to-transparent" />

                  <span className="absolute top-4 left-4 rounded-full bg-[#7A8E76]/92 px-3.5 py-1 font-grotesk text-[11px] font-semibold tracking-[0.12em] text-[#141413] uppercase backdrop-blur-sm">
                    {barber.experienceYears} Yrs Experience
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="font-grotesk text-[11px] font-semibold tracking-[0.18em] text-[#C45D3E] uppercase">
                      {barber.role}
                    </p>
                    <h3 className="mt-1.5 font-clash text-2xl font-semibold text-[#F4EFE6]">
                      {barber.name}
                    </h3>
                    <p className="mt-2 font-grotesk text-xs font-medium text-[#93A88E]">
                      Speciality: {barber.speciality}
                    </p>
                    <p className="mt-3.5 text-sm leading-relaxed text-[#A8A29E]">{barber.bio}</p>

                    {/* Working Days (Sunday OFF) */}
                    <div className="mt-5">
                      <div className="flex items-center justify-between font-grotesk text-[10px] font-semibold tracking-[0.18em] text-[#A8A29E] uppercase">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-[#C45D3E]" />
                          Working Days
                        </span>
                        <span className="text-[#C45D3E]">Sun Closed</span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {ALL_DAYS.map((day) => {
                          const available = barber.workingDays.includes(day)
                          return (
                            <span
                              key={day}
                              className={cn(
                                'rounded-md px-2 py-1 font-grotesk text-[10px] font-semibold tracking-wider uppercase',
                                available
                                  ? 'bg-[#262522] text-[#F4EFE6] border border-[#F4EFE6]/15'
                                  : 'bg-[#C45D3E]/12 text-[#DA7859]/75 border border-[#C45D3E]/30 line-through'
                              )}
                            >
                              {day}
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#F4EFE6]/10 pt-5">
                    <Link
                      to={`/book?barber=${encodeURIComponent(barber.id)}`}
                      className="group/btn flex w-full items-center justify-between rounded-full bg-[#C45D3E] px-5 py-3 font-grotesk text-xs font-bold tracking-[0.14em] text-[#FAF7F2] uppercase transition-all duration-300 hover:bg-[#D4FF3F] hover:text-[#141413]"
                    >
                      <span>Book With {barber.name.split(' ')[0]}</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
