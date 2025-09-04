# EventmanagerV18

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 18.2.20.

## Overview
EventmanagerV18 is an Angular 18 application for managing events, tickets, attendees, staff, and real‑time sales metrics. It uses a REST API for core event CRUD and Firebase Firestore for real‑time data (tickets, attendees, admins, sales). UI is built with Angular Material.

Key capabilities:
- Authentication with token-based API login and Firebase sign-in
- Event dashboard and detail views
- Ticket management (add/remove/disable, sales stats)
- Attendees and buyers with filtering, sorting, and pagination
- Sales metrics with charts and totals
- Staff/admin management with roles
- Complimentary tickets workflow and reporting (CSV/PDF export)

## Tech stack
- Angular 18 (standalone bootstrap via `bootstrapApplication` in `src/main.ts`)
- Angular Material (`@angular/material`)
- AngularFire (`@angular/fire`) with Firebase v10
- HttpClient for REST API calls
- Local storage via `@ngx-pwa/local-storage`
- Chart.js for charts, jsPDF/jspdf-autotable for PDF/CSV exports, Moment.js utilities

## Getting started
1) Install dependencies
```bash
npm install
```
2) Configure environment
- API base URL in `src/app/api/env.service.ts` (`EnvService.API_URL`). Default points to production: `https://admin.plotavenue.com/api/`. Switch to dev if needed.
- Firebase credentials in `src/app/api/fire_cred.ts` (`firebaseConfig`). Ensure these match your Firebase project.

3) Run the app
```bash
npm start
# or: ng serve
```
Navigate to http://localhost:4200/

## Configuration
- API URL: `src/app/api/env.service.ts`
  - Example values:
    - Dev: `http://127.0.0.1:8000/api/`
    - Prod: `https://admin.plotavenue.com/api/`
- Firebase: `src/app/api/fire_cred.ts`
  - `firebaseConfig` contains `apiKey`, `authDomain`, `projectId`, etc.

Providers
- Router and animations are configured in `src/app/app.config.ts` with `provideRouter(routes)` and `provideAnimationsAsync()`.
- AngularFire and HttpClient are initialized in `src/app/app.module.ts` via:
  - `provideFirebaseApp(() => initializeApp(firebaseConfig))`
  - `provideAuth(() => getAuth())`
  - `provideFirestore(() => getFirestore())`
  - `HttpClientModule`
  If using standalone bootstrap exclusively, ensure these providers are available at app startup (e.g., add equivalent providers to `app.config.ts`).

## Routing
Defined in `src/app/app.routes.ts`:
- `/landing` – Login page
- `/home` – Events dashboard (guarded)
- `/nav/:id` – Shell with child routes (guarded, `eventResolver` preloads event):
  - `event-detail/:id`
  - `staff/:id`
  - `metrics/:id`
  - `attendees/:id`
  - `ticket-report/:id`
  - `tickets/:id`
Redirects: `''` and `**` → `/landing`

Guard: `src/app/guard/auth.guard.ts`
- Checks `AuthService.isLoggedIn` (flag stored in `localStorage`)
- Redirects to `/landing` if unauthenticated

Resolver: `src/app/resolver/event.resolver.ts`
- Loads event data via `EventDataService.getEvent(id)` into route data as `special`

## Authentication flow
Service: `src/app/api/auth.service.ts`
- `login(email, password)` → POST `${API_URL}auth/login`
  - Stores token in `@ngx-pwa/local-storage` under `token`
  - Sets `localStorage['isLogin']='true'`
  - Signs into Firebase with the same credentials
- `logout()` → GET `${API_URL}auth/logout` then clears storage and login flag
- `user()` → GET `${API_URL}auth/user` with auth header

Auth headers: Bearer token composed as `token.token_type + ' ' + token.access_token`

## Core services
- `src/app/api/events.service.ts`
  - REST API for events CRUD, publishing, complimentary tickets, utilities (cities, currencies)
  - Uses `AuthService` for headers and `EnvService.API_URL`
- `src/app/api/firestore.service.ts`
  - Firestore access: events, tickets, admins, attendees, recipients
  - Admin/staff add/edit/remove, ticket CRUD/disable, buyers pagination, existence checks (email/phone), sales collections
- `src/app/services/event-data.service.ts`
  - Provides event data to components/resolver, maintains selected event context

## Key pages/features
- `LandingComponent` (`src/app/pages/landing/landing.component.ts`): email/password login
- `HomeComponent` (`src/app/pages/home/home.component.ts`): events list, logout
- `NavComponent` (`src/app/pages/nav/nav.component.ts`): responsive shell and navigation
- `EventDetailComponent` (`src/app/pages/event-detail/event-detail.component.ts`): event detail/edit shell
- `TicketsComponent` (`src/app/pages/tickets/tickets.component.ts`): list/add/remove/disable tickets
- `AttendeesComponent` (`src/app/pages/attendees/attendees.component.ts`): attendees and buyers with pagination, search, sorting
- `TicketReportComponent` (`src/app/pages/ticket-report/ticket-report.component.ts`): filters (date/method/platform/name), CSV/PDF export
- `MetricsComponent` (`src/app/pages/metrics/metrics.component.ts`): sales charts and totals (Chart.js), live updates via Firestore listeners
- `StaffComponent` (`src/app/pages/staff/staff.component.ts`): admins/staff roles management
- `ComplimentariesComponent` (`src/app/pages/complimentaries/complimentaries.component.ts`): complimentary ticket flow with validation

## Scripts
Defined in `package.json`:
- `npm start` → `ng serve`
- `npm run build` → `ng build`
- `npm run watch` → `ng build --watch --configuration development`
- `npm test` → `ng test`

## Build
```bash
npm run build
```
Artifacts are emitted to `dist/`.

## Notes and caveats
- Ensure AngularFire and HttpClient providers are active at app bootstrap (see Configuration → Providers).
- API and Firebase credentials are environment-specific. Do not commit sensitive keys for non-public projects.
- Chart.js, jsPDF/jspdf-autotable, and Moment.js are used by reporting/metrics components.

## License
Proprietary. Update this section if you intend to open source.
