# Fixes Applied

## 1. `/api/employer/jobs` 500 Error (Job Creation/Update)
- **Root Cause:** Appwrite has a 25-attribute-per-collection limit. The `jobs` collection was hitting this limit, so `jobIntro`, `keyResponsibilities`, and `requirements` fields couldn't be added as separate attributes.
- **Fix:** Removed these 3 fields from the POST/PUT payloads. They are still embedded inside the `description` field, and the frontend form already has fallback parsing logic to extract them from `description` when reading back.
- **Files changed:**
  - `app/api/employer/jobs/route.ts` — POST handler, stripped `jobIntro`/`keyResponsibilities`/`requirements` from Appwrite payload
  - `app/api/employer/jobs/[id]/route.ts` — PUT handler, same stripping

## 2. 404 on Job Detail Page After Creation
- **Root Cause:** Appwrite's `listDocuments` defaults to returning only 25 documents per page. Jobs beyond the 25th weren't found.
- **Fix:** Added `Query.limit(5000)` to `findAll()` and `findMany()` in `lib/appwriteStorage.ts`.

## 3. Appwrite Schema Extended
- Added missing fields to `jobs` collection: `isHidden`, `hiddenAt`, `isArchived`, `archivedAt`, `hiringFrom`, `hiringForCompany`, `basicMonthlySalaryUSD`, `transportation`, `accommodation`, `freeMeals`, `bonuses`, `companyCar`, `visaProvided`, `annualTicket`, `requiredYearsExperience`, `requiredEducationLevel`, `requiredCareerLevel`, `vacancies`, `applicantLimit`, `views`
- Added missing fields to `candidates` collection: `dob`, `lastJobPosition`, `lastJobLocation`, `resumeUrl`
- **File:** `setup-appwrite.js`

## 4. `/api/auth/register` 500 Error (Candidate Registration)
- **Root Cause 1:** Missing `createdAt` field in the `pendingCandidates.create()` call — Appwrite schema requires it.
- **Root Cause 2:** Was passing `id: normalizedEmail` as a custom document ID — Appwrite IDs can't contain `@` or `.` characters.
- **Fix:** Removed the custom `id`, added `createdAt: new Date().toISOString()`.
- **File:** `app/api/auth/register/route.ts`

## 5. `/api/auth/verify-code` 500 Error (Email Verification)
- **Root Cause:** Was using `findById(normalizedEmail)` and `delete(normalizedEmail)` to look up by email, but documents are created with auto-generated Appwrite IDs.
- **Fix:** Changed to `findAll()` + `find()` by email, then use the actual document `id` for delete/update.
- **File:** `app/api/auth/verify-code/route.ts`

## 6. Job State Management (Hide/Archive/Unhide/Unarchive)
- Fixed `PATCH /api/employer/jobs/[id]/state/route.ts` to properly use `isHidden`/`isArchived`/`hiddenAt`/`archivedAt` fields that now exist in the schema.
- **File:** `app/api/employer/jobs/[id]/state/route.ts`
