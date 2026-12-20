# Frontend architecture

The frontend contains public pages, portal screens, reusable presentation components and client-side validation. `BACKEND_URL` identifies the independently operated backend. The frontend forwards browser `/api/*` requests and uses the same backend for server-rendered portal data.

All authentication, permission enforcement, persistent storage, email and payment verification must be implemented by the backend. Frontend validations and role-based display decisions do not replace server-side controls.
