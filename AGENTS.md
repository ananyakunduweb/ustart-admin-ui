# Authentication Rules
 
For all authentication work, use the global Codex skill:
 
`admin-auth-flow-safety`
 
Authentication must be production-safe across:
- multiple browser tabs
- login/logout
- access-token expiry
- refresh-token restore
- forced password change
- session-expired redirects
- route guards and middleware
- API client refresh/retry behavior
 
Required rules:
- Keep auth state in one source-of-truth module.
- Exclude auth endpoints from automatic token refresh retry loops.
- Deduplicate concurrent refresh-token requests.
- Refresh API must send the backend-required payload, usually `{ refreshToken }`.
- Do not let a stale 401, logout, or session-expired event clear a newer login.
- Cross-tab auth events must include timestamps and ignore events older than the current session update.
- Login page may restore sessions, but must redirect forced-password users to change-password, not blindly to dashboard.
- Forgot/reset password pages should remain public unless explicitly required otherwise.
- After forced password change, clear auth state and redirect to login directly; do not navigate through dashboard with old tokens.
- Add regression tests for concurrent refresh, stale event handling, forced password-change logout, and two-tab login behavior.