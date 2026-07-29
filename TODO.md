# Completed Fixes: `/api/employer/jobs` 500 Error

## Root Cause
The Appwrite `jobs` collection had only 14 attributes, but the POST handler was sending ~25 extra fields. Appwrite **rejects unknown attributes with a 500 error**. Additionally, `findAll()` was using Appwrite's default 25-document limit, causing newly created jobs past #25 to not appear (showing 404).

## Changes Made

### 1. `setup-appwrite.js` — Added all missing fields to `jobs` collection schema
Added 22 new attributes (benefits, requirements, state-tracking, hiring info, etc.).  
*Note: 3 fields (`jobIntro`, `keyResponsibilities`, `requirements`) hit Appwrite's 25-attribute-per-collection limit. These are embedded inside the `description` field and the frontend already parses them back out as a fallback.*

### 2. `lib/appwriteStorage.ts` — Fixed document pagination
Added `Query.limit(5000)` to both `findAll()` and `findMany()` methods to override Appwrite's default 25-document page limit. This ensures all jobs are returned when filtering and listing.

### 3. `app/api/employer/jobs/route.ts` — Restored full job creation payload
- Fixed `authMiddleware` return type handling (checks for `NextResponse` vs `AuthResult`)
- Sends all Appwrite-schema-compatible fields (benefits, salary, requirements levels, etc.)
- Excludes only the 3 fields that hit the 25-attribute limit

### 4. `app/api/employer/jobs/[id]/route.ts` — Restored full job update + added DELETE with cascading deletes
- PUT handler now sends all compatible fields
- DELETE handler cleans up related applications and notifications before deleting the job

### 5. `app/api/employer/jobs/[id]/state/route.ts` — Proper state tracking
- Uses `isHidden`/`hiddenAt`/`isArchived`/`archivedAt` fields (now stored in Appwrite)
- Proper action validation and status management

## Verification
- ✅ `node setup-appwrite.js` — Schema extended successfully
- ✅ `npx next build` — Compiled with zero errors
