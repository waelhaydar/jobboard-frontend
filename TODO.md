# Views Counter Update Plan

## Tasks
- [ ] Modify `app/jobs/[jobId]/page.tsx` to conditionally increment views only for not logged-in users and only once per job visit using a cookie.

## Details
- Check if user is not logged in (entity is null).
- Check if cookie `viewed_job_${jobId}` is not set.
- If both conditions true, increment views and set cookie with 30-day expiration.
- Use updated job data for the component.

## Followup Steps
- Test for not logged-in users: views should increment only once per job.
- Test for logged-in users: no view increment.
- Verify cookie behavior in browser.
