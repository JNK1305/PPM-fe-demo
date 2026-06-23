// Placeholder API layer — FRONTEND ONLY.
// These functions simulate network requests and return mock data.
// No backend is connected. Swap the bodies for real fetch() calls later.

import {
  currentPatient,
  patients,
  patientAppointments,
  allAppointments,
  patientMetrics,
  patientMoodTrend,
  patientMoodScore,
  adminStats,
  adminRevenueTrend,
  type Patient,
  type Appointment,
} from '@/lib/mock-data'

// Simulated network latency so loading states are visible in the demo.
const LATENCY = 700

function delay<T>(data: T, ms: number = LATENCY): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms))
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface AuthUser {
  id: string
  name: string
  email: string
  role: 'patient' | 'admin'
  avatarInitials: string
}

// ---------- Auth ----------

export async function login(
  email: string,
  _password: string,
): Promise<ApiResponse<AuthUser>> {
  const isAdmin = email.toLowerCase().startsWith('admin')
  const user: AuthUser = isAdmin
    ? {
        id: 'admin-001',
        name: 'Miss Pooja Ghadge',
        email,
        role: 'admin',
        avatarInitials: 'PG',
      }
    : {
        id: currentPatient.id,
        name: currentPatient.name,
        email: email || currentPatient.email,
        role: 'patient',
        avatarInitials: currentPatient.avatarInitials,
      }

  return delay({
    success: true,
    data: user,
    message: 'Login successful',
  })
}

export async function signup(
  name: string,
  email: string,
  _password: string,
): Promise<ApiResponse<AuthUser>> {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return delay({
    success: true,
    data: {
      id: 'pt-new',
      name,
      email,
      role: 'patient' as const,
      avatarInitials: initials || 'NP',
    },
    message: 'Account created',
  })
}

export async function resetPassword(
  _token: string,
  _newPassword: string,
): Promise<ApiResponse<null>> {
  return delay({
    success: true,
    data: null,
    message: 'Your password has been reset successfully.',
  })
}

// ---------- Appointments ----------

export async function bookAppointment(
  payload: Partial<Appointment>,
): Promise<ApiResponse<Appointment>> {
  const newAppointment: Appointment = {
    id: `apt-${Date.now()}`,
    patientId: currentPatient.id,
    patientName: currentPatient.name,
    patientInitials: currentPatient.avatarInitials,
    service: payload.service ?? 'Individual Therapy',
    therapist: 'Miss Pooja',
    date: payload.date ?? 'Upcoming',
    day: payload.day ?? '--',
    month: payload.month ?? '--',
    dateTime: payload.dateTime ?? new Date().toISOString(),
    time: payload.time ?? '10:00 AM',
    type: payload.type ?? 'online',
    status: 'upcoming',
  }

  return delay({
    success: true,
    data: newAppointment,
    message: 'Appointment booked successfully',
  })
}

export async function cancelAppointment(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return delay({
    success: true,
    data: { id },
    message: 'Appointment cancelled',
  })
}

export async function rescheduleAppointment(
  id: string,
  newDateTime: string,
): Promise<ApiResponse<{ id: string; dateTime: string }>> {
  return delay({
    success: true,
    data: { id, dateTime: newDateTime },
    message: 'Appointment rescheduled',
  })
}

// ---------- Dashboard data ----------

export interface PatientDashboardData {
  metrics: typeof patientMetrics
  moodTrend: typeof patientMoodTrend
  moodScore: number
  appointments: Appointment[]
}

export interface AdminDashboardData {
  stats: typeof adminStats
  revenueTrend: typeof adminRevenueTrend
  patients: Patient[]
  appointments: Appointment[]
}

export async function getDashboardData(
  role: 'patient' | 'admin' = 'patient',
): Promise<ApiResponse<PatientDashboardData | AdminDashboardData>> {
  if (role === 'admin') {
    return delay({
      success: true,
      data: {
        stats: adminStats,
        revenueTrend: adminRevenueTrend,
        patients,
        appointments: allAppointments,
      } as AdminDashboardData,
    })
  }

  return delay({
    success: true,
    data: {
      metrics: patientMetrics,
      moodTrend: patientMoodTrend,
      moodScore: patientMoodScore,
      appointments: patientAppointments,
    } as PatientDashboardData,
  })
}
