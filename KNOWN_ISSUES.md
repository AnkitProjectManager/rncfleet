# Known Issues & Todo List

## 🚨 Critical Issues

### 1. Admin Dashboard Page (app/dashboard/admins/page.tsx)
**Status:** ✅ Resolved  
**Update:** `/api/users/stats` now supplies live analytics with role/department breakdowns, and the dashboard page consumes the endpoint without relying on local Zustand state.
**Files touched:** `app/api/users/stats/route.ts`, `app/dashboard/admins/page.tsx`

### 2. Admin Form Permissions (components/dashboard/admin-form.tsx)
**Status:** ✅ Resolved  
**Update:** Centralised admin typings (`types/admin.ts`) ensure permissions are strongly typed. The form stores `AdminPermissions` records instead of `any` arrays and updates now share the same payload contract as the API utilities.
**Files touched:** `types/admin.ts`, `components/dashboard/admin-form.tsx`, `lib/api.ts`

### 3. Auth Config Session Type (auth.config.ts)
**Status:** ✅ Resolved  
**Update:** Custom module augmentation in `types/next-auth.d.ts` now aligns NextAuth session and JWT typing with `"admin" | "fleet_manager"` roles, eliminating casting in callbacks.
**Files touched:** `types/next-auth.d.ts`

### 4. MongoDB Global Type (lib/mongodb.ts)
**Status:** ✅ Resolved  
**Update:** Connection cache now uses a typed `mongooseConnection` singleton with explicit `ConnectOptions`, preventing implicit `any` usage across hot reloads.
**Files touched:** `lib/mongodb.ts`

### 5. Quotations API Type (app/api/quotations/[id]/route.ts)
**Status:** ✅ Resolved  
**Update:** Added lightweight reference resolver to safely handle populated lean documents without resorting to `any`, ensuring ownership checks work for both strings and ObjectIds.
**Files touched:** `app/api/quotations/[id]/route.ts`

---

## ⚠️ Medium Priority

### 6. Role Labels Index Access (components/dashboard/admin-list.tsx)
**Status:** ✅ Resolved  
**Update:** `AdminList` now consumes the shared `Admin` domain types, ensuring `role` is strongly typed and filters leverage the same contract used by the API utilities.
**Files touched:** `components/dashboard/admin-list.tsx`, `types/admin.ts`, `lib/api.ts`

### 7. Vehicle Components Not Migrated
- `components/dashboard/vehicle-form.tsx` - Still uses Zustand
- `components/dashboard/vehicle-list.tsx` - Still uses Zustand
- Same pattern as admin components needed

### 8. Service Request Components Not Migrated
- `components/dashboard/request-form.tsx` - Still uses Zustand
- `components/dashboard/request-list.tsx` - Still uses Zustand

### 9. Dashboard Pages Not Migrated
- `app/dashboard/vehicles/page.tsx` - Uses Zustand
- `app/dashboard/requests/page.tsx` - Uses Zustand
- `app/dashboard/billing/page.tsx` - Uses Zustand

---

## 📝 Low Priority / Nice to Have

### 10. Demo Data Loader
- File: `components/demo-data-loader.tsx`
- Status: No longer needed (using real database)
- Action: Remove file and import from layout

### 11. Zustand Store Cleanup
- File: `lib/store.ts`
- Status: Still contains all data arrays
- Action: Keep only session/UI state, remove data persistence

### 12. Old Role Types
- Files: `lib/admin-roles.ts` and possibly others
- Status: May contain references to removed roles
- Action: Search for and remove:
  - `super_admin`
  - `service_manager`
  - `driver`
  - `viewer`

### 13. Environment Configuration
- File: `.env.local` (not in repo)
- Status: Needs to be created
- Action: Copy from `.env.example` and fill in real values

---

## 🔍 Testing Checklist

Before considering migration complete, test:

- [ ] Login with email/password
- [ ] Login with Google OAuth
- [ ] Create new admin user
- [ ] Edit existing admin user
- [ ] Delete admin user
- [ ] Change user status
- [ ] View user permissions
- [ ] Create vehicle
- [ ] Edit vehicle
- [ ] Delete vehicle
- [ ] Create service request
- [ ] Update service request status
- [ ] Delete service request
- [ ] Create quotation
- [ ] Approve/reject quotation
- [ ] Export CSV (once implemented)
- [ ] Bulk invite (once implemented)
- [ ] Session persistence across page refresh
- [ ] Protected routes redirect to login
- [ ] Role-based access control works

---

## 🚀 Quick Fixes Priority

**Do these first for minimal viable state (✅ Completed):**

1. Fix TypeScript errors in admin-form.tsx (permissions typing) — **done**
2. Fix auth.config.ts session type (extend NextAuth types) — **done**
3. Fix lib/mongodb.ts global typing — **done**
4. Create `/api/users/stats` endpoint for dashboard — **done**
5. Update app/dashboard/admins/page.tsx to use stats API — **done**

**These can wait:**

6. Migrate vehicle components
7. Migrate service request components
8. Migrate dashboard pages
9. Remove demo data loader
10. Clean up Zustand store

---

## 📄 Files Modified in This Session

### Created
- `lib/mongodb.ts` - Mongoose connection
- `lib/mongodb-client.ts` - MongoClient for NextAuth
- `models/User.ts` - User schema
- `models/Vehicle.ts` - Vehicle schema
- `models/ServiceRequest.ts` - Service request schema
- `models/Quotation.ts` - Quotation schema
- `lib/api.ts` - API utility functions
- `scripts/seed.ts` - Database seeding script
- `app/api/users/route.ts` - Users list/create API
- `app/api/users/[id]/route.ts` - Single user CRUD
- `app/api/vehicles/route.ts` - Vehicles API
- `app/api/vehicles/[id]/route.ts` - Single vehicle CRUD
- `app/api/service-requests/route.ts` - Service requests API
- `app/api/service-requests/[id]/route.ts` - Single request CRUD
- `app/api/quotations/route.ts` - Quotations API
- `app/api/quotations/[id]/route.ts` - Single quotation CRUD
- `INTEGRATION_PROGRESS.md` - Detailed progress document
- `KNOWN_ISSUES.md` - This file

### Modified
- `auth.config.ts` - MongoDB integration, Google OAuth
- `.env.example` - Added MongoDB and port 3001
- `package.json` - Added seed script
- `components/dashboard/admin-form.tsx` - API integration
- `components/dashboard/admin-list.tsx` - API integration
- `app/dashboard/admins/page.tsx` - Partial API integration

### Installed Dependencies
- `mongoose` - MongoDB ODM
- `@auth/mongodb-adapter` - NextAuth MongoDB adapter
- `bcryptjs` - Password hashing
- `mongodb` - MongoDB driver
- `tsx` - TypeScript executor for scripts
- `@types/bcryptjs` - Type definitions

---

## 💾 Database Status

**MongoDB URI:** Needs to be set in `.env.local`  
**Connection:** Configured with caching  
**Models:** All 4 models created  
**Seeding:** Script ready, not yet run  
**Indexes:** Will be created on first document insert

**To complete setup:**
1. Start MongoDB server (local or Atlas)
2. Create `.env.local` with MONGODB_URI
3. Run `npm run seed`
4. Verify users created: admin@fleet.io & manager@fleet.io

---

## 🎯 Next Session Focus

1. Fix critical TypeScript errors (should take 15-20 min)
2. Create `.env.local` and run seed script
3. Test login/authentication flow
4. Create stats API endpoint
5. Update admin dashboard to use stats API
6. Document any new issues discovered

**Estimated Time to Production Ready:** 4-6 hours
- Fix TypeScript errors: 30 min
- Complete admin page migration: 1 hour
- Migrate vehicle components: 1.5 hours
- Migrate service request components: 1.5 hours
- Testing and bug fixes: 1-2 hours

---

*Last Updated: Current session*  
*Status: Backend 95% complete, Frontend 40% complete*
