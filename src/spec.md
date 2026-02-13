# Specification

## Summary
**Goal:** Add clear, copy/paste-ready documentation for a repeatable clean rebuild + canister state reset + redeploy procedure to resolve generic production deployment errors.

**Planned changes:**
- Update `frontend/DEPLOY_VALIDATION.md` with a complete command sequence (from project root) to clean/install dependencies, type-check/build the frontend, deterministically build the Motoko canister, and redeploy in production using a full canister state reset (reinstall) when upgrades fail with generic errors.
- Add explicit warnings that state-reset reinstall wipes canister state and reminders not to log/commit secrets or secret keys.
- Add a short troubleshooting section describing when to use a normal upgrade vs a state-reset reinstall and reference `frontend/PRODUCTION_SMOKE_TEST_CHECKLIST.md` as the required post-deploy verification step.

**User-visible outcome:** Developers have a documented, step-by-step “clean rebuild + state reset + redeploy” workflow (including when to use it) to recover from repeated generic production deployment failures and can immediately run the production smoke test checklist afterward.
