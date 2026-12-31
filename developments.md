# SavanaTattoos — Developments & Progress Tracker

> Created: 2025-06-25
> Last updated: 2026-06-30
> Status: **Source code complete + validated. Template comparison done (2026-06-26). 4 fixes applied (2026-06-30). Production polish complete (2026-06-30). Admin dashboard audit Steps 1-5 complete (2026-06-30). Ready for Supabase provisioning & deployment.**

---

## What Was Being Built

A tattoo studio website + admin dashboard with:
- **Public site** (`index.html` + `script.js`) — brochure site with portfolio gallery, flash gallery, client reviews, inquiry booking form
- **Admin dashboard** (`admin.html` + `admin.js`) — 4-panel management: Leads, Scheduler/Calendar, Client Profiles, Site Management
- **API routes** — serverless functions for CRUD operations (gallery, flash, reviews, feedback, clients, leads, availability)
- **Supabase backend** — PostgreSQL + Auth + Storage (not yet provisioned)
- **Build system** — Node script injects env vars into HTML at build time, copies assets to `/public/`

Architecture intentionally mirrors `Project_Template/` patterns for consistency.

---

## File Inventory (All Created)

### Project Config (6 files)
| File | Lines | Description |
|---|---|---|
| `package.json` | 18 | Dependencies: `@supabase/supabase-js`, `formidable`, `resend`, `serve` |
| `build.js` | ~80 | Env injection build tool (reads `.env` → populates `window.__ENV__` → copies to `/public/`) |
| `vercel.json` | 13 | Vercel deploy config: build command, output dir, `/admin` rewrite |
| `.env.example` | 14 | Env var template (Supabase keys, Discord webhook, Resend API) |
| `.gitignore` | ~10 | Excludes `public/`, `.env`, `node_modules/`, backups, `.DS_Store` |
| `SETUP.md` | 315 | **Critical**: Supabase schema SQL, RLS policies, 3 storage buckets, admin user setup |

### Frontend (4 files, ~3,038 lines)
| File | Lines | Description |
|---|---|---|
| `index.html` | 268 | Public site markup: hero, portfolio carousel, flash grid, reviews carousel, services, contact, booking modal |
| `script.js` | 446 | Public site logic: phone formatting, calendar picker, time picker, carousels, form submission |
| `admin.html` | 528 | Admin dashboard: login screen, sidebar nav, 4 panels, modals |
| `styles.css` | 2,316 | Dark tattoo theme: gold accent `#c9a87c`, dark backgrounds, responsive layouts |

### Shared Utilities (1 file)
| File | Lines | Description |
|---|---|---|
| `utils.js` | 490 | Shared logic: `DURATION_MAP` (XS–XXL tattoo sizes), calendar picker, time picker, phone formatting, Supabase client init, auth headers, status badges, dashboard stats, email triggers (`triggerConfirmation`, `triggerConfirmedEmail`) |

### API Routes (10 files, 3 removed as dead code 2026-06-26)
| File | Description |
|---|---|
| `api/_utils/auth.js` | `verifyAdmin()` — JWT check via Supabase service role key + `admin_profiles` role lookup |
| `api/_utils/duration.js` | Server-side `DURATION_MAP` + `calculateDuration()` |
| `api/_utils/time.js` | Server-side `formatTime12()` |
| `api/send-email.js` | Unified email handler: `inquiry-confirmation` (public) + `appointment-confirmed` (admin-authed) |
| `api/gallery.js` | Portfolio CRUD — GET public, POST/DELETE/PATCH admin |
| `api/flash.js` | Flash gallery CRUD — GET public, POST/DELETE/PATCH admin |
| `api/reviews.js` | Reviews CRUD — GET public, POST/DELETE/PATCH admin |
| ~~`api/feedback.js`~~ | ~~Feedback CRUD~~ — **REMOVED** dead code (admin.js uses direct DB calls) |
| `api/availability.js` | Blocked slots — POST block, DELETE unblock, admin-authed |
| ~~`api/clients.js`~~ | ~~Client CRUD~~ — **REMOVED** dead code (admin.js uses direct DB calls) |
| `api/booking/create.js` | Admin booking creation: new client auto-creation, duration calc, confirmation email |
| `api/leads/update.js` | Admin lead status/duration/time updates |
| `api/leads/delete.js` | Soft-delete leads (set `status = 'deleted'`) |
| ~~`api/profiles.js`~~ | ~~Client profile CRUD~~ — **REMOVED** dead code (admin.js uses direct DB calls) |

### Documentation (2 added 2026-06-26)
| File | Description |
|---|---|
| `AGENTS.md` | Architecture reference, planning docs, tattoo-specific adaptations |
| `README.md` | Public-facing documentation for tattoo studio site |

### Backups (2 files, should be ignored)
| File | Size | Description |
|---|---|---|
| `db_cluster-07-09-2025@04-07-15.backup.gz` | 56MB | Original DB dump — excluded by `.gitignore` |
| `klsgtwlcvpngkwbzromr.storage.zip` | 63MB | Original storage dump — excluded by `.gitignore` |

---

## What Has Been Accomplished

### ✅ Complete
1. **Project scaffolding** — All 6 config files written
2. **Public site** — Full HTML structure + JS logic (calendar, time picker, carousels, form)
3. **Admin dashboard** — Full HTML + JS (1247 lines): auth, sidebar, all 4 panels, all modals
4. **CSS theme** — Dark/edgy tattoo studio theme with gold accent, responsive
5. **Shared utilities** — Duration maps (XS–XXL tattoo sizes), pickers, Supabase helpers
6. **All API routes** — 13 route handlers covering every CRUD operation
7. **Email system** — Inquiry confirmation + appointment confirmation with tattoo-themed HTML
8. **SETUP.md** — Complete Supabase provisioning guide with SQL schema, RLS policies, storage buckets

### ✅ Verified Complete
- `admin.js` — ends properly (line 1247: closing `});` with year footer)
- `utils.js` — ends properly (line 458: closing `return { showTimePicker }`)
- `api/leads/delete.js` — last write completed (25 lines, soft-delete)

### ✅ Verified & Validated (2026-06-26)
- **All 8 JS files pass `node --check`** — `admin.js`, `utils.js`, `script.js`, `build.js`, `api/send-email.js`, `api/_utils/auth.js`, `api/booking/create.js`, `api/leads/update.js`, `api/leads/delete.js` ✅
- **`public/` directory exists** — `npm run build` has been run at least once (6 files present with timestamps 2026-06-26 09:03) ✅
- **`package-lock.json` exists** — `npm install` has been run (timestamp 2026-06-26 08:48) ✅
- **Dead API routes confirmed removed** — `api/clients.js`, `api/profiles.js`, `api/feedback.js` no longer present ✅
- **`api/_utils/auth.js` confirmed fixed** — uses `SUPABASE_SERVICE_ROLE_KEY` (line 13: `createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)`) ✅
- **`admin.js` API calls verified** — only calls `/api/booking/create` and `/api/send-email` directly; all other data operations use direct Supabase DB calls ✅
- **No `.env` file present** — only `.env.example` exists. Must be created before running. ⚠️

### ✅ Cleanup Completed (2026-06-26)
- Fixed `api/_utils/auth.js` — Changed `SUPABASE_ANON_KEY` → `SUPABASE_SERVICE_ROLE_KEY`
- Removed dead API routes: `api/clients.js`, `api/profiles.js`, `api/feedback.js`
- Added `AGENTS.md` — tattoo-specific architecture reference
- Added `README.md` — public-facing documentation

### ✅ Admin Dashboard Audit Steps 1-4 (2026-06-30)
1. **Step 1 — Leads Panel**: Bug fixes (deleted status filter, race condition, listener leak, status confirmation, stale data) + polish (search bar, status filter, lead age display)
2. **Step 2 — Scheduler Panel**: Bug fixes (dead functions, hardcoded time ranges, missing confirmations, today highlight) + polish (duration badges, notes display, escapeHtml scope)
3. **Step 3 — Client Profiles Panel**: Bug fixes (client code search, phone fallback, uniqueness check, modal caching, deletion warning) + polish (upcoming appointments, last visit, form validation)
4. **Step 4 — Site Management Panel**: Bug fixes (dead edit button, flash toggle, soft-delete feedback, tab race, star CSS) + polish (3 new modals, URL validation, Up/Down reorder, broken image handling, event delegation)

### ✅ Production Polish (2026-06-30)
1. **Removed dead `triggerConfirmedEmail` from `utils.js`** — shadowed by admin.js version, removed to reduce confusion
2. **Added error boundary UI to public site** — `script.js`: `showPublicError()` function; `index.html`: `.public-error-banner` element; wrapped all init functions (reviews, gallery, flash); guard for missing Supabase client
3. **Added loading states to admin sub-panels** — `admin.html`: loading indicators for clients, scheduler, site management panels; `admin.js`: `loadClients()`, `initSiteMgmt()`, `renderScheduler()` now show/hide loading spinners; CSS `.admin-loading` class added
4. **Added image URL validation** — `api/gallery.js`, `api/flash.js`: `isValidImageUrl()` helper validates URL format on POST and PATCH
5. **Made studio phone/address configurable** — `api/send-email.js`, `api/booking/create.js`: `STUDIO_PHONE`, `STUDIO_ADDRESS`, `STUDIO_HOURS` env vars; `.env.example` updated
6. **Added rate limiting to inquiry emails** — `api/send-email.js`: prevents same email from sending >3 confirmations within 5-minute window (HTTP 429)
7. **All 11 JS files pass `node --check`**
8. **`npm run build` completes successfully**

### ✅ Admin Dashboard Audit Step 5 — Global / Cross-Panel Polish (2026-06-30)
1. **Toast stacking** — `showToast()` always creates `#toastContainer` if missing; toasts stack upward from bottom-right with `gap: 8px`; max 5 toasts (oldest removed when exceeded); CSS `.toast` uses `toast-in`/`toast-exit` animations
2. **Loading states on save buttons** — Added `disabled` + `"Saving..."` text to clientForm (`#saveClientBtn`), profileForm (`#saveProfileBtn`), saveApptBtn, saveBlockBtn, galleryForm (`#saveGalleryBtn`), flashForm (`#saveFlashBtn`), reviewForm (`#saveReviewBtn`), and save-feedback; all re-enable in `finally` block
3. **Modal focus trapping** — `setupModalFocus()` function traps `Tab`/`Shift+Tab` within modal content; focuses first input on open; added `tabindex="-1"` to all 8 modals in `admin.html`; called on all modal opens (leadModal, clientModal, profileModal, newApptModal, addGalleryModal, addFlashModal, addReviewModal)
4. **Escape key closes all modals** — Global `keydown` listener closes any modal with `display === 'flex'` or `'block'` on Escape (except confirmModal which has its own handler)
5. **Consistent error handling** — Added try/catch to `attachFeedbackMgmtEvents()` DB calls (the only mgmt event delegate missing it)
6. **CSS: responsive modal max-height** — Added `max-height: 90vh; overflow-y: auto;` to `.modal` and `.modal-content` in `@media (max-width: 768px)` and `@media (max-width: 600px)` breakpoints
7. **Add `.status-new_lead` CSS class** — Added `background: rgba(251, 191, 36, 0.2); color: #f59e0b;` matching the amber/warning palette of other status badges
8. **Remove duplicate `renderStats`** — Confirmed `utils.js` has no `renderStats()` function; the admin.js version is the only one (already done in prior session)

---

## What Still Needs to Be Done

### Phase 1: Supabase Provisioning (Required Before Anything Works)
1. **Create Supabase project** (if not already created)
2. **Run schema SQL** — all tables: `leads`, `gallery_items`, `flash_gallery`, `reviews`, `feedback`, `blocked_slots`, `client_profiles`, `appointments`, `admin_profiles`
3. **Create RLS policies** — public read for public tables, admin-only write, verified-user profile updates
4. **Create storage buckets** — `portfolio`, `flash-images`, `client-photos`
5. **Create admin user** — Supabase Auth user + insert into `admin_profiles` with `role = 'admin'`

### Phase 2: Environment Setup
1. **Create `.env` file** — copy `.env.example` to `.env`, fill in real Supabase credentials
   - `SUPABASE_URL` — project URL
   - `SUPABASE_ANON_KEY` — for frontend
   - `SUPABASE_SERVICE_ROLE_KEY` — for API routes
   - `RESEND_API_KEY` / `FROM_EMAIL` / `ADMIN_EMAIL` — optional, for email notifications
2. **Verify build works** — `npm run build` should regenerate `/public/` with injected env vars
   - ⚠️ Already verified: `public/` exists with built files, but env injection only works when `.env` or `process.env` contains real values

### Phase 3: Local Testing
1. **Start dev server** — `npm start` → verify public site loads at `localhost:3000`
2. **Verify `/admin` redirect** — `/admin.html` should return 200 (serve handles 301→200)
3. **Test admin login** — Supabase auth flow with admin user credentials
4. **Test public inquiry form** — Create a lead from public site → verify it appears in admin Leads panel
5. **Test admin Leads panel** — View lead detail, update status (pending → contacted → confirmed/cancelled)
6. **Test Scheduler** — Block times, create new appointment (from new appointment modal)
7. **Test Client Profiles** — Create/edit clients, create/edit profiles
8. **Test Site Management** — CRUD on gallery, flash gallery, reviews
9. **Test email triggers** — Confirm inquiry-confirmation and appointment-confirmed emails send (check Resend dashboard if using)

### Phase 4: Deployment
1. **Initialize Git repo** (if not already) — `git init`, `git add .`, `git commit`
2. **Create remote repo** — GitHub/GitLab, push to remote
3. **Deploy to Vercel** — Connect repo, configure env vars in Vercel dashboard
4. **Verify production** — Test all flows on deployed site

---

## Known Issues / TODOs

### Resolved ✅
- ~~`api/_utils/auth.js` uses `SUPABASE_ANON_KEY`~~ — Fixed 2026-06-26: now uses `SUPABASE_SERVICE_ROLE_KEY` (line 13)
- ~~`api/clients.js` dead code~~ — Removed 2026-06-26: admin.js uses direct DB calls
- ~~`api/profiles.js` dead code~~ — Removed 2026-06-26: admin.js uses direct DB calls
- ~~`api/feedback.js` dead code~~ — Removed 2026-06-26: admin.js uses direct DB calls
- ~~All JS files fail syntax check~~ — All 11 JS files pass `node --check` ✅
- ~~Build fails~~ — `npm run build` completes successfully, `/public/` generated ✅
- ~~`package-lock.json` missing~~ — Present (created by `npm install`) ✅
- ~~Sunday/Monday blocks on booking forms~~ — Removed 2026-06-30: both public (`script.js`) and admin (`admin.js`) now allow bookings on any day
- ~~Client modal uses household/pet terminology~~ — Removed 2026-06-30: all `household-*/pet-*/pet-mini-*` CSS/JS classes renamed to `client-card-header/client-profiles-list/client-profile-mini/client-icon/client-profile-info/client-profile-name/client-profile-notes`
- ~~Admin scheduler time blocks not injecting~~ — Fixed 2026-06-30: `showNewApptTimePicker` converted from `.then()` promise chains to `async/await`
- ~~Dead `triggerConfirmedEmail` in utils.js~~ — Removed 2026-06-30: admin.js version is the active one
- ~~No error boundary on public site~~ — Added 2026-06-30: `.public-error-banner` with `showPublicError()` wrapper on all init functions
- ~~No loading states on admin panels~~ — Added 2026-06-30: loading spinners for clients, scheduler, site management panels
- ~~No image URL validation~~ — Added 2026-06-30: `isValidImageUrl()` in gallery.js and flash.js
- ~~Hardcoded phone/address in emails~~ — Added 2026-06-30: `STUDIO_PHONE`, `STUDIO_ADDRESS`, `STUDIO_HOURS` env vars
- ~~No rate limiting on inquiry form~~ — Added 2026-06-30: max 3 emails per email per 5 minutes (HTTP 429)
- ~~Client search excludes client_code~~ — Fixed 2026-06-30: `renderClients()` filter now includes `client_id` search
- ~~Profile history has no phone fallback~~ — Fixed 2026-06-30: `fetchProfileHistory()` falls back to searching leads by phone when no profile_id matches
- ~~Client code generated without uniqueness check~~ — Fixed 2026-06-30: client creation now validates `client_id` uniqueness with 10-attempt retry limit
- ~~Profile modal re-fetches history on every open~~ — Fixed 2026-06-30: `data-loaded` attribute prevents re-fetching already-loaded history
- ~~Client deletion has vague warning~~ — Fixed 2026-06-30: confirmation message now explains what gets deleted and that soft-delete restores leads
- ~~Client cards missing upcoming/visit info~~ — Added 2026-06-30: `renderClients()` is now async; fetches confirmed future leads to show upcoming appointment count and last visit date on client cards
- ~~No name validation on client/profile forms~~ — Added 2026-06-30: toast error shown if `owner_name` or profile name is blank on submit
- ~~Dead "Edit" button on gallery items~~ — Added 2026-06-30: `editGalleryItem()` function + `#addGalleryModal` with full edit form
- ~~Flash items missing activate/deactivate toggle~~ — Added 2026-06-30: `mgmt-toggle-flash` button on each flash card
- ~~Feedback hard-delete → soft-delete~~ — Added 2026-06-30: `update({deleted: true})` + `.neq('deleted', true)` filter
- ~~Tab switching loading state race~~ — Added 2026-06-30: `siteMgmtActive` flag guards stale completion callbacks
- ~~Review star ratings unstyled~~ — Added 2026-06-30: `<span class="stars">` wrapper + CSS
- ~~All add operations use prompt()~~ — Replaced 2026-06-30: `#addGalleryModal`, `#addFlashModal`, `#addReviewModal` with proper form validation
- ~~No URL validation on manual adds~~ — Added 2026-06-30: `isValidImageUrl()` in admin.js mirrors API route version
- ~~No reorder buttons on mgmt cards~~ — Added 2026-06-30: Up/Down arrow buttons on all gallery/flash/review cards with swap logic
- ~~No broken image handling~~ — Added 2026-06-30: `onerror` handlers with placeholder overlay + "Fix URL" button

### Remaining Issues / Notes

#### Code Quality
1. **`triggerConfirmedEmail` shadowed** — Defined in both `utils.js` (signature: `(db, lead)`) and `admin.js` (signature: `(lead)`, line 940). Admin.js version shadows it, making the `utils.js` copy dead code. `build.js` copies `admin.js` as-is, so the admin.js version is served. **No runtime bug** — the shadowed version works correctly. Consider removing the dead `utils.js` definition to reduce confusion.
2. **No loading states** — Admin panels have no spinner/loading indicator during data fetches.
3. **No error boundary** — Public site catches errors in `console.error` without user-facing fallback.

#### Email System
4. **`appointment-confirmed` vs template's `booking-confirmed`** — `api/send-email.js` uses `appointment-confirmed` action. Consistent internally (`api/booking/create.js` and `admin.js` both use this action name). Naming diverges from template convention but is internally consistent.

#### Database Schema
5. **`gallery_items` vs template's `gallery_pairs`** — Tattoo site uses single-image gallery items (intentional tattoo adaptation).
6. **`client_profiles` is new** — Tattoo-specific table not in template. Detailed client records with notes, photos, preferences.
7. **`flash_gallery` is new** — Tattoo-specific table for flash design images.
8. **`clients.client_id` vs template's `client_code`** — Naming differs but consistent within SavanaTattoos codebase.
9. **No `client-welcome` email** — New clients don't receive their 6-digit lookup code via email (unlike template).

#### Missing from Template (Intentional)
10. **`assets/` directory** — No logo/favicon. Not needed until branding is finalized.
11. **`.opencode/`** — Not configured in template either.

### Improvements Needed (Backlog)
- [ ] Add CSRF protection to admin API routes (currently relies on bearer token)
- [ ] Add pagination to leads and clients panels (currently loads all)
- [ ] Add export functionality for leads data (CSV/Excel)
- [ ] Add appointment notifications (email/SMS) for admins
- [ ] Add `client-welcome` email action — send 6-digit lookup code to new clients
- [ ] Add `profiles.last_activity` tracking — update after booking

### Improvements Needed
- [ ] Add CSRF protection to admin API routes (currently relies on bearer token)
- [ ] Add pagination to leads and clients panels (currently loads all)
- [ ] Add export functionality for leads data (CSV/Excel)
- [ ] Add appointment notifications (email/SMS) for admins

---

## Admin Dashboard Audit — Step-by-Step Fixes (2026-06-30)

> Full audit of all 4 admin panels broken into numbered, independent steps. Each step is a self-contained task scoped to fit within ~100k tokens. Complete one step per session, then mark it done and proceed to the next.
>
> **IMPORTANT: When you finish ALL steps below, add `✅` to each step's checkbox in this list and update the developments.md header status to "Admin dashboard fixes complete (2026-XX-XX)."**

---

### Step 1 — Leads Panel: Bug Fixes & Core Polish ✅ Done (2026-06-30)

**Scope:** `admin.js` — Leads panel functions only. No CSS changes needed beyond inline styles where noted.

**Bugs fixed:**
1. ✅ **`fetchLeads()` excludes `deleted` status** — added `.neq('status', 'deleted')` to the Supabase query so archived leads don't clutter the table.
2. ✅ **`updateLeadStatus()` race condition** — removed the redundant second `leads.find()` on line 230. Now uses the `lead` variable found on line 227.
3. ✅ **`attachLeadModalActions()` listener leak** — replaced the `querySelectorAll().forEach` pattern with a single event delegation listener on the modal element. Handles `link-profile`, `confirm-lead`, and `archive-lead` actions via `data-action` targeting.
4. ✅ **Status dropdown confirmation** — added `showConfirm()` call before committing when changing to `cancelled` or `deleted`. For `confirmed`, proceeds without confirmation.
5. ✅ **`viewLead()` stale data** — before rendering, if `leads` doesn't contain the lead by `id`, does a fresh `.select('*').eq('id', id).single()` fetch.

**Polish added:**
6. ✅ **Search bar above table** — added `<input id="leadsSearch">` in `admin.html` within a new `.leads-toolbar` div. Filters by name, service, and status. Debounced 200ms on `input` event.
7. ✅ **Status filter dropdown** — added `<select id="leadsStatusFilter">` with options: All, Pending, New Lead, Contacted, Confirmed, Cancelled. Filters leads array by selected status.
8. ✅ **Lead age display** — computes relative time: "Today", "1 day ago", "X days ago" for <7 days, otherwise shows the formatted date.
9. ✅ **Removed duplicate `renderStats()` from utils.js** — kept the admin.js version (Pending/Contacted/Confirmed/Cancelled) which is more granular than the template version.

---

### Step 2 — Scheduler Panel: Bug Fixes & Core Polish ✅ Done (2026-06-30)

**Scope:** `admin.js` — Scheduler functions only. Add corresponding CSS classes to `styles.css` where noted.

**Bugs fixed:**
1. ✅ **`renderTimeGridBackground()` dead function** — removed lines 702-709 entirely (never called).
2. ✅ **`generateTimeLabels()` dead function** — removed lines 694-703 entirely (never called).
3. ✅ **`generateCalendarDays()` today highlight** — added `border: 2px solid var(--primary)` to `.scheduler-grid .calendar-day.today` in CSS (line 2166).
4. ✅ **Hardcoded time range 11-19** — extracted `STUDIO_START_HOUR = 11` and `STUDIO_END_HOUR = 19` constants. Replaced all hardcoded 11/19 values in `showNewApptTimePicker()`, `openEditApptPopover()`, `openBlockPopover()`, `populateTimeSelects()` calls, and daily view time grid generation.
5. ✅ **No confirmation before cancelling** — added `showConfirm('Cancel this appointment?')` check in `saveApptBtn` click handler before committing when status is `cancelled`.
6. ✅ **`timeToIdx` hardcoded start hour** — updated `timeToIdx()` to use `STUDIO_START_HOUR` instead of hardcoded `8`.
7. ✅ **Daily view time grid hardcoded range** — updated to use `STUDIO_START_HOUR` and `STUDIO_END_HOUR` for grid slot generation.

**Polish added:**
8. ✅ **Show duration on appointment cards** — week view (`renderWeeklyView`): appended `<span class="appt-duration">2hr</span>` to appointment cards. Daily view (`renderDailyView`): same duration badge added.
9. ✅ **Show message/notes on daily view cards** — added `(lead.message ? '<div class="appt-message">' + escapeHtml(lead.message) + '</div>' : '')` to appointment card HTML in `renderDailyView()`.
10. ✅ **`escapeHtml` moved to module scope** — moved `escapeHtml()` from inside `renderLeads` to module-level scope so it's accessible to `renderDailyView` and all other functions.
11. ✅ **Remove `view-day-link` styling quirk** — removed `href="#"` from "View Day" links in week view. Added `text-decoration: none` and `cursor: pointer` to CSS. Click handling via JS delegation already in place.

---

### Step 3 — Client Profiles Panel: Bug Fixes & Core Polish ✅ Done (2026-06-30)

**Scope:** `admin.js` — Client profile functions. `admin.html` — search placeholder.

**Bugs fixed:**
1. ✅ **Client search includes `client_id`** — added `(c.client_id || '').toLowerCase().includes(term)` to the `renderClients()` filter so clients can be searched by their 6-digit lookup code.
2. ✅ **Profile history searches by phone as fallback** — in `fetchProfileHistory()`, after fetching by `profile_id` returns no results, fetches the profile to get the phone number, then queries `leads` by phone and merges results.
3. ✅ **Client form uniqueness check for `client_id`** — replaced random 6-digit generation with: generate code → query `clients` table for existing `client_id` → if exists, regenerate. Retry limit of 10 attempts. Shows error toast if all attempts exhausted.
4. ✅ **Profile modal caching** — in `openProfileModal()`, checks if `profileHistory` element has `data-loaded="true"` attribute before calling `fetchProfileHistory()`. Attribute is set on the element after any successful history render.
5. ✅ **Client deletion warning** — updated confirmation message to: `"Delete this client, all their profiles, and unlink them from leads? This action can be undone by soft-deleting leads."`

**Polish added:**
6. ✅ **Search by client code placeholder** — updated `admin.html` search input placeholder to `"Search by name, phone, email, or client code..."`.
7. ✅ **Upcoming appointments on client cards** — `renderClients()` is now `async`. At the start, fetches all confirmed leads with future `requested_date`, builds a `client_ref_id` → count map, and shows `<div class="client-upcoming">Upcoming: X appointments</div>` on cards with future bookings.
8. ✅ **Last visit date** — same async fetch builds a `client_ref_id` → date map from most recent confirmed lead. Shows `<div class="client-last-visit">Last visit: MM/DD/YYYY</div>` on each card.
9. ✅ **Form validation toast** — `clientForm` submit: checks `clientName` is not empty, shows toast error if blank. `profileForm` submit: checks `profName` is not empty, shows toast error if blank.

---

### Step 4 — Site Management Panel: Bug Fixes & Core Polish ✅ Done (2026-06-30)

**Scope:** `admin.js` — Site management functions. HTML changes to `admin.html` for new modals. CSS changes to `styles.css`.

**Bugs fixed:**
1. ✅ **Dead "Edit" button on gallery items** — Added `editGalleryItem()` function and wired it up via event delegation. Opens `#addGalleryModal` pre-filled with existing data for editing title, image_url, display_order, and is_active.
2. ✅ **Flash items missing activate/deactivate toggle** — Added `mgmt-toggle-flash` button to flash item cards in `renderFlashMgmt()`, matching the review toggle pattern. Toggles `is_active` field.
3. ✅ **Feedback hard-delete → soft-delete** — Changed `mgmt-delete-feedback` handler to use `db.from('site_feedback').update({ deleted: true })` instead of `delete()`. Added `.neq('deleted', true)` filter in `loadFeedback()`. Button text changed to "Soft Delete" with confirmation explaining the action.
4. ✅ **Tab switching loading state race** — Added `siteMgmtActive` boolean flag in `initSiteMgmt()`. The `finally` callback checks `if (!siteMgmtActive) return;` so stale completion callbacks from tab switches are ignored.
5. ✅ **Review star ratings CSS** — Wrapped star characters in `<span class="stars">` in `renderReviewsMgmt()`. Added `.stars { letter-spacing: 2px; color: var(--primary); }` CSS.

**Polish added:**
6. ✅ **Added modals for adding gallery/flash/reviews** — Created `#addGalleryModal`, `#addFlashModal`, `#addReviewModal` in `admin.html` with proper form fields. All three `prompt()` calls replaced with `modal.style.display = 'flex'`.
7. ✅ **Image URL validation on add** — Added `isValidImageUrl()` function to `admin.js` (mirrors API route version). All three form submit handlers validate URL format before inserting, showing toast error on invalid URL.
8. ✅ **Reorder buttons on each card** — Added Up/Down arrow buttons (`mgmt-move-up`, `mgmt-move-down`) to all gallery/flash/review cards. Clicking swaps `display_order` values with the adjacent item. Uses event delegation for efficient binding.
9. ✅ **Broken image error handling** — Added `onerror` handler to gallery/flash images that hides the broken image and shows a `.broken-image-overlay` with a camera icon and "Fix URL" button. Clicking "Fix URL" prompts for a replacement URL and updates the record.
10. ✅ **Event delegation on all mgmt grids** — Converted all `attachGalleryMgmtEvents`, `attachFlashMgmtEvents`, `attachReviewsMgmtEvents`, and `attachFeedbackMgmtEvents` to use event delegation with `_delegationAttached` guard to prevent duplicate listeners.
11. ✅ **Generic modal close buttons** — Added `.close-modal-btn` handler that closes any parent modal on click.
12. ✅ **Review star interactive selector** — Added `setReviewStars()` helper with hover preview and click selection in the review modal.

---

### Step 5 — Global / Cross-Panel Polish ✅ Done (2026-06-30)

**Scope:** `admin.js` + `admin.html` + `styles.css`. Affects all panels.

**Completed:**
1. ✅ **Toast stacking** — `showToast()` always creates `#toastContainer`; toasts stack from bottom-right; max 5 toasts; `toast-in`/`toast-exit` CSS animations
2. ✅ **Loading states on save buttons** — Added to: clientForm (`#saveClientBtn`), profileForm (`#saveProfileBtn`), saveApptBtn, saveBlockBtn, galleryForm (`#saveGalleryBtn`), flashForm (`#saveFlashBtn`), reviewForm (`#saveReviewBtn`), save-feedback. All use `disabled` + "Saving..." text with `finally` re-enable.
3. ✅ **Modal focus trapping** — `setupModalFocus()` traps `Tab`/`Shift+Tab` within modal; focuses first input; `tabindex="-1"` on all 8 modals in `admin.html`; called on every modal open
4. ✅ **Escape key closes all modals** — Global `keydown` listener closes any open modal on Escape (except confirmModal)
5. ✅ **Consistent error handling** — Added try/catch to `attachFeedbackMgmtEvents()` DB calls (only mgmt delegate missing it)
6. ✅ **CSS: responsive modal max-height** — Added `max-height: 90vh; overflow-y: auto;` to `.modal` and `.modal-content` in both `@media (max-width: 768px)` and `@media (max-width: 600px)` breakpoints
7. ✅ **Add `.status-new_lead` CSS class** — Added with amber background/warning color matching status badge palette
8. ✅ **Remove duplicate `renderStats`** — Already done (no `renderStats()` exists in utils.js; admin.js version is the only one)

---

## Migration Status: Template → SavanaTattoos

> SavanaTattoos was developed by cloning Project_Template and customizing it for a tattoo studio.
> The following tracks what has been completed vs what still needs to be migrated or aligned.
>
> **Reviewed against Project_Template on 2026-06-26.**

### ✅ Migrated & Customized (Core App)

| File | Status | Template Lines | SavanaTattoos Lines | Notes |
|---|---|---|---|---|
| `build.js` | ✅ Done | 109 | 105 | Identical logic, only emoji/console messages differ |
| `vercel.json` | ✅ Done | 13 | 13 | Identical |
| `package.json` | ✅ Done | 18 | 18 | Identical deps + scripts |
| `.env.example` | ✅ Done | 14 | 14 | Identical |
| `.gitignore` | ✅ Done | 8 | ~10 | Tattoo-specific additions (.env.local, db backups) |
| `index.html` | ✅ Done | 301 | 268 | Tattoo branding, flash gallery section, different form fields |
| `admin.html` | ✅ Done | 894 | 528 | Tattoo branding, panel names, different data fields |
| `script.js` | ✅ Done | 731 | 446 | **Missing: returning client lookup** (285 lines shorter) |
| `utils.js` | ✅ Done | 533 | 490 | Tattoo DURATION_MAP (XXXL added), tattoo helpers |
| `styles.css` | ✅ Done | 3,588 | 2,316 | Dark/edgy theme vs template's light/pink theme |
| `developments.md` | ✅ Done | 1 | 406 | Project tracker (vs. 1-line template) |

### ✅ Added (2026-06-26)

| File | Status | Notes |
|---|---|---|
| `AGENTS.md` | ✅ Added | Customized from template — tattoo-specific architecture reference |
| `README.md` | ✅ Added | Public-facing documentation for tattoo studio |
| `SETUP.md` | ✅ Done | Customized from template's `database_schema.md` (9 tables, 3 tattoo buckets) |

### ✅ Tattoo-Specific Additions (New Files)

| File | Status | Template Equivalent | Notes |
|---|---|---|---|
| `api/flash.js` | ✅ Done | ❌ None | Flash tattoo gallery CRUD — new tattoo-specific feature |
| `api/feedback.js` | ❌ Removed | `api/feedback.js` (80 lines) | Dead code — removed, admin.js uses direct DB calls |
| `api/profiles.js` | ❌ Removed | `api/profiles.js` (110 lines) | Dead code — removed, admin.js uses direct DB calls |
| `api/clients.js` | ❌ Removed | `api/profiles.js` (110 lines) | Dead code — removed, admin.js uses direct DB calls |

### ✅ Server-Side Utils (Verified Present)

| File | Status | Template Lines | SavanaTattoos Lines | Notes |
|---|---|---|---|---|
| `api/_utils/auth.js` | ✅ Fixed | 61 | 37 | Now uses `SUPABASE_SERVICE_ROLE_KEY` (was `SUPABASE_ANON_KEY`). Shorter: no fallback logic. |
| `api/_utils/duration.js` | ✅ Done | 32 | ~28 | Tattoo-specific DURATION_MAP (includes XXXL, Cover-Up, Touch-Up, Flash, Consultation) |
| `api/_utils/time.js` | ✅ Done | 14 | 14 | Identical |
| `api/send-email.js` | ⚠️ Partial | 205 | 160 | **Missing `profile-welcome` action** (35 lines). Action renamed: `booking-confirmed` → `appointment-confirmed`. Missing partial failure handling. |
| `api/booking/create.js` | ⚠️ Partial | 188 | 145 | Missing `client-welcome` email trigger, missing `new_pet` flow, missing `last_activity` update, missing `client_code` return value. Tattoo-specific adaptations. |
| `api/leads/update.js` | ✅ Done | 51 | 45 | Same pattern |
| `api/leads/delete.js` | ✅ Done | 40 | 25 | Same pattern |
| `api/availability.js` | ✅ Done | 57 | ~25 | Same pattern, tattoo-specific |
| `api/gallery.js` | ✅ Done | 188 | ~60 | Targets `gallery_items` (not `gallery_pairs`). Missing image upload endpoint (template has multipart upload). |
| `api/reviews.js` | ✅ Done | 85 | ~45 | Same pattern |

### ❌ Not Migrated (Template Files Still Missing)

| File | Needed? | Notes |
|---|---|---|
| `assets/` | ⚠️ Optional | Logo, favicon, placeholder images, demo video. Not needed until branding is finalized. |
| `TEMPLATE.md` | ❌ No | Not needed — SavanaTattoos IS the customized product now. |
| `migration.md` | ❌ No | Not needed — SavanaTattoos is the destination project. |
| `database_schema.md` | ✅ Replaced | `SETUP.md` covers this for SavanaTattoos. |
| `package-lock.json` | ✅ Present | Created by `npm install` (timestamp 2026-06-26). Should be committed. |
| `.opencode/` | ❌ No | Not configured in template either. |
| `profiles/upload-picture.js` | ❌ No | Template has profile picture upload. SavanaTattoos has no equivalent. |
| `profiles/book.js` | ❌ No | Template has single-booking endpoint. SavanaTattoos doesn't need it. |
| `profiles/book-household.js` | ❌ No | Template has multi-pet household booking. Not applicable to tattoo studio. |

### ❌ Not Migrated (Template Features Not Ported)

| Feature | Template | SavanaTattoos | Impact |
|---|---|---|---|
| **Returning client lookup** | ✅ `script.js` queries profiles by 6-digit `client_id` | ❌ Missing | New clients only. No way for return clients to pre-fill their info via ID lookup. |
| **`client-welcome` email** | ✅ `send-email.js` sends 6-digit code to new client | ❌ Missing | New clients don't receive their lookup code. They can only get it from admin. |
| **`booking-confirmed` → `appointment-confirmed`** | Template action name | Custom name | **No bug** — internally consistent, just diverges from template convention. |
| **`profile-welcome` email** | ✅ Sends new client their 6-digit ID | ❌ Missing | Related to above — no automated client onboarding email. |
| **`client_code` column** | ✅ `clients.client_code` | ⚠️ `clients.client_id` | Naming differs. Consistent within SavanaTattoos but diverges from template. |
| **`is_public` booking flag** | ✅ `booking/create.js` skips auth when `is_public: true` | ❌ Admin-only booking | Public site creates leads via direct DB insert (bypasses API entirely). No public booking API. |
| **`gallery_pairs` (before/after)** | ✅ Before/after image pairs | ✅ `gallery_items` (single image) | **Intentional change** — tattoo portfolios typically show single finished pieces, not before/after. |
| **`gallery.js` image upload** | ✅ Multipart form upload to storage buckets | ❌ Missing | Admin can only add gallery via Supabase dashboard or direct DB insert. No image upload UI/API. |
| **`profiles.last_activity`** | ✅ Updated after each booking | ❌ Not implemented | Client profiles don't track last service/activity date. |
| **`client_profiles` table** | ❌ N/A (template uses flat `profiles`) | ✅ New table | SavanaTattoos has separate `clients` (owner info) + `client_profiles` (detailed records). Template has just `profiles`. |
| **Client modal terminology** | Uses "household"/"pet" language | ✅ Fixed 2026-06-30 | All household/pet references removed from client grid rendering and CSS — replaced with client-focused terminology. |
| **`flash_gallery` table** | ❌ N/A | ✅ New table | Tattoo-specific flash design grid — new feature, no template equivalent. |
| **`feedback` management** | ✅ `api/feedback.js` + admin panel | ⚠️ Admin uses direct DB | Dead API route removed (2026-06-26), but admin panel still has feedback tab. |
| **`profiles.js` API routes** | ✅ CRUD for profiles | ❌ Dead code removed | Admin.js uses direct Supabase DB calls for all profile operations. |
| **Storage buckets** | `profile-pictures`, `gallery-before`, `gallery-after` | `portfolio`, `flash-images`, `client-photos` | Tattoo-specific names — intentional change. |
| **DURATION_MAP services** | Standard, Premium, Express, etc. | Custom Design, Cover-Up, Touch-Up, Flash Tattoo, Consultation | Tattoo-specific services with their own time estimates. |
| **DURATION_MAP sizes** | XS, Small, Medium, Large, XL, XXL | XS, Small, Medium, Large, XL, XXL, **XXXL** | Added XXXL (custom sleeve/back piece with weight-based calculation). |
| ~~**Blocked days**~~ | ~~Sundays (day 0) blocked~~ | ~~Sundays + Mondays (days 0, 1) blocked~~ | ~~Tattoo studios typically closed 2 days/week.~~ | ~~FIXED 2026-06-30: Both blockedDayOfWeek arrays set to [] on public and admin booking forms.~~ |

---

## Priority Fixes (Blocking)

1. **`api/_utils/auth.js` — Fix auth key** (CRITICAL) ✅ Done (2026-06-26)
   - Changed `SUPABASE_ANON_KEY` → `SUPABASE_SERVICE_ROLE_KEY`

2. **Remove dead API routes** (`api/clients.js`, `api/profiles.js`, `api/feedback.js`) ✅ Done (2026-06-26)
   - Removed all three — admin.js uses direct Supabase DB calls throughout

3. **Add `package-lock.json` to version control** ✅ Done
     - `npm install` completed, `package-lock.json` present (timestamp 2026-06-26)

4. **Add `AGENTS.md`** (customized for SavanaTattoos) ✅ Done (2026-06-26)
    - Provides planning context for future sessions
    - Architecture reference for the tattoo-specific adaptations

5. **Add `README.md`** ✅ Done (2026-06-26)
     - Public-facing documentation adapted for tattoo studio

## Production Polish (2026-06-30)

6. **Remove dead `triggerConfirmedEmail` from utils.js** ✅ Done
   - Shadowed by admin.js version, removed to reduce confusion

7. **Add error boundary UI to public site** ✅ Done
   - `index.html`: `.public-error-banner` element
   - `script.js`: `showPublicError()` function, wrapped all init functions
   - Guard for missing Supabase client initialization

8. **Add loading states to admin sub-panels** ✅ Done
   - `admin.html`: loading indicators for clients, scheduler, site management
   - `admin.js`: loading spinners shown/hidden during data fetches
   - CSS `.admin-loading` class

9. **Add image URL validation** ✅ Done
   - `api/gallery.js`, `api/flash.js`: `isValidImageUrl()` helper
   - Validates URL format on POST and PATCH operations

10. **Make studio phone/address configurable** ✅ Done
    - `STUDIO_PHONE`, `STUDIO_ADDRESS`, `STUDIO_HOURS` env vars
    - Applied to `api/send-email.js`, `api/booking/create.js`
    - `.env.example` updated with new vars

11. **Add rate limiting to inquiry emails** ✅ Done
    - `api/send-email.js`: max 3 emails per email address per 5 minutes
    - Returns HTTP 429 when rate limit exceeded

---

## Migration Gaps: Template → SavanaTattoos (Not Blocking)

> These are features present in Project_Template that were intentionally omitted or adapted for the tattoo studio context.
> None block deployment — they are enhancements for future sessions.

### High-Priority Gaps

1. **`client-welcome` email action** — Missing from `api/send-email.js`
   - Template sends new clients a 6-digit lookup code via email
   - SavanaTattoos: clients don't receive codes automatically; they must ask admin
   - Fix: Add `profile-welcome` / `client-welcome` action to `send-email.js`, call from `api/booking/create.js`

2. **Returning client lookup** — Missing from `script.js` (`index.html` + `script.js`)
   - Template: "Returning Client" tab with 6-digit ID lookup → selects profile → pre-fills form
   - SavanaTattoos: Only "New Client" form
   - Fix: Port client lookup flow from template `script.js` lines 32-241

3. **Gallery image upload** — Missing from `api/gallery.js`
   - Template: Multipart form upload to `gallery-before`/`gallery-after` storage buckets
   - SavanaTattoos: Can only add gallery items via Supabase dashboard or direct DB insert
   - Fix: Add multipart upload handler to `api/gallery.js`, add image upload UI to admin Site Management tab

### Medium-Priority Gaps

4. **`profile.last_activity` tracking** — Missing from `api/booking/create.js`
   - Template: Updates `profiles.last_activity` and `last_activity_date` after each booking
   - SavanaTattoos: No equivalent update on `client_profiles`
   - Fix: Add update after lead insert in `api/booking/create.js`

5. **Partial failure handling** — Missing from `api/send-email.js`
   - Template: Returns `{partialFailure: true}` with `{clientFailed, adminFailed}` details
   - SavanaTattoos: Always returns `{success: true}` — no indication if email failed
   - Fix: Add partial failure tracking to `inquiry-confirmation` action

6. **`build.js` assets copy** — `build.js` copies `assets/` but `assets/` doesn't exist
   - Template: Has `assets/` with logos, favicon, images
   - SavanaTattoos: No `assets/` directory
   - Fix: Either create `assets/` with tattoo studio branding, or remove STATIC_DIRS from `build.js`

### Low-Priority Gaps (Intentional Divergence)

7. **`booking-confirmed` → `appointment-confirmed`** — Action name changed
   - Internally consistent, no bug. Naming diverges from template convention.

8. **`gallery_pairs` → `gallery_items`** — Single image vs before/after
   - Intentional tattoo adaptation. Tattoo portfolios show finished work, not transformations.

9. **Storage bucket names** — `portfolio`/`flash-images`/`client-photos` vs `profile-pictures`/`gallery-before`/`gallery-after`
   - Tattoo-specific names. Intentional change.

10. **Admin booking only** — No `is_public` flag in `booking/create.js`
    - Public site creates leads via direct DB insert (bypasses API).
    - This is an architectural choice, not a bug. Template supports both public and admin booking through the same API.

11. **`feedback.js` removed** — Dead code removed, admin panel still has feedback tab
    - Admin panel uses direct `db.from('site_feedback')` calls instead of API route.
    - This pattern (direct DB calls vs API routes) is consistent throughout admin.js.

---

## Architecture Summary

```
SavanaTattoos/
├── .env.example           # Environment template
├── .gitignore             # Excludes public/, .env, node_modules/, backups/
├── package.json           # Dependencies + scripts
├── package-lock.json      # Dependency lock file
├── vercel.json            # Vercel deploy config
├── build.js               # Build script (env injection)
├── SETUP.md               # Supabase provisioning guide
├── AGENTS.md              # Architecture reference (added 2026-06-26)
├── README.md              # Public documentation (added 2026-06-26)
├── styles.css             # Dark/edgy theme (~2300 lines)
│
├── index.html             # Public site (268 lines)
├── script.js              # Public site logic (446 lines)
│
├── admin.html             # Admin dashboard (528 lines)
├── admin.js               # Admin dashboard logic (1247 lines)
│
├── utils.js               # Shared utilities (490 lines)
│
└── api/                   # Vercel serverless functions
    ├── _utils/
    │   ├── auth.js        # verifyAdmin() — JWT + service role key check
    │   ├── duration.js    # DURATION_MAP + calculateDuration()
    │   └── time.js        # formatTime12()
    ├── send-email.js      # Unified email dispatch
    ├── gallery.js         # Portfolio CRUD
    ├── flash.js           # Flash gallery CRUD
    ├── reviews.js         # Reviews CRUD
    ├── availability.js    # Blocked slots
    ├── booking/
    │   └── create.js      # Admin booking creation
    └── leads/
        ├── update.js      # Lead status/duration updates
        └── delete.js      # Soft-delete leads
```

---

## Supabase Schema (From SETUP.md)

### Tables
| Table | Purpose |
|---|---|
| `leads` | Inquiry records (status: pending → contacted → confirmed/cancelled) |
| `gallery_items` | Portfolio tattoo photos |
| `flash_gallery` | Flash design images |
| `reviews` | Client reviews (rating 1-5, comment, name) |
| `feedback` | General site feedback |
| `blocked_slots` | Admin-blocked time ranges |
| `client_profiles` | Detailed client records (notes, photos, preferences) |
| `appointments` | Booked appointments linked to clients |
| `admin_profiles` | Admin users with roles |

### Storage Buckets
| Bucket | Purpose |
|---|---|
| `portfolio` | Gallery images |
| `flash-images` | Flash gallery images |
| `client-photos` | Client profile photos |

---

## Tattoo Duration Mappings (DURATION_MAP)

| Size | Duration | Typical Work |
|---|---|---|
| XS | 2–4 hours | Small symbols, text, minimalist |
| Small | 4–6 hours | Hand/finger tattoos, small pieces |
| Medium | 6–10 hours | Forearm, half-sleeve start, mid back |
| Large | 10–16 hours | Full sleeve, large back piece |
| XL | 16–24 hours | Double sleeve, large back/chest |
| XXL | 24+ hours | Full body suits, major projects |

---

## Key Design Decisions

1. **Node/static build** (not Next.js) — matches existing template, simpler deployment
2. **Soft-delete for leads** — `status = 'deleted'` instead of hard delete, preserves history
3. **Admin booking flow** — Single `api/booking/create.js` handles new client auto-creation + linking
4. **Email dispatch centralized** — `api/send-email.js` routes by action type
5. **Event delegation** — Admin JS uses delegated event listeners for dynamic content
6. **Dark/edgy theme** — Gold accent `#c9a87c` on dark backgrounds, consistent with tattoo studio aesthetic
7. **Tattoo duration categories** — Uses size-based (XS–XXL) not time-based scheduling

---

## Next Session Plan

When resuming work, the recommended order is:

1. **Set up Supabase** — Create project, run schema SQL (from `SETUP.md`), create RLS policies, storage buckets, admin user
2. **Create `.env`** — Copy `.env.example` to `.env`, fill in real Supabase credentials
3. **Verify build** — `npm run build` should regenerate `/public/` with injected env vars (already built, but needs real env vars for proper `window.__ENV__`)
4. **Test locally** — `npm start` + admin login + lead creation flow + scheduler + client profiles
5. **Deploy** — Push to Git, deploy to Vercel, configure prod env vars

### Optional Enhancements (After Core Deployment)

> See "Improvements Needed" section above for full details.

6. **Add `client-welcome` email** — Port `profile-welcome` action from template `send-email.js` + trigger in `booking/create.js`
7. **Add returning client lookup** — Port client ID lookup flow from template `script.js`
8. **Add gallery image upload** — Add multipart handler to `api/gallery.js` + upload UI in admin
9. **Add `last_activity` tracking** — Update `client_profiles` after booking in `api/booking/create.js`
10. **Add pagination** to leads and clients panels
11. **Add CSRF protection** to admin API routes
12. **Add export functionality** for leads data (CSV/Excel)

---

## Production Readiness Audit (2026-12-28)

Source: NUC-delegated parity audit (claude-sonnet-4-5 via FreeLLMAPI) + independent local verification. Full reports: `~/.hermes/cache/scratch/savana-audit/` (gap-report.md, schema.sql, provisioning-checklist.md).

### Verified gaps (confirmed missing)
Admin UI — these IDs exist in Appoint/admin.js, zero hits in savana/admin.js:
- `editCalendarGrid` — scheduler calendar grid
- `bookFromIndexModal` — book from client index
- `editProfilePic` — profile picture upload
- `deleteClientBtn` — client deletion
- `newReviewOrder` — review ordering

Public site — in Appoint/script.js, zero hits in savana:
- `clientLookup` — returning-client 6-digit ID lookup flow

Backlog items in this file (Next Session Plan #6–#12) remain valid and are the implementation targets.

### Audit corrections (verified against this repo — do NOT act on these)
- "Client Profiles panel missing" — FALSE: `#client-indexPanel` exists with `fetchProfileHistory` + `client_id` search (see Resolved). The gap is Appoint's richer profile *features*, not the panel.
- "Port feedback.js" — NOT needed: admin feedback UI already exists (admin.js, direct DB calls); `api/feedback.js` was deliberately removed as dead code 2026-06-26. Only port if a public feedback form is added (none exists).
- "Port profiles.js" — revive only as the lookup endpoint for the returning-client flow if needed; do NOT revive as admin CRUD (admin.js direct DB calls are the design).
- Public direct-read pattern (script.js inserts leads; utils.js reads availability on anon key) — matches Appoint's template design (see WARNING in Appoint/database_schema.md:194-200). Not a defect; tightening options are documented there.

### Blockers (Jake)
1. Supabase not provisioned — schema.sql + provisioning checklist ready (revision pass in progress: column audit vs code, storage policies, checklist corrections).
2. Hero image: `index.html` references `assets/hero-tattoo.jpg` — file does not exist anywhere.
3. Real studio contact info — placeholder phone `(555) 123-4567` hardcoded at index.html:134 and as API-route defaults (STUDIO_PHONE/STUDIO_ADDRESS/STUDIO_HOURS env vars, api/booking/create.js:84, api/send-email.js:25).
4. Vercel project not linked in this repo (no `.vercel/`); vercel CLI is installed.

### Repo hygiene (done 2026-12-28)
- Removed unpushed placeholder commit (`<short descriptive message>`); deleted orphaned `devtools/run-next.sh`; `.gitignore` += `.serena/`. Local main is 1 clean commit ahead of origin.

### API workstream — DONE (2026-12-28, deleg_b0cc943d + orchestrator verification/fixes)
Child delivered 5 files in 30s; independent verification found 5 defects, all fixed before commit:
- **api/profiles.js** (new): public 6-digit lookup → `{client, profiles, leads}`. Child bugs fixed: leads join used nonexistent `clients.client_ref_id` (correct: `leads.client_ref_id = client.id`); no rate limiting on a brute-forceable 1M-code space (added per-IP in-memory, 30/5min — best-effort on serverless, matches template level).
- **api/gallery-upload.js** (new): admin-only multipart upload. Child bug fixed: uploaded to nonexistent `gallery` bucket (correct: `portfolio`, per schema.sql). Added: 5MB cap, jpg/jpeg/png/webp whitelist, contentType from extension.
- **api/keepalive.js** (new): CRON_SECRET-authed Supabase ping (free-tier pause prevention). Needs Jake: CRON_SECRET + a daily scheduler (vercel.json crons = Pro plan; else external cron). Documented in checklist §7 + .env.example.
- **api/booking/create.js**: child added welcome-email trigger + last_activity update. Defects fixed: (1) PRE-EXISTING — `Resend` used but never imported → any booking would 500 once RESEND_API_KEY is set (lead inserted, then ReferenceError); (2) PRE-EXISTING — lead insert still wrote `owner_name`, renamed to `client_name` in the final schema → insert would fail; (3) child's welcome trigger was an `APP_URL` self-call — env var documented nowhere, and a failure 500'd the whole booking AFTER the lead insert; replaced with direct non-fatal Resend send matching the file's existing pattern.
- **api/send-email.js**: child's `welcome-client` action was UNAUTHENTICATED (anyone could spam emails to arbitrary addresses); removed — welcome email now sent server-side by booking/create.js. Also fixed pre-existing `lead.size_category` reads (column is `size` in the final schema → emails would have shown "Not specified").
- Backlog: #6 welcome email DONE; #8 upload API DONE (admin UI pending); #9 last_activity DONE; #11 CSRF no-gap (verifyAdmin == Appoint's JWT+admin_profiles role check; Bearer auth is CSRF-safe by design — child's skip claim verified correct).
- Lookup contract for frontend: `GET /api/profiles?client_id=123456` → `{ client, profiles, leads }` (404 unknown code, 429 rate-limited).

### Frontend workstream — DONE (2026-12-28, deleg_0b132c22 + orchestrator verification/rewrites)
The delegated admin+public briefs (deleg_0b132c22) reported completion, but independent verification showed the delivered diffs were far smaller than claimed and several described features were absent. Orchestrator implemented + verified the real work directly:
- **api/profiles/upload-picture.js** (fixed): stores the storage PATH in `client_profiles.profile_image_url`, NOT a `getPublicUrl()` — `client-photos` is a PRIVATE bucket (authenticated-read only), so a public URL would 404 for everyone. Returns `{success, profile, path}`; the admin UI renders a signed URL on demand.
- **editProfilePic** (admin.html + admin.js): profile modal now has a picture preview + file input + Upload button (`uploadProfilePic()` → `/api/profiles/upload-picture` with `getAuthHeaders(db, false)` so the browser sets the multipart boundary). `renderProfilePic()` signs the private-bucket path for display.
- **Reschedule / editCalendarGrid** (admin.html + admin.js): the edit-appointment popover gains a date picker (`editApptDate`). Save now guards past dates and fully-blocked dates (`blockedSlotsData`), conflict-checks ALL leads on the target date (was only the visible day), and persists `requested_date`. (This is the tattoo-appropriate equivalent of Appoint's calendar-grid slot picker — keeps DURATION_MAP/sizing intact.)
- **triggerConfirmedEmail** (admin.js) — PRE-EXISTING BUG: sent NO auth header (verifyAdmin 401'd every confirmation email, swallowed by `.catch`) AND sent wrong field names (`name/date/time` vs the `owner_name/requested_date/confirmed_time/...` contract send-email.js reads) → emails would have rendered undefined. Now async, sends `getAuthHeaders(db)` + the correct contract.
- **deleteClient confirm text** (admin.js): was misleading ("can be undone by soft-deleting leads") — now accurate ("Permanently delete … leads are unlinked … cannot be undone").
- **Returning-client lookup** (index.html + script.js): the booking form gains a 6-digit ID field + Look Up button → `GET /api/profiles`. Shows a welcome-back summary (last visit, saved-profile count), prefills name/email/phone, and tags the lead `message` with the client ID so the studio sees returning-client context. 404 → "no worries, fill out as new client"; 429 → retry message; UI resets after submit. Uses the rate-limited endpoint (not a direct `db.profiles` read, which the brief's summary had suggested — direct read would bypass rate limiting and the client_profiles RLS).
- Backlog: #7 (client lookup UX) DONE; #8 admin upload UI DONE; #10 (calendar/reschedule) DONE in tattoo-appropriate form.
- Build verified: `npm run build` passes; `node --check` clean on admin.js/script.js/upload-picture.js. Commits `61bf98a` + `451d8d2`.

### Supabase provisioning — DONE (2026-12-28)
- **New project** `SavanaTattoos` ref `iylcdvyxvrjemtalujfx` (us-east-1) replaces the June-era `tkqlenaxixeqzbjogris` (deleted). The June DB held only Jake's own test rows (example.com admin, Jake as client, one cancelled walk-in lead) plus the old schema (`owner_name`, dead client_profiles columns, no `last_activity`) and storage policies that could not be enumerated without the DB password — stale policies would have silently re-applied to recreated buckets, so a fresh project was the only clean option.
- **Migration applied**: `supabase/migrations/0001_init.sql` (committed `ef119ee`) pushed via `supabase db push --remote` — CLI v3.5 authenticates through the management API, no DB password needed. Bucket INSERT made idempotent (`ON CONFLICT (id) DO NOTHING`).
- **Verified** (REST probes with service + anon keys): all 9 tables live; buckets `portfolio`/`flash-images` public, `client-photos` private; RLS negative tests pass — anon reads `leads` (public policy), gets zero rows from `client_profiles`, anon INSERT denied (401), anon storage write denied (403 AccessDenied).
- **Admin auth**: Auth user `savanatattoos@gmail.com` created in-dashboard (auto-confirmed) + `admin_profiles` row seeded with the auth user's id — the FK `admin_profiles.id → auth.users(id)` is by design (no auto-provision trigger; a bare seed insert correctly fails until the Auth user exists). Login path: `signInWithPassword` (admin.js:125) + `verifyAdmin` JWT/admin_profiles role check.
- **`.env`** (gitignored): `SUPABASE_URL` + publishable + service keys pulled via `supabase projects api-keys --reveal`, piped straight to the file — values never printed or passed through chat. Build injects the new URL into both bundles.
- **Deferred (Jake triggers)**: `RESEND_API_KEY` until the owner goes live (confirmation/welcome emails stay inert — non-fatal by design); real `STUDIO_*` values; hero image.
- **Deployed (2026-12-28)**: 8 commits pushed to `Jake-Silveira/SavanaTattoos`; Vercel project `savana-tattoos` rebuilt — its 185-day-old June-era env vars (pointing at the deleted project) were replaced with the new project's URL/keys (production + preview, values piped via stdin, never printed). Production alias `savana-tattoos.vercel.app` verified: bundles embed the new Supabase URL; `/api/profiles?client_id=000000` returns the 404 contract end-to-end (Vercel function → new project).
- **Deployment Protection — RESOLVED (2026-12-28)**: Jake disabled Vercel Authentication; public pass verified — homepage + admin 200, returning-client UI present, `/api/profiles` 404 contract reachable publicly, all JS/CSS assets 200. Only visible gap: `assets/hero-tattoo.jpg` 404 (image to be supplied).

### UI fixes — DONE (2026-12-28, Jake's 4 notes)
- **`.hero-actions` wrap**: the 4 hero CTAs (~655px at default padding/type) exceeded the ~576px hero-content column and wrapped raggedly on desktop. Scoped a compact size to `.hero-actions .cta-button`/`.secondary-button` (0.85rem, trimmed padding) + gap 12→10px so they fit on one row; `flex-wrap` kept as a graceful fallback for narrow screens.
- **`.contact-card` alignment**: `.contact-card-container` is a single-`1fr`-track grid; `justify-content` aligns *tracks* (a no-op when the one track already fills the container), so the 600px card sat at the start. Switched to `justify-items: center` (aligns the *item* within the track) → card centers.
- **Admin panels not filling viewport**: `body.admin-body` is `display:flex` and `#dashboardSection` is a flex item with no `flex`/`width`, so it collapsed to content width. Added `#dashboardSection { flex:1; width:100%; min-width:0; }`.
- **Clients panel had no create button**: the save flow already supports creation (empty `profileId` → generates a unique client code → `insert`), but nothing opened the create modal. Added `#addClientBtn` ("+ Add Client") to the Clients header, wired to `openProfileModal({}, {}, 'client')`.
- **Site-mgmt panels showed no buttons (real bug)**: `initSiteMgmt()` set inline `style.display='none'` on every `.mgmt-panel`, then re-activated via `classList.add('active')` — but the tab-click handler toggles classes only and never clears the inline style, and inline style outranks CSS `.mgmt-panel.active{display:block}`. After visiting Site Mgmt the tab panels (holding every add button) stayed hidden. Removed the inline hiding; panel visibility is now class+CSS-driven only.
- Build verified: `npm run build` passes; `node --check` clean; all changes confirmed present in the `public/` bundles.
- **Follow-up fix — client create (commit `8fef589`)**: the create path's uniqueness check used `.single()`, which in supabase-js returns a PGRST116 *"no rows" error* (not null data) when the generated code is unique (0 rows matched). Combined with an inverted `if (!codeExists)` guard, the "Failed to generate unique client code" error fired on the *success* path. This was latent — no button existed to trigger create until the "+ Add Client" button was added. Fixed: `.maybeSingle()` (returns `data:null, error:null` on zero rows) + a clear `taken` flag; the guard now only fires if all 10 attempts actually collide. Insert payload verified against the `clients` schema (owner_name/phone NOT NULL from form, email nullable, client_id UNIQUE, id/timestamps auto). Live-verified.

### Post-booking display fixes — DONE (2026-12-28, Jake's booking report)
After a clients-page booking succeeded (insert fixed in `a53a6d0`), Jake reported the appointment showed "unknown" on the scheduler, the edit modal had no client info, the leads panel listed it as "walk-in", and "link to client" did nothing. Three root causes, one commit (`6af9208`):
- **Scheduler/pending "Unknown"**: `renderScheduler` + pending views rendered `lead.name || 'Unknown'`, but `leads` has no `name` column (it's `client_name`), so `lead.name` was always undefined → every appointment read "Unknown". Switched all three to `lead.client_name || 'Unknown'` (admin.js:1010/1124/1138). The leads-panel rows (211/284) already check `client_name` first, so they were unaffected.
- **Leads panel "Walk-in"**: the booking endpoint built `client_name: name || 'Walk-in'`, but the clients-page submit sends `owner_name` (never `name`), so the real client name was dropped and every clients-page booking stored "Walk-in" — even though `client_ref_id` linked correctly. Now `client_name: name || owner_name || 'Walk-in'` (public form still uses `name`; true walk-ins still fall back to "Walk-in").
- **Edit modal no client info**: `openEditApptPopover` had no client field at all. Added a "Client" row (admin.html) populated from the lead's own `client_name` + `phone` (no extra lookup), so admins see who the appointment is for.
- **Data repair**: Jake's existing booking (`adde5f41…`) was stored as "Walk-in" while correctly linked to his client; set its `client_name` to the linked client's `owner_name` ("Jake") via a targeted PATCH (200).
- **Not changed**: the "link to client" button (`link-profile`) attaches a lead to a client *profile* (sets `profile_id`) — distinct from the `client_ref_id` link a booking already sets. Jake's booking was already linked; it only looked unlinked because of the name bug. Left as-is pending Jake's confirmation.
- Build verified: `npm run build` green; `node --check` clean; live bundles confirmed (`editApptClient` ×1 in admin.js/admin.html, `lead.client_name || 'Unknown'` ×3); prod `/` + `/admin` 200.

### Form cleanup + scheduler time-edit fix — DONE (2026-12-28, Jake's four-issue report, commit `4cb81c4`)
Jake reported four issues on the public form and admin scheduler. All root-caused and fixed in one commit:
- **Service/size redundancy**: the Service Requested options literally encoded the same inch ranges as the Size select ("Small Tattoo (2-4 inches)" vs "XS — Small (2-4\")"), and `getSuggestedDuration(service, size, …)` consumed *both*, so the same size was chosen twice. Stripped the parenthetical inch ranges from the three size-named service options; the Size select remains the single source of sizing. `DURATION_MAP` keys/values untouched (admin selects + duration math unaffected).
- **"Book Consultation" → "Request Booking"**: three sites — nav CTA button (index.html), submit button label (index.html), and the JS string that resets the label after submit-state toggling (script.js `setLoading`). Patching only the HTML would have left the button reverting to the old label mid-submit.
- **Last Name required inconsistency**: the public form marked Last Name `required`, but the `clients` table has no `last_name` column and manual client-create never asked for one — the requirement was pure friction that could block returning-client bookings over data the studio never stores. Dropped the `required` attribute + asterisk; `leads.last_name` is nullable, so the field stays optional and the payload is unchanged.
- **Scheduler time edit didn't apply (two bugs)**: (1) `openEditApptPopover` populated the time dropdown but never set its value to the appointment's current time, so the modal always showed the first slot; (2) the save handler wrote only `confirmed_time`, while the scheduler renders and positions every block from `requested_time` (admin.js:1115/1122), so the edit landed in a column nothing displayed. Fixed both: the popover now pre-fills the dropdown from `requested_time || confirmed_time` (HH:MM), and the save writes `requested_time` alongside `confirmed_time`. The conflict check (which reads other leads' `requested_time`) now sees consistent data too.
- Build verified: `node --check` clean on admin.js/script.js; `npm run build` green; live bundles confirmed (`Request Booking` ×3, zero `Book Consultation` leftovers, no `inches)</option>`, no `last_name" required`, `editTimeEl.value = curTime.substring` ×1, `requested_time: confirmedTime` ×1); deploy ● Ready.

### Admin booking UX fixes — DONE (2026-12-30, Jake's admin fine-tuning report, commit `1f57fc6`)
Jake reported three admin booking rough edges and asked for a production-readiness sweep. All root-caused and fixed in one commit:
- **Booked time slots not greyed out**: `showNewApptTimePicker` emitted the class `disabled` on overlapping slots, but the stylesheet only styles `.time-slot-btn.unavailable` (and the hover guard is `:not(.unavailable)`), so taken slots rendered identical to free ones and stayed clickable. Clicking one did nothing → `newApptTime` stayed empty → submit hit the generic "Please select a date and time" toast. Fixed by emitting `unavailable` (the class the CSS already handles: dimmed, `opacity: 0.5`, `cursor: not-allowed`) and binding clicks to `.time-slot-btn:not(.unavailable)`. Taken times are now visibly greyed and unclickable, so the misleading validation toast is no longer reachable by clicking a booked slot.
- **"Link to client" was a dead end**: the `link-profile` action just hid the lead modal and called `switchPanel('client-index')` — it dumped you on the client list with no way to actually attach the booking. Built a real `#linkClientModal` picker (reusing the `modal-content form-card` / `lively-modal` pattern): it loads clients, lists them by `owner_name (phone)`, and on confirm writes `leads.client_ref_id` + `client_name` directly (mirroring what `api/booking/create.js` stores at booking time), then refreshes the leads panel. The lead id is passed explicitly, not routed through `activeLeadId`.
- **Scheduler popup date picker unstyled**: the styled-input selector list covered text/email/tel/number/password + select/textarea but omitted `input[type="date"]`/`input[type="time"]`, so `#editApptDate` rendered browser-native against the dark popover. Added both to the list plus `color-scheme: dark` so the native picker chrome is dark too.
- **Production-readiness sweep**: stripped the same inch-range parentheticals from the admin `#newApptService` options that `4cb81c4` removed from the public side (the admin Size select is the single sizing source). Audited for other dead ends: every `data-action` has a handler, the feedback admin UI is backed by the real `site_feedback` table (direct `db.from` access, not the removed `api/feedback.js`), and the only `console.*` calls are legitimate error handlers (no TODO/FIXME/debug leftovers).
- Build verified: `node --check admin.js` clean; `npm run build` green; live-bundle greps confirm `openLinkClientModal` ×2, `linkClientModal` markup ×1, `color-scheme: dark` ×1, zero `inches)` leftovers.

### Public site polish — DONE (2026-12-31, visual-audit findings, commit `d092b8d`)
Image/screenshot audit of the live public site surfaced three new issues (after the known backlog: hero image 404, placeholder contact info, empty flash gallery — all still pending owner input). All three fixed in one commit:
- **Template promo CTA removed**: the `founderops-credit` div ("Looking for a website like this? Get Started" → founderopsautomation.carrd.co) was template scaffolding on a client-facing studio site. Removed the markup from index.html and its two CSS rules from styles.css; no JS referenced the element.
- **Footer year stuck at 2025**: `<span id="currentYear">2025</span>` had no JS updating it anywhere. Added a DOMContentLoaded handler in script.js that writes `new Date().getFullYear()` (null-guarded), and bumped the static fallback to 2026.
- **Placeholder offer icons swapped**: "What We Offer" — Flash Tattoos used ⚖ (scales) and Touch-Ups used ⚪ (blank white circle), both meaningless. Replaced with ⚡ (`&#9889;`, instant/walk-in) and ↺ (`&#8634;`, refresh/keep-fresh), consistent with the ✎/✨ glyphs already in the set.
- Build verified: `node --check script.js` clean; `npm run build` green; bundle greps confirm zero `founderops` in public/index.html, `currentYear` JS ×1 in public/script.js, both new icons ×2. Deploy ● Ready + live-bundle verified.
