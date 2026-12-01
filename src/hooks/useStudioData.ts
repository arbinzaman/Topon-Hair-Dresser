import { useQuery, useQueryClient } from '@tanstack/react-query'
import { studioRepository } from '@/services/studioRepository'

export const STUDIO_KEYS = {
  settings: ['studio', 'settings'] as const,
  services: ['studio', 'services'] as const,
  barbers: ['studio', 'barbers'] as const,
  holidays: ['studio', 'holidays'] as const,
  appointments: ['studio', 'appointments'] as const,
  occupied: (dateStr: string, barberId: string | null) =>
    ['studio', 'occupied', dateStr, barberId ?? 'any'] as const,
  adminSession: ['studio', 'admin-session'] as const,
}

export function useStudioSettings() {
  return useQuery({
    queryKey: STUDIO_KEYS.settings,
    queryFn: () => studioRepository.getSettings(),
  })
}

export function useStudioServices() {
  return useQuery({
    queryKey: STUDIO_KEYS.services,
    queryFn: () => studioRepository.getServices(),
  })
}

export function useStudioBarbers() {
  return useQuery({
    queryKey: STUDIO_KEYS.barbers,
    queryFn: () => studioRepository.getBarbers(),
  })
}

export function useStudioHolidays() {
  return useQuery({
    queryKey: STUDIO_KEYS.holidays,
    queryFn: () => studioRepository.getHolidays(),
  })
}

export function useOccupiedSlots(dateStr: string, barberId: string | null, enabled = true) {
  return useQuery({
    queryKey: STUDIO_KEYS.occupied(dateStr, barberId),
    queryFn: () => studioRepository.getOccupiedSlots(dateStr, barberId),
    enabled: Boolean(dateStr) && enabled,
    staleTime: 1000 * 15,
  })
}

export function useAllAppointments(enabled = true) {
  return useQuery({
    queryKey: STUDIO_KEYS.appointments,
    queryFn: () => studioRepository.getAllAppointments(),
    enabled,
  })
}

export function useAdminSession() {
  return useQuery({
    queryKey: STUDIO_KEYS.adminSession,
    queryFn: () => studioRepository.getAdminSession(),
    retry: false,
  })
}

export function useInvalidateStudio() {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: ['studio'] })
  }
}
