'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Mail,
  Phone,
  Calendar,
  UserX,
  X,
  Activity,
  Pill,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react'
import GlassCard from '@/components/shared/GlassCard'
import Modal from '@/components/shared/Modal'
import EmptyState from '@/components/shared/EmptyState'
import { patients, type Patient } from '@/lib/mock-data'

const statusStyles: Record<Patient['status'], string> = {
  active: 'bg-primary/10 text-primary',
  new: 'bg-accent/15 text-accent-foreground',
  inactive: 'bg-muted text-muted-foreground',
}

export default function AdminPatientsPage() {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<Patient['status'] | 'all'>('all')
  const [selected, setSelected] = useState<Patient | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return patients.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.primaryConcern.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter
      return matchesQuery && matchesStatus
    })
  }, [query, statusFilter])

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div className="space-y-1">
        <h1 className="wellness-heading text-3xl">Patient List</h1>
        <p className="text-muted-foreground">Manage and review your {patients.length} patients.</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:max-w-xs sm:flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patients..."
            className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-4 text-foreground placeholder-muted-foreground transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'active', 'new', 'inactive'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium capitalize transition-colors ${
                statusFilter === s
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border/60 text-muted-foreground hover:bg-muted'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={UserX}
          title="No patients found"
          description="Try adjusting your search or filter to find who you're looking for."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filtered.map((p) => (
            <motion.button
              key={p.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelected(p)}
              className="text-left"
            >
              <GlassCard hover className="h-full">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-bold text-white">
                        {p.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{p.name}</p>
                        <p className="truncate text-sm text-muted-foreground">{p.primaryConcern}</p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[p.status]}`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border/50 pt-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={14} className="text-primary" />
                      {p.totalSessions} sessions
                    </span>
                    <span className="text-primary">View details</span>
                  </div>
                </div>
              </GlassCard>
            </motion.button>
          ))}
        </div>
      )}

      {/* Patient detail modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        maxWidthClass="max-w-lg"
        title={selected?.name}
        description={selected?.primaryConcern}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Mail size={15} className="text-primary" />
                {selected.email}
              </span>
              <span className="flex items-center gap-2 text-muted-foreground">
                <Phone size={15} className="text-primary" />
                {selected.phone}
              </span>
            </div>

            <DetailBlock icon={Activity} label="Conditions" items={selected.medicalHistory.conditions} />
            <DetailBlock icon={Pill} label="Medications" items={selected.medicalHistory.medications} />
            <DetailBlock icon={AlertCircle} label="Allergies" items={selected.medicalHistory.allergies} />

            <div className="rounded-xl border border-border/50 bg-muted/40 p-4">
              <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                <ShieldAlert size={15} className="text-accent-foreground" />
                Emergency Contact
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {selected.emergencyContact.name} ({selected.emergencyContact.relationship})
                <br />
                {selected.emergencyContact.phone}
              </p>
            </div>

            <button onClick={() => setSelected(null)} className="glass-button-outline w-full">
              <X size={16} />
              Close
            </button>
          </div>
        )}
      </Modal>
    </div>
  )
}

function DetailBlock({
  icon: Icon,
  label,
  items,
}: {
  icon: typeof Activity
  label: string
  items: string[]
}) {
  return (
    <div>
      <p className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Icon size={15} className="text-primary" />
        {label}
      </p>
      {items.length === 0 ? (
        <p className="mt-1.5 text-sm text-muted-foreground">None reported</p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          {items.map((item) => (
            <span
              key={item}
              className="rounded-full bg-secondary/15 px-2.5 py-1 text-xs font-medium text-secondary-foreground"
            >
              {item}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
