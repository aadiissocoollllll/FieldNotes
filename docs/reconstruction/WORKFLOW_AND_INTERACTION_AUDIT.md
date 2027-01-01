# WORKFLOW AND INTERACTION AUDIT

| Workflow | Entry → Destination | Code Status | Live DB E2E |
| --- | --- | --- | --- |
| Sign in / Sign up | `/signin` → `POST /auth/login` / `POST /auth/register` → `next` or `/studio` | PASS (Terms checkbox gates submit; OAuth rows uniform) | BLOCKED (no live API/DB) |
| Forgot / Reset / Verify | `/forgot-password` → `/reset-password?token=` / `/verify-email?token=` | PASS (token stripped from URL; missing-token warning) | BLOCKED (no live SMTP/DB) |
| Public Editorial access | Header/Nav → `/editorial` | PASS (fixed `proxy.ts` block + restored footer) | VERIFIED in Playwright |
| Editorial Review redirects | `/editorial/reviews`, `/editorial/submissions` → `/editorial-desk` | PASS (fixed wrong target) | VERIFIED in code |
| Template → Editor | `/studio` → `POST /articles` → `/studio/articles/[id]` | PASS (`?next=` preserved on 401) | BLOCKED (no live API/DB) |
| Editor → Preview | `/studio/articles/[id]` → `/studio/articles/[id]/preview` | PASS (sanitized body + retry state) | BLOCKED (no live API/DB) |
| Bookmarks / Library | `/bookmarks` / `/library` → optimistic remove with rollback | PASS (`WorkspaceSidebar` + error rollback) | BLOCKED (no live API/DB) |
| Dashboard suite | `/dashboard/*` → `GET /dashboard`, `/articles`, `/publications` | PASS (`WorkspaceSidebar` + loading/retry) | BLOCKED (no live API/DB) |
| Open-redirect safety | `safeRelativeHref` in `lib/links.ts` | PASS (rejects `//`, `/\`, control chars) | PASS (static audit) |
| Command Palette | `Cmd/Ctrl+K` / header trigger / `/` → 640px Linear dialog | PASS (`maxSvg: 0`, Esc closes) | VERIFIED in Playwright |
