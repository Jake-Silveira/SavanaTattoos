# DevTools Directory - SavanaTattoos

Development tools and utilities to speed up OpenCode sessions.

## Structure

```
devtools/
├── schema-reference.md          # Complete database schema reference
├── session-memory.md            # Session state tracker
├── session-changes.md           # Change tracker template
├── snippets/                    # Reusable code patterns
│   ├── supabase/crud.js         # CRUD operation helpers
│   ├── supabase/queries.js      # Pre-built database queries
│   ├── ui/modals.js             # Modal lifecycle management
│   ├── ui/toast.js              # Notification system
│   ├── ui/delegation.js         # Event delegation pattern
│   ├── forms/validation.js      # Form validation utilities
│   ├── forms/phone-format.js    # Phone number formatting
│   ├── errors/handling.js       # Error handling with toast notifications
│   ├── errors/api-response.js   # API response parsing
│   ├── scheduler/time-utils.js  # Time slot generation
│   └── scheduler/duration.js    # Tattoo size duration mapping
└── tests/
    └── quick-test.html          # Manual test runner (open in browser)
```

## Usage

### For OpenCode

1. **Read `AGENTS.md` first** - It references devtools
2. **Load `schema-reference.md`** for database context
3. **Use snippets** instead of writing from scratch
4. **Update `session-memory.md`** after each step
5. **Update `session-changes.md`** with what was done

### For Humans

1. **Open `schema-reference.md`** to understand the database
2. **Check `session-memory.md`** for current state
3. **Use snippets** as code templates
4. **Run `tests/quick-test.html`** in browser to verify UI changes
5. **Track changes** in `session-changes.md`

## When to Use What

| Task | Use This |
|------|----------|
| Insert/Update/Delete record | `supabase/crud.js` |
| Common database queries | `supabase/queries.js` |
| Open/Close modal | `ui/modals.js` |
| Show notification | `ui/toast.js` |
| Dynamic content listeners | `ui/delegation.js` |
| Validate form fields | `forms/validation.js` |
| Format phone number | `forms/phone-format.js` |
| Handle API errors | `errors/handling.js` |
| Parse API responses | `errors/api-response.js` |
| Generate time slots | `scheduler/time-utils.js` |
| Calculate duration | `scheduler/duration.js` |

## Benefits

1. **Faster Development** - Don't write the same code twice
2. **Consistent Patterns** - All code follows the same conventions
3. **Fewer Bugs** - Pre-tested utilities reduce errors
4. **Context Persistence** - `session-memory.md` maintains state across sessions
5. **Better Documentation** - `session-changes.md` tracks what was done

---

*Created based on analysis of 14 OpenCode sessions to reduce development time.*
