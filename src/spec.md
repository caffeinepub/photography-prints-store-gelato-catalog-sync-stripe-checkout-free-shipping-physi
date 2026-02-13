# Specification

## Summary
**Goal:** Replace placeholder Gelato catalog syncing with real Gelato API imports so synced items populate both the Gelato catalog and the store’s purchasable products.

**Planned changes:**
- Update backend Gelato catalog sync to parse and store real products returned by the existing Gelato HTTP outcall, instead of writing hard-coded sample items.
- Ensure sync failure handling does not trap: preserve the previous catalog, set `lastSyncSuccessful = false`, and update `lastSyncTime` appropriately.
- Implement “import into store” during sync by deriving store products from synced Gelato items (stable ids, titles, variants/prices when available, and empty `imageUrl` when missing so the frontend fallback is used).
- Update the frontend `/admin/sync` page to render real Gelato catalog data and show clear success/failure feedback based on the backend response without assuming placeholder fields.
- Run a clean rebuild/type-check for backend and frontend and fix any build/type issues introduced by the changes.

**User-visible outcome:** Admin users can click “Sync Catalog Now” to import real Gelato items; the sync page shows updated sync status and a real product list, and the store product list includes the newly imported purchasable items.
