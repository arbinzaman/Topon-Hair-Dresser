import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { LanguageProvider } from '@/i18n/LanguageContext'
import { DemoExperienceBar } from '@/components/DemoExperienceBar'
import { HomePage } from '@/pages/HomePage'

const BookingPage = lazy(() =>
  import('@/pages/BookingPage').then((m) => ({ default: m.BookingPage }))
)
const TrackBookingPage = lazy(() =>
  import('@/pages/TrackBookingPage').then((m) => ({ default: m.TrackBookingPage }))
)
const AdminLoginPage = lazy(() =>
  import('@/pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
)
const AdminDashboardPage = lazy(() =>
  import('@/pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: 1,
    },
  },
})

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#141413] text-[#F4EFE6]">
      <span className="font-grotesk text-xs tracking-[0.2em] text-[#93A88E] uppercase">
        Loading Topon Hair Dresser…
      </span>
    </div>
  )
}

export function App() {
  return (
    <LanguageProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <DemoExperienceBar />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/book" element={<BookingPage />} />
              <Route path="/qr" element={<BookingPage />} />
              <Route path="/track" element={<TrackBookingPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </QueryClientProvider>
    </LanguageProvider>
  )
}

export default App
