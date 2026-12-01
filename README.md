# TOPON HAIR DRESSER

**Premium Men's Barber Studio Website + QR Serial Booking & Admin Management System**

Location: **Nabagram, Rupganj, Narayanganj 1461, Dhaka Division, Bangladesh**  
Team: **Topon Roy** (Founder & Master Barber) & **Diponkar Roy** (Senior Barber)  
Hours: **Opens 8:00 AM All Day · Sunday Weekly Off**  
WhatsApp / Phone: **+880 1727-890037**  
Facebook: https://www.facebook.com/apon.roy.5  
Google Maps Pin: https://maps.app.goo.gl/ksBhgSgB8GVcbyWPA  

---

## Key Routes

| Route | Purpose |
|---|---|
| `/` | Editorial Men's Barber Studio landing page (Services, Team, Gallery, Map & Contact) |
| `/book` (or `/qr`) | **Dedicated QR Scan & Book URL** — mobile-first, zero booking fee, Haircut & Shave slots from 8:00 AM |
| `/track` | Private Customer Serial Lookup (Booking ID + Phone Number), Reschedule & Cancellation |
| `/admin/login` | Protected Admin Dashboard Login |
| `/admin` | Full Admin & Mini-ERP Dashboard (Overview, List + Calendar Appointments, Income Ledger, Expense Manager, Staff Salary & Commission Payroll, P&L Reports, Barbers, Services, Printable Shop QR Poster, Business Settings & Holidays) |

---

## Tech Stack

- **Frontend:** React 19, Vite 6, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, React Router, TanStack Query, React Hook Form, Zod, Recharts, `qrcode.react`
- **Backend (Supabase):** PostgreSQL 15+, Supabase Auth, Supabase Storage, Row Level Security (RLS), GiST Exclusion Constraints (`btree_gist`) for database-level double-booking prevention, atomic RPC serial booking (`TOPON-YYYY-NNNN`)

---

## Local Development

```bash
npm install
npm run dev
```

When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are not configured, the app runs transparently in **Local Studio Mode** (persisting bookings, services, barbers, holidays, and settings in `localStorage` so every workflow can be tested immediately).

---

## Supabase Production Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run:
   - [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql)
   - [`supabase/migrations/0002_seed_data.sql`](supabase/migrations/0002_seed_data.sql)
   - [`supabase/migrations/0003_erp_finance_schema.sql`](supabase/migrations/0003_erp_finance_schema.sql)
3. In **Authentication → Users**, create Topon's admin email + password, copy the generated **User UID**, and run:
   ```sql
   insert into public.admin_users (user_id, email, role)
   values ('YOUR_AUTH_USER_UUID', 'your-admin-email@example.com', 'owner');
   ```
4. Copy `.env.example` to `.env` (or add these in **Vercel Project Settings → Environment Variables**):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```
5. Redeploy — the app automatically switches from Local Studio Mode to live **Supabase Cloud Mode** with full PostgreSQL RLS, Auth RBAC, Storage uploads, and database-level conflict locking.
