'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  Check,
  X,
  CalendarX2,
} from 'lucide-react'
import GlassCard from '@/components/shared/GlassCard'
import Modal from '@/components/shared/Modal'
import EmptyState from '@/components/shared/EmptyState'
import { allAppointments, type Appointment, type AppointmentStatus } from '@/lib/mock-data'
import { toast } from 'sonner'

const filters: { label: string; value: AppointmentStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
]

const statusStyles: Record<AppointmentStatus, string> = {
  pending: 'bg-accent/15 text-accent-foreground',
  upcoming: 'bg-primary/10 text-primary',
  completed: 'bg-secondary/15 text-secondary-foreground',
  cancelled: 'bg-destructive/10 text-destructive',
}

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>(allAppointments)
  const [activeFilter, setActiveFilter] = useState<AppointmentStatus | 'all'>('all')
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null)

  const filtered = useMemo(
    () =>
      activeFilter === 'all'
        ? appointments
        : appointments.filter((a) => a.status === activeFilter),
    [appointments, activeFilter],
  )

  const handleConfirm = (apt: Appointment) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === apt.id ? { ...a, status: 'upcoming' } : a)),
    )
    toast.success(`Confirmed ${apt.patientName}'s session`)
  }

  const handleCancel = () => {
    if (!cancelTarget) return
    setAppointments((prev) =>
      prev.map((a) => (a.id === cancelTarget.id ? { ...a, status: 'cancelled' } : a)),
    )
    toast.success(`Cancelled ${cancelTarget.patientName}'s session`)
    setCancelTarget(null)
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div className="space-y-1">
        <h1 className="wellness-heading text-3xl">Appointment Management</h1>
        <p className="text-muted-foreground">Review, confirm, and manage all patient sessions.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const count =
            f.value === 'all'
              ? appointments.length
              : appointments.filter((a) => a.status === f.value).length
          const isActive = activeFilter === f.value
          return (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border/60 text-muted-foreground hover:bg-muted'
              }`}
            >
              {f.label}
              <span className="text-xs opacity-70">{count}</span>
            </button>
          )
        })}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No appointments here"
          description="There are no appointments matching this filter right now."
        />
      ) : (
        <motion.div layout className="space-y-4">
          {filtered.map((apt) => {
            const isOnline = apt.type === 'online'
            return (
              <motion.div
                key={apt.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <GlassCard hover>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    {/* Patient */}
                    <div className="flex items-center gap-3 sm:w-56 sm:shrink-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-bold text-white">
                        {apt.patientInitials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{apt.patientName}</p>
                        <p className="truncate text-sm text-muted-foreground">{apt.service}</p>
                      </div>
                    </div>

                    {/* Meta */}
                    <div className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={14} className="text-primary" />
                        {apt.date}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} className="text-primary" />
                        {apt.time}
                      </span>
                      <span className="flex items-center gap-1.5">
                        {isOnline ? <Video size={14} /> : <MapPin size={14} />}
                        {isOnline ? 'Online' : 'In-Person'}
                      </span>
                    </div>

                    {/* Status + actions */}
                    <div className="flex items-center gap-2 sm:shrink-0">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[apt.status]}`}
                      >
                        {apt.status}
                      </span>

                      {apt.status === 'pending' && (
                        <button
                          onClick={() => handleConfirm(apt)}
                          aria-label="Confirm appointment"
                          className="inline-flex items-center justify-center rounded-lg border border-primary/40 bg-primary/10 p-2 text-primary transition-colors hover:bg-primary/20"
                        >
                          <Check size={16} />
                        </button>
                      )}

                      {(apt.status === 'pending' || apt.status === 'upcoming') && (
                        <button
                          onClick={() => setCancelTarget(apt)}
                          aria-label="Cancel appointment"
                          className="inline-flex items-center justify-center rounded-lg border border-border/60 p-2 text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            )
          })}
        </motion.div>
      )}

      {/* Cancel confirmation */}
      <Modal
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title="Cancel this appointment?"
        description={
          cancelTarget
            ? `${cancelTarget.patientName}'s ${cancelTarget.service} on ${cancelTarget.date} at ${cancelTarget.time} will be cancelled.`
            : ''
        }
        footer={
          <>
            <button onClick={() => setCancelTarget(null)} className="glass-button-outline">
              Keep it
            </button>
            <button
              onClick={handleCancel}
              className="glass-button border-destructive bg-destructive text-white hover:brightness-105"
            >
              Cancel appointment
            </button>
          </>
        }
      />
    </div>
  )
}
