# SavanaTattoos — Supabase Schema Reference

## Tables

### `leads`
| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid | PK |
| `status` | text | `pending` / `new_lead` / `contacted` / `confirmed` / `cancelled` / `deleted` |
| `client_id` | uuid | FK → `clients.id` |
| `name` | text | Client name |
| `email` | text | |
| `phone` | text | |
| `tattoo_size` | text | XS / Small / Medium / Large / XL / XXL |
| `body_placement` | text | |
| `color_preference` | text | color / black_grey |
| `reference_style` | text | |
| `cover_up` | boolean | |
| `description` | text | Tattoo description |
| `notes` | text | Admin notes |
| `admin_id` | uuid | FK → `admin_profiles.id` (who handled it) |
| `created_at` | timestamp | |
| `updated_at` | timestamp | |

**Status lifecycle:** `pending` → `contacted` → `confirmed` | `cancelled` → `deleted`
**Soft-delete:** Set `status = 'deleted'` (don't actually delete rows)

### `clients`
| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid | PK |
| `client_id` | text | 6-digit lookup code |
| `name` | text | |
| `email` | text | |
| `phone` | text | |
| `created_at` | timestamp | |
| `updated_at` | timestamp | |

### `client_profiles`
| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid | PK |
| `client_ref_id` | uuid | FK → `clients.id` |
| `notes` | text | |
| `photo_url` | text | FK → storage bucket `client-photos` |
| `preferences` | jsonb | Client tattoo preferences |
| `tattoo_history` | jsonb | Previous tattoo history |
| `created_at` | timestamp | |

**Note:** Multiple `client_profiles` rows per `clients` row (1:N).

### `appointments`
| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid | PK |
| `client_ref_id` | uuid | FK → `clients.id` |
| `date` | date | |
| `time_slot` | text | Time slot string |
| `duration` | integer | Hours |
| `status` | text | confirmed / completed / cancelled |
| `notes` | text | |
| `created_at` | timestamp | |

### `admin_profiles`
| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid | PK, FK → `auth.users.id` |
| `role` | text | Must be `'admin'` for API access |
| `created_at` | timestamp | |

### `blocked_slots`
| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid | PK |
| `date` | date | |
| `time_slot` | text | |
| `reason` | text | Why blocked |
| `created_at` | timestamp | |

**Availability:** Exclude `blocked_slots` + `cancelled` leads from slot calculations.

### `reviews`
| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid | PK |
| `client_name` | text | |
| `rating` | integer | 1-5 |
| `review_text` | text | |
| `photo_url` | text | |
| `verified` | boolean | |
| `created_at` | timestamp | |

### `gallery_items`
| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid | PK |
| `title` | text | |
| `description` | text | |
| `image_url` | text | FK → storage bucket `portfolio` |
| `category` | text | |
| `is_featured` | boolean | |
| `created_at` | timestamp | |

**Note:** Single images only (not before/after pairs like template).

### `flash_gallery`
| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid | PK |
| `title` | text | |
| `description` | text | |
| `image_url` | text | FK → storage bucket `flash-images` |
| `price` | text | |
| `available` | boolean | |
| `created_at` | timestamp | |

### `site_feedback`
| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid | PK |
| `name` | text | |
| `email` | text | |
| `message` | text | |
| `read` | boolean | |
| `created_at` | timestamp | |

## Storage Buckets

| Bucket | Public? | Used For |
|--------|---------|----------|
| `portfolio` | ✅ Yes | Gallery portfolio images |
| `flash-images` | ✅ Yes | Flash gallery designs |
| `client-photos` | ❌ No | Client profile photos |

## Common Query Patterns

### Fetch all active leads (exclude deleted)
```js
const { data: leads } = await supabase
  .from('leads')
  .select('*')
  .neq('status', 'deleted')
  .order('created_at', { ascending: false });
```

### Fetch leads with client info
```js
const { data: leads } = await supabase
  .from('leads')
  .select(`*, clients(client_id, name, email)`)
  .neq('status', 'deleted')
  .order('created_at', { ascending: false });
```

### Fetch all clients with profiles
```js
const { data: clients } = await supabase
  .from('clients')
  .select(`*, client_profiles(*)`)
  .order('created_at', { ascending: false });
```

### Create booking (new client)
```js
// 1. Create client
const { data: client, error: clientError } = await supabase
  .from('clients')
  .insert({ name, email, phone, client_id: generateClientId() })
  .select()
  .single();

// 2. Create lead/appointment
const { data: appointment, error: apptError } = await supabase
  .from('appointments')
  .insert({
    client_ref_id: client.id,
    date: bookingDate,
    time_slot: slot,
    duration: calculateDuration(size),
    status: 'confirmed',
  })
  .select()
  .single();
```

### Update lead status
```js
const { error } = await supabase
  .from('leads')
  .update({ status, notes, updated_at: new Date().toISOString() })
  .eq('id', leadId);
```

### Gallery CRUD
```js
// Create
const { data, error } = await supabase
  .from('gallery_items')
  .insert({ title, description, image_url, category, is_featured })
  .select()
  .single();

// Delete
const { error } = await supabase
  .from('gallery_items')
  .delete()
  .eq('id', itemId);
```

### Blocked slots (availability)
```js
const { data: blocked } = await supabase
  .from('blocked_slots')
  .select('*')
  .eq('date', targetDate);

// In availability check: exclude blocked slots AND cancelled leads
```

## RLS Policies (Admin Context)

Admin API routes use `SUPABASE_SERVICE_ROLE_KEY` which bypasses RLS entirely.
Frontend reads use anon key with RLS policies.

### Expected RLS policies:
- `leads`: public can INSERT (inquiry form), admins can SELECT/UPDATE
- `clients`: admins can CRUD
- `client_profiles`: admins can CRUD, clients can view own
- `gallery_items`: public can SELECT, admins can CRUD
- `flash_gallery`: public can SELECT, admins can CRUD
- `reviews`: public can SELECT, admins can CRUD
- `site_feedback`: public can INSERT, admins can SELECT
- `appointments`: admins can CRUD

## API Route Map

```
api/
  _utils/auth.js              # verifyAdmin() — JWT + admin_profiles.role check
  _utils/duration.js          # DURATION_MAP + calculateDuration()
  _utils/time.js              # formatTime12() helper
  availability.js             # POST (block) / DELETE (unblock)
  flash.js                    # Flash gallery CRUD
  gallery.js                  # Portfolio CRUD
  leads/delete.js             # DELETE lead
  leads/update.js             # PATCH lead status/details
  reviews.js                  # Review CRUD
  send-email.js               # POST email dispatch (Resend)
  booking/create.js           # POST booking (admin only)
```
