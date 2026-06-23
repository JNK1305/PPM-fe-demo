'use client'

import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  Users,
  CalendarClock,
  Clock,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  CalendarPlus,
  UserPlus,
  XCircle,
  CreditCard,
  type LucideIcon,
} from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import GlassCard from '@/components/shared/GlassCard'
import { SkeletonStats, Skeleton } from '@/components/shared/Skeleton'
import ErrorState from '@/components/shared/ErrorState'
import { getDashboardData, type AdminDashboardData } from '@/lib/api/client'
import { adminRecentActivity, type AdminStat } from '@/lib/mock-data'

const statIcons: Record<string, LucideIcon> = {
  Users,
  CalendarClock,
  Clock,
  IndianRupee,
}

const activityIcons: Record<string, LucideIcon> = {
  booking: CalendarPlus,
  patient: UserPlus,
  cancellation: XCircle,
  payment: CreditCard,
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
}

function formatCurrency(value: number) {
  return `₹${(value / 1000).toFixed(0)}k`
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isError, setIsError] = useState(false)

  const load = useCallback(async () => {
    setIsLoading(true)
    setIsError(false)
    try {
      const res = await getDashboardData('admin')
      setData(res.data as AdminDashboardData)
    } catch {
      setIsError(true)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <p className="text-sm font-medium text-primary">Welcome back</p>
        <h1 className="wellness-heading text-3xl">Practice Overview</h1>
        <p className="text-muted-foreground">A real-time snapshot of your therapy practice.</p>
      </div>

      {isError ? (
        <ErrorState onRetry={load} />
      ) : isLoading || !data ? (
        <div className="space-y-8">
          <SkeletonStats count={4} />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <Skeleton className="h-80 rounded-2xl lg:col-span-3" />
            <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
          </div>
        </div>
      ) : (
        <motion.div
          className="space-y-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Stat tiles */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.stats.map((stat: AdminStat) => {
              const Icon = statIcons[stat.icon] ?? Users
              const TrendIcon = stat.trend === 'up' ? TrendingUp : TrendingDown
              return (
                <GlassCard key={stat.label} hover className="h-full">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon size={20} />
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium ${
                          stat.trend === 'up' ? 'text-primary' : 'text-destructive'
                        }`}
                      >
                        <TrendIcon size={13} />
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      <p className="mt-0.5 text-2xl font-bold text-foreground">{stat.value}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{stat.delta}</p>
                    </div>
                  </div>
                </GlassCard>
              )
            })}
          </motion.div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Revenue */}
            <motion.div variants={itemVariants} className="lg:col-span-3">
              <GlassCard className="h-full">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">Revenue Trend</h2>
                    <p className="text-sm text-muted-foreground">Last 6 months</p>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={data.revenueTrend} margin={{ top: 5, right: 8, left: -8, bottom: 0 }}>
                      <defs>
                        <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="month" stroke="var(--muted-foreground)" tickLine={false} axisLine={false} fontSize={12} />
                      <YAxis
                        stroke="var(--muted-foreground)"
                        tickLine={false}
                        axisLine={false}
                        fontSize={12}
                        width={44}
                        tickFormatter={formatCurrency}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          border: '1px solid var(--border)',
                          borderRadius: '12px',
                          color: 'var(--popover-foreground)',
                        }}
                        formatter={(value) => {
                          const num = typeof value === 'number' ? value : Number(value ?? 0)
                          return [`₹${num.toLocaleString('en-IN')}`, 'Revenue'] as [string, string]
                        }}
                        labelStyle={{ color: 'var(--muted-foreground)' }}
                        cursor={{ stroke: 'var(--primary)', strokeWidth: 1, strokeDasharray: '4 4' }}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="var(--primary)"
                        strokeWidth={3}
                        fill="url(#revFill)"
                        dot={{ fill: 'var(--accent)', stroke: 'var(--card)', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, fill: 'var(--primary)' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>
            </motion.div>

            {/* Sessions per month */}
            <motion.div variants={itemVariants} className="lg:col-span-2">
              <GlassCard className="h-full">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">Sessions</h2>
                    <p className="text-sm text-muted-foreground">Completed per month</p>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={data.revenueTrend} margin={{ top: 5, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="month" stroke="var(--muted-foreground)" tickLine={false} axisLine={false} fontSize={12} />
                      <YAxis stroke="var(--muted-foreground)" tickLine={false} axisLine={false} fontSize={12} width={28} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          border: '1px solid var(--border)',
                          borderRadius: '12px',
                          color: 'var(--popover-foreground)',
                        }}
                        cursor={{ fill: 'color-mix(in oklab, var(--primary) 10%, transparent)' }}
                      />
                      <Bar dataKey="sessions" fill="var(--secondary)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>
            </motion.div>
          </div>

          {/* Recent activity + pending */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <motion.div variants={itemVariants} className="lg:col-span-3">
              <GlassCard>
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
                  <ul className="space-y-1">
                    {adminRecentActivity.map((item) => {
                      const Icon = activityIcons[item.type] ?? CalendarPlus
                      return (
                        <li
                          key={item.id}
                          className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-muted/50"
                        >
                          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Icon size={15} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm text-foreground text-pretty">{item.text}</p>
                            <p className="text-xs text-muted-foreground">{item.time}</p>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </GlassCard>
            </motion.div>

            <motion.div variants={itemVariants} className="lg:col-span-2">
              <GlassCard className="h-full">
                <div className="flex h-full flex-col space-y-4">
                  <h2 className="text-lg font-semibold text-foreground">Needs Attention</h2>
                  <div className="rounded-xl border border-accent/30 bg-accent/10 p-4">
                    <p className="text-sm font-medium text-foreground">
                      {data.appointments.filter((a) => a.status === 'pending').length} pending appointments
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Review and confirm requests from patients.
                    </p>
                  </div>
                  <div className="flex-1" />
                  <Link href="/dashboard/admin/appointments" className="glass-button-outline w-full">
                    Review appointments
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
