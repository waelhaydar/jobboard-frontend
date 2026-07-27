# Fixes Applied for `/api/employer/jobs` 500 Internal Server Error

## Root Cause Analysis
The 500 error was caused by multiple issues in the Appwrite-based JSON storage integration:

1. **`authMiddleware.ts`** was using `winston` logger (`logger.warn`/`logger.error`) imported from `lib/logger.ts`. If `winston` had configuration issues or failed to initialize, the error responses inside `authMiddleware` wouldn't be returned properly, causing the exception to propagate up to the route handler's catch block → 500 error.

2. **`verifyToken` in `auth.ts`** is a synchronous function, but `authMiddleware` was calling it with `await`. This could cause subtle timing issues in some Next.js runtime environments.

3. **Type mismatch in route handlers**: The `authMiddleware` return type is `NextResponse | AuthResult`, but route handlers were checking `'status' in authResult` which doesn't properly discriminate between the two types. If `authMiddleware` returned an unexpected shape, the code could crash.

4. **employerId type mismatch**: The `employerId` from the JWT token payload vs the Appwrite document could be different types (number vs string). The filter `job.employerId === authResult.employer.id` could fail for all jobs if types don't match.

## Files Modified

### `lib/authMiddleware.ts`
- Removed `logger` import and usage (replaced with `console.warn`/`console.error`)
- Fixed `verifyToken` call to not use `await` (it's synchronous)

### `lib/auth.ts`
- Implemented `getEntityFromToken` with proper dynamic imports

### `lib/serverAuth.ts`
- Removed `logger` import (replaced with `console.error`)

### `lib/employer.ts`
- Replaced `authMiddleware` usage with direct `verifyToken` + `employerStorage.findById` to avoid dependency on the middleware

### `app/api/employer/jobs/route.ts`
- Added `isAuthResult` type guard function using `instanceof NextResponse` check
- Made `employerId` comparison use `String()` for type-safe comparison
- Removed `isHidden`/`isArchived` from POST data (not in Appwrite schema)
- Changed `salaryRange: null` removal (not in Appwrite schema)
- Used `Record<string, any>` for flexible data passing to Appwrite

### `app/api/employer/jobs/[id]/route.ts`
- Replaced manual JWT verification with `authMiddleware` + `isAuthResult` type guard
- Fixed type-safe employerId comparison with `String()`
- Added null-safe fallbacks for all form fields

### `app/api/employer/jobs/[id]/state/route.ts`
- Added `isAuthResult` type guard
- Wrapped entire function in try/catch
- Fixed type-safe employerId comparison

### `app/api/employer/applications/route.ts`
- Added `isAuthResult` type guard
- Fixed type-safe employerId comparison
- Added null-safe array operations

### `app/api/employer/applications/[jobtitle]/[candidatename]/route.ts`
- Added `isAuthResult` type guard
- Fixed type-safe employerId comparison

### `app/api/employer/application-hire/[applicationId]/route.ts`
- Added `isAuthResult` type guard
- Wrapped in try/catch
- Fixed type-safe employerId comparison

