'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Calendar, Clock, MapPin, Video, Plus, X, CheckCircle2, CalendarClock } from 'lucide-react'
import GlassCard from '@/components/shared/GlassCard'

const upcomingAppointments = [
  {
    id: 1,
    service: 'Individual Therapy',
    date: 'Tomorrow',
    day: '22',
    month: 'Mar',
    dateTime: '2024-03-22T14:00',
    time: '2:00 PM',
    therapist: 'Miss Pooja',
    type: 'online',
  },
  {
    id: 2,
    service: 'Anxiety Counseling',
    date: 'Thursday, Mar 28',
    day: '28',
    month: 'Mar',
    dateTime: '2024-03-28T15:00',
    time: '3:00 PM',
    therapist: 'Miss Pooja',
    type: 'offline',
  },
]

const pastAppointments = [
  {
    id: 3,
    service: 'Stress Management',
    date: 'Mar 15, 2024',
    day: '15',
    month: 'Mar',
    time: '2:00 PM',
    therapist: 'Miss Pooja',
    notes: 'Discussed breathing techniques and progress on coping strategies.',
  },
  {
    id: 4,
    service: 'Individual Therapy',
    date: 'Mar 8, 2024',
    day: '08',
    month: 'Mar',
    time: '3:30 PM',
    therapist: 'Miss Pooja',
    notes: 'Explored childhood patterns affecting current relationships.',
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
}

function DateBlock({ day, month, accent = false }: { day: string; month: string; accent?: boolean }) {
  return (
    <div
      className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border ${
        accent
          ? 'border-primary/30 bg-primary/10 text-primary'
          : 'border-border/60 bg-card/50 text-muted-foreground'
      }`}
    >
      <span className="text-xl font-bold leading-none">{day}</span>
      <span className="mt-1 text-[11px] font-medium uppercase tracking-wide">{month}</span>
    </div>
  )
}

export default function AppointmentsPage() {
  return (
    <motion.div
      className="mx-auto w-full max-w-4xl space-y-10"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="wellness-heading text-3xl">My Appointments</h1>
          <p className="text-muted-foreground">A calm overview of your therapy journey.</p>
        </div>
        <Link href="/appointment-booking" className="glass-button-accent self-start sm:self-auto">
          <Plus size={18} />
          New Appointment
        </Link>
      </motion.div>

      {/* Upcoming — Timeline */}
      <motion.section variants={itemVariants} className="space-y-5">
        <div className="flex items-center gap-2">
          <CalendarClock size={18} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Upcoming Sessions</h2>
        </div>

        <div className="relative pl-5 sm:pl-6">
          {/* Timeline rail */}
          <span className="absolute left-[7px] top-2 bottom-2 w-px bg-border sm:left-[9px]" aria-hidden />
          <div className="space-y-5">
            {upcomingAppointments.map((apt) => {
              const isOnline = apt.type === 'online'
              return (
                <motion.div key={apt.id} variants={itemVariants} className="relative">
                  {/* Timeline node */}
                  <span className="absolute -left-5 top-6 h-3.5 w-3.5 rounded-full border-2 border-primary bg-card sm:-left-6" aria-hidden />
                  <GlassCard hover>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <DateBlock day={apt.day} month={apt.month} accent />

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold text-foreground">{apt.service}</h3>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              isOnline ? 'bg-primary/10 text-primary' : 'bg-secondary/15 text-secondary-foreground'
                            }`}
                          >
                            {isOnline ? <Video size={12} /> : <MapPin size={12} />}
                            {isOnline ? 'Online Video Call' : 'In-Person'}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">with {apt.therapist}</p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <Calendar size={14} className="text-primary" />
                            {apt.date}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock size={14} className="text-primary" />
                            {apt.time}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 sm:flex-col sm:items-stretch">
                        <button className="glass-button-outline flex-1 px-4 py-2 text-sm sm:flex-none">
                          Reschedule
                        </button>
                        <button
                          aria-label="Cancel appointment"
                          className="inline-flex items-center justify-center rounded-lg border border-border/60 p-2 text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              )
            })}
          </div>
        </div>
      </motion.section>

      {/* Past — Timeline */}
      <motion.section variants={itemVariants} className="space-y-5">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={18} className="text-secondary" />
          <h2 className="text-lg font-semibold text-foreground">Past Sessions</h2>
        </div>

        <div className="relative pl-5 sm:pl-6">
          <span className="absolute left-[7px] top-2 bottom-2 w-px bg-border sm:left-[9px]" aria-hidden />
          <div className="space-y-5">
            {pastAppointments.map((apt) => (
              <motion.div key={apt.id} variants={itemVariants} className="relative">
                <span className="absolute -left-5 top-6 h-3.5 w-3.5 rounded-full border-2 border-border bg-card sm:-left-6" aria-hidden />
                <GlassCard hover>
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <DateBlock day={apt.day} month={apt.month} />
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-foreground">{apt.service}</h3>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/15 px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                          <CheckCircle2 size={12} />
                          Completed
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Calendar size={14} />
                          {apt.date}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock size={14} />
                          {apt.time}
                        </span>
                        <span>with {apt.therapist}</span>
                      </div>
                      <div className="rounded-xl border border-border/50 bg-muted/40 p-3.5">
                        <p className="text-sm text-foreground text-pretty">
                          <span className="font-medium text-primary">Session notes</span>
                          <span className="mt-1 block text-muted-foreground">{apt.notes}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>
    </motion.div>
  )
}
