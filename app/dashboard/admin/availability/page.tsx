'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, CalendarOff, Plus, Trash2, Save } from 'lucide-react'
import GlassCard from '@/components/shared/GlassCard'
import {
  weeklyAvailability,
  blockedDates,
  type DayAvailability,
  type BlockedDate,
} from '@/lib/mock-data'
import { toast } from 'sonner'

function formatTime(t: string) {
  const [h, m] = t.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${m.toString().padStart(2, '0')} ${period}`
}

export default function AdminAvailabilityPage() {
  const [week, setWeek] = useState<DayAvailability[]>(weeklyAvailability)
  const [blocked, setBlocked] = useState<BlockedDate[]>(blockedDates)
  const [dirty, setDirty] = useState(false)

  const toggleWorking = (day: string) => {
    setWeek((prev) =>
      prev.map((d) => (d.day === day ? { ...d, isWorking: !d.isWorking } : d)),
    )
    setDirty(true)
  }

  const toggleSlot = (day: string, slotId: string) => {
    setWeek((prev) =>
      prev.map((d) =>
        d.day === day
          ? {
              ...d,
              slots: d.slots.map((s) =>
                s.id === slotId ? { ...s, enabled: !s.enabled } : s,
              ),
            }
          : d,
      ),
    )
    setDirty(true)
  }

  const removeBlocked = (id: string) => {
    setBlocked((prev) => prev.filter((b) => b.id !== id))
    setDirty(true)
  }

  const handleSave = () => {
    toast.success('Availability saved successfully!')
    setDirty(false)
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="wellness-heading text-3xl">Availability Management</h1>
          <p className="text-muted-foreground">Set your weekly working hours and block off dates.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={!dirty}
          className="glass-button self-start disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <Save size={18} />
          Save Changes
        </button>
      </div>

      {/* Weekly hours */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Clock size={18} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Weekly Hours</h2>
        </div>

        <div className="space-y-4">
          {week.map((d) => (
            <motion.div key={d.day} layout>
              <GlassCard hover={false}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center justify-between gap-3 sm:w-40 sm:shrink-0">
                    <span className="font-semibold text-foreground">{d.day}</span>
                    <button
                      role="switch"
                      aria-checked={d.isWorking}
                      onClick={() => toggleWorking(d.day)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                        d.isWorking ? 'bg-primary' : 'bg-muted'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                          d.isWorking ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex-1">
                    {!d.isWorking ? (
                      <p className="text-sm text-muted-foreground">Not available</p>
                    ) : d.slots.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No slots configured</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {d.slots.map((s) => (
                          <button
                            key={s.id}
                            onClick={() => toggleSlot(d.day, s.id)}
                            className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                              s.enabled
                                ? 'border-primary/40 bg-primary/10 text-primary'
                                : 'border-border/60 text-muted-foreground line-through opacity-60 hover:opacity-100'
                            }`}
                          >
                            {formatTime(s.start)} – {formatTime(s.end)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Blocked dates */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <CalendarOff size={18} className="text-accent-foreground" />
          <h2 className="text-lg font-semibold text-foreground">Blocked Dates</h2>
        </div>

        <GlassCard hover={false}>
          <div className="space-y-3">
            {blocked.length === 0 ? (
              <p className="text-sm text-muted-foreground">No blocked dates. Add one to take time off.</p>
            ) : (
              blocked.map((b) => (
                <motion.div
                  key={b.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-between rounded-xl border border-border/50 bg-muted/40 p-3.5"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">{b.date}</p>
                    <p className="text-xs text-muted-foreground">{b.label}</p>
                  </div>
                  <button
                    onClick={() => removeBlocked(b.id)}
                    aria-label={`Remove ${b.date}`}
                    className="inline-flex items-center justify-center rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 size={16} />
                  </button>
                </motion.div>
              ))
            )}

            <button
              onClick={() => toast.info('Date picker would open here (demo).')}
              className="glass-button-outline w-full"
            >
              <Plus size={16} />
              Block a date
            </button>
          </div>
        </GlassCard>
      </section>
    </div>
  )
}
