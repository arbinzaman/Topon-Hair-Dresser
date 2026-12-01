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
  incomes: ['studio', 'erp', 'incomes'] as const,
  expenses: ['studio', 'erp', 'expenses'] as const,
  salaryConfigs: ['studio', 'erp', 'salary-configs'] as const,
  salaryPayments: ['studio', 'erp', 'salary-payments'] as const,
  gallery: ['studio', 'gallery'] as const,
  reviews: ['studio', 'reviews'] as const,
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

export function useIncomeEntries(enabled = true) {
  return useQuery({
    queryKey: STUDIO_KEYS.incomes,
    queryFn: () => studioRepository.getIncomeEntries(),
    enabled,
  })
}

export function useExpenseEntries(enabled = true) {
  return useQuery({
    queryKey: STUDIO_KEYS.expenses,
    queryFn: () => studioRepository.getExpenseEntries(),
    enabled,
  })
}

export function useSalaryConfigs(enabled = true) {
  return useQuery({
    queryKey: STUDIO_KEYS.salaryConfigs,
    queryFn: () => studioRepository.getSalaryConfigs(),
    enabled,
  })
}

export function useSalaryPayments(enabled = true) {
  return useQuery({
    queryKey: STUDIO_KEYS.salaryPayments,
    queryFn: () => studioRepository.getSalaryPayments(),
    enabled,
  })
}

export function useGalleryItems() {
  return useQuery({
    queryKey: STUDIO_KEYS.gallery,
    queryFn: () => studioRepository.getGalleryItems(),
  })
}

export function useCustomerReviews() {
  return useQuery({
    queryKey: STUDIO_KEYS.reviews,
    queryFn: () => studioRepository.getCustomerReviews(),
  })
}

export function useInvalidateStudio() {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: ['studio'] })
  }
}
