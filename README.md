# Digital Doppelgänger

> **Digital safety, in your hands.** An interactive frontend prototype for personal cybersecurity, privacy awareness, identity monitoring, and safer sharing.

![Dashboard](docs/screenshots/dashboard.png)

## Overview

Digital Doppelgänger is a polished, frontend-only web prototype that brings several everyday privacy and security concerns into one calm workspace. It is designed as a demonstration product: you can explore the dashboard, analyze sample messages, review fictional app permissions, monitor a demo identity, practice scam scenarios, redact an image locally, browse a fictional threat community, and verify urgent requests with a trusted circle.

The prototype is intentionally honest about what it does. Every analysis result, match, permission, threat indicator, contact, and verification record is **fictional sample data**. No file is uploaded, no account is created, no message is sent, and no real platform is queried. Privacy Radar's blur and mask output, by contrast, is real: it is rendered in your browser with the Canvas API and can be downloaded.

- **Status:** frontend prototype / portfolio demonstration
- **Routes:** 10 application modules plus a root redirect
- **Data:** browser `localStorage` only
- **Backend:** none
- **Frameworks:** Next.js App Router, React, TypeScript, Tailwind CSS

## The problem

People are expected to protect themselves from phishing, impersonation, permission creep, deepfakes, and urgent-message scams using advice scattered across articles, operating-system settings, and workplace training. Most tools are either enterprise consoles or one-off checkers. When a warning does appear, it is often alarming without being actionable.

That gap creates three practical problems:

1. **Fragmentation.** Privacy and security decisions live in different places, so people do not build a coherent picture of their exposure.
2. **Low confidence.** People are told to "be careful" without a safe way to rehearse the decision they will face under pressure.
3. **Weak trust signals.** Urgent requests are usually verified inside the same channel that delivered them, which is exactly where an attacker controls the conversation.

## Objectives

- Create one coherent, approachable workspace for several related privacy and security tasks.
- Explain risks in plain language before showing a score or a warning.
- Let people practice defensive decisions in fictional, low-stakes situations.
- Keep the demonstration local-first: no accounts, uploads, credentials, or tracking.
- Label simulated data and prototype limitations clearly at every step.
- Shape the frontend around real service contracts so a backend could replace the mocks later.
- Deliver a responsive, accessible-feeling interface with persistent demo state.

## Modules

| Route | Module | What it demonstrates | Data status |
| --- | --- | --- | --- |
| `/dashboard` | Dashboard | Security overview, activity chart, threat mix, recommendations, recent activity, and sample events. | Simulated + local activity |
| `/cybersense` | CyberSense | Paste a message, link, or email and receive an illustrative risk score, signals, and next steps. | Fully simulated analysis |
| `/deepguard` | DeepGuard | Review a fictional media-forensics workflow for images, video, audio, and metadata warnings. | Fully simulated analysis |
| `/privacylens` | PrivacyLens | Explore a fictional app catalog, map permissions to device access, and keep a local review checklist. | Fictional catalog |
| `/identity` | Digital Doppelgänger | Monitor sample profiles, review similarity matches, change local review status, and open reporting guidance. | Fictional profiles and matches |
| `/simulator` | Cyber Attack Simulator | Work through six defensive scenarios, see outcomes, and track a local learning score. | Educational simulation |
| `/privacy-radar` | Privacy Radar | Load a sample or local image, run a demo scan, and apply **real** canvas blur or solid masking before downloading the redacted PNG. | Demo detections + real local redaction |
| `/immune-system` | Digital Immune System | Browse fictional community threat indicators, filter and inspect them, and submit a minimal local indicator. | Fictional community data |
| `/trust-circle` | Trust Circle | Save trusted contacts, run a guided urgent-check workflow, log verification requests, and record outcomes. | Local demonstration workflow |
| `/settings` | Settings | Edit the demo profile, switch themes, change preferences, export demo JSON, and clear local data. | Local only |

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | [Next.js 16.4.6](https://nextjs.org/) (App Router, Turbopack builds) |
| UI runtime | [React 19.3.1](https://react.dev/) |
| Language | [TypeScript 5.9](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS 4.3](https://tailwindcss.com/) with CSS variables and a small shadcn/ui-style component layer |
| Components | Radix UI primitives, class-variance-authority, clsx, tailwind-merge |
| Icons | [Lucide](https://lucide.dev/) |
| Motion | [Framer Motion 14](https://motion.dev/) |
| Charts | [Recharts 3](https://recharts.org/) |
| State | [Zustand 5](https://zustand.docs.pmnd.rs/) with `persist` |
| Forms | [React Hook Form 7](https://react-hook-form.com/) + [Zod 4](https://zod.dev/) |
| Toasts | [Sonner](https://sonner.emilkowal.ski/) |
| Fonts | Inter Variable via Fontsource |

## Screenshots

| | |
| --- | --- |
| **Dashboard** — the primary overview | **CyberSense** — illustrative message analysis |
| ![Dashboard](docs/screenshots/dashboard.png) | ![CyberSense](docs/screenshots/cybersense.png) |
| **DeepGuard** — media forensics walkthrough | **PrivacyLens** — fictional permission catalog |
| ![DeepGuard](docs/screenshots/deepguard.png) | ![PrivacyLens](docs/screenshots/privacylens.png) |
| **Digital Doppelgänger** — identity monitoring | **Cyber Attack Simulator** — defensive practice |
| ![Identity](docs/screenshots/identity.png) | ![Simulator](docs/screenshots/simulator.png) |
| **Privacy Radar** — local image redaction | **Digital Immune System** — fictional threat community |
| ![Privacy Radar](docs/screenshots/privacy-radar.png) | ![Immune System](docs/screenshots/immune-system.png) |
| **Trust Circle** — independent verification workflow | **Settings** — profile, themes, and local data |
| ![Trust Circle](docs/screenshots/trust-circle.png) | ![Settings](docs/screenshots/settings.png) |

**Mobile dashboard**

<img src="docs/screenshots/dashboard-mobile.png" alt="Mobile dashboard at 390 pixels wide" width="390" />

## Features

### Application shell

- Persistent dark sidebar with grouped navigation, active states, notification badge, profile summary, and a collapsible compact mode.
- Sticky top bar with breadcrumbs, global search, notification center, theme toggle, and profile menu.
- Command/search palette opened with `Ctrl+K` or `⌘K`, including keyboard navigation.
- Three themes: **Hybrid** (default), **Light**, and **Dark**, applied before paint to avoid a flash of the wrong theme.
- Responsive layouts verified at 390 px, 768 px, and 1440 px widths.
- Toast feedback for local actions, plus explicit empty states and confirmation dialogs for destructive actions.

### Dashboard

- Personalized greeting using the saved demo profile name.
- Hero overview with fictional focus card, quick actions, and a client-only date label.
- Animated security activity chart with 7-day and 4-week ranges.
- Threat-mix chart, stat cards, recommendations, security events, and a merged recent-activity feed.
- Activity entries derive from local CyberSense, Privacy Radar, Trust Circle, and simulator actions.

### CyberSense

- Message, link, and email input modes with sample content.
- Analysis loader, risk score ring, signal breakdown, recommended actions, and a result history stored locally.
- Results are deterministic mock output and are labelled as simulated.

### DeepGuard

- Drag-and-drop file selection with image, video, and audio previews.
- Illustrative forensic report with confidence, warning signs, metadata notes, and recommended checks.
- Files stay in memory and are never uploaded.

### PrivacyLens

- Searchable, filterable catalog of fictional apps.
- Permission explanations, concern levels, app-detail dialogs, and an iOS/Android review guide.
- A locally persisted privacy checklist.

### Digital Doppelgänger (Identity)

- Demo profile monitoring with add, remove, and status display.
- Similarity-match cards, evidence review dialog, and local status changes (`new`, `reviewing`, `reported`, `dismissed`).
- Reporting guidance and a locally derived review timeline.
- Optional reference photo stays in memory and is never stored or sent.

### Cyber Attack Simulator

- Six fictional scenarios covering password reuse, phishing, app permissions, urgent requests, oversharing, and account recovery.
- Immediate outcome explanations, safer alternatives, scenario navigation, and a persisted learning score.
- Progress can be reset from the header or per scenario.

### Privacy Radar

- Sample boarding-pass document and local image upload (PNG, JPG, WebP; PDF workflow preview only).
- **Real local processing:** selected regions are blurred with a canvas filter or covered with solid masks.
- Before/after comparison, adjustable blur strength, per-region toggles, and a downloadable redacted PNG.
- Scan metadata is saved to local history; the source file itself is never stored.
- Clear warnings that detection is illustrative and that no redaction is guaranteed clean.

### Digital Immune System

- Fictional community indicators using the reserved `.example` namespace.
- Search, status filters, charts, category distribution, and an indicator-detail dialog.
- Local indicator submission with Zod validation, a confirmation checkbox, and a simulated review delay.
- Explicit anonymity and moderation explanations.

### Trust Circle

- Trusted-contact cards with independent verification methods and hints.
- Guided four-step urgent-check workflow.
- Request logging, pending-check queue, outcome recording, verification history, and contact removal.
- The prototype never sends messages, places calls, or contacts anyone.

### Settings and persistence

- Demo profile editing with validation; changes update greetings, avatars, and the top bar.
- Theme selection, notification preferences, privacy preferences, and compact-sidebar control.
- JSON export of all demo data.
- "Clear demo data" restores the original sample workspace while keeping the current theme.
- Persisted values include theme, sidebar state, profile, preferences, notifications, CyberSense history, monitored profiles and matches, simulator answers, privacy checklist, threat indicators, contacts, verifications, and Radar scan metadata.

## Implemented vs. simulated

| Capability | Status |
| --- | --- |
| Navigation, responsive shell, themes, search, notifications, profile menu | **Implemented** |
| Form validation, dialogs, empty states, toasts, keyboard shortcuts | **Implemented** |
| Local persistence, export, and demo reset | **Implemented** |
| Privacy Radar canvas blur/mask and PNG download | **Implemented locally** |
| Service contracts with mock implementations | **Implemented** |
| CyberSense risk analysis | **Simulated** — deterministic sample output, no NLP or link fetching |
| DeepGuard media forensics | **Simulated** — no model, metadata parser, or reverse search |
| PrivacyLens app catalog and permissions | **Fictional** — no device inspection |
| Identity profile search and similarity matches | **Fictional** — no platform API calls |
| Simulator scoring and scenarios | **Educational simulation** |
| Immune System indicators and community data | **Fictional** — no network submission |
| Trust Circle verification | **Workflow demo** — no messages, calls, or identity checks |
| Accounts, backend, database, real-time monitoring | **Not implemented** |

## How data is handled

- The app never asks for passwords, one-time codes, API tokens, or credentials. Do not enter real secrets into any field.
- All demo state is stored under the `digital-doppelganger-store` key in `localStorage`.
- There are no API calls, analytics, trackers, or external uploads in this prototype.
- Privacy Radar reads a selected file with the browser `FileReader`, draws it to a canvas, and keeps it in memory. Only scan metadata is persisted.
- Export creates a JSON download in the browser. Clear demo data removes local changes and restores the seed content.
- Because storage is per-browser, demo state does not sync across devices and disappears if site data is cleared.

## Project structure

```text
.
├─ docs/
│  └─ screenshots/           # README screenshots
├─ public/                   # static assets
├─ src/
│  ├─ app/
│  │  ├─ (app)/              # application shell routes
│  │  │  ├─ dashboard/
│  │  │  ├─ cybersense/
│  │  │  ├─ deepguard/
│  │  │  ├─ privacylens/
│  │  │  ├─ identity/
│  │  │  ├─ simulator/
│  │  │  ├─ privacy-radar/
│  │  │  ├─ immune-system/
│  │  │  ├─ trust-circle/
│  │  │  └─ settings/
│  │  ├─ globals.css         # theme tokens and base styles
│  │  ├─ layout.tsx          # metadata, theme bootstrap
│  │  └─ page.tsx            # redirects to /dashboard
│  ├─ components/
│  │  ├─ layout/             # app shell, sidebar, topbar, search, notifications
│  │  ├─ providers/          # theme provider
│  │  ├─ shared/             # page headers, stat cards, notices, dropzone, time labels
│  │  └─ ui/                 # small shadcn/ui-style primitives
│  ├─ data/                  # fictional seed content per module
│  ├─ features/              # one view implementation per module
│  ├─ lib/
│  │  ├─ services/           # contracts + mock service implementations
│  │  └─ utils.ts            # formatting, ids, sleep, class helpers
│  ├─ store/                 # persisted Zustand store
│  └─ types/                 # shared domain types
├─ .env.example
├─ components.json
├─ eslint.config.mjs
├─ next.config.ts
├─ package.json
└─ tsconfig.json
```

## Getting started

### Prerequisites

- Node.js **20.9.0 or newer**
- npm (the repository includes a `package-lock.json`)

### Install

```bash
npm install
```

### Develop

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root route redirects to `/dashboard`.

### Build and run production

```bash
npm run build
npm start
```

`npm start` serves the production build on port 3000 by default. To use another port:

```bash
npm start -- -p 3001
```

### Quality checks

```bash
npm run lint
npm run typecheck
```

There is no automated test suite in the repository yet. The prototype was verified during development with lint, TypeScript, production builds, and a separate Puppeteer QA script covering navigation, responsive overflow, forms, persistence, canvas redaction, downloads, and console errors.

## Environment variables

Copy `.env.example` to `.env.local` only if you need to override the public app origin.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | No | Public origin used for metadata. Defaults to `http://localhost:3000`. |

The example file also lists commented placeholders for a future backend (Supabase, OpenAI, threat-intelligence API). **They are not used by this prototype.** Never place secret keys in `NEXT_PUBLIC_*` variables, and never commit `.env.local`.

## Known limitations

- **Everything is a frontend demonstration.** There is no backend, authentication, database, email delivery, push notification, or real-time monitoring.
- **Analysis is illustrative.** CyberSense, DeepGuard, identity matching, and threat intelligence do not inspect real content, query platforms, or use machine-learning models.
- **Privacy Radar detection is predefined.** Uploaded images receive the same illustrative regions as the sample. The blur and mask rendering is real, but detection is not, and there is no OCR. PDF pages cannot be previewed or redacted in this prototype.
- **Identity URLs are validated for shape only.** No profile is fetched or searched, and all matches are fictional.
- **Trust Circle cannot verify anyone.** It records a workflow; it never sends messages, places calls, or contacts third parties.
- **Local storage is limited.** Demo data is per-browser, unencrypted at the application level, and lost when site data is cleared. It is not suitable for real personal records.
- **Accessibility is not independently audited.** Keyboard navigation, focus states, labels, and reduced-motion support are present, but a formal WCAG audit has not been completed.
- **English-only sample content** and a single fictional persona (Aarav Mehta) keep the demo focused.
- **No test suite or CI pipeline** is included yet.
- **No license has been selected** for this repository at the time of writing.

## Roadmap

- Replace mock services behind the existing contracts with reviewed backend implementations.
- Add encrypted, user-owned storage and explicit consent/retention controls.
- Add real detection pipelines only with transparent limitations and human review.
- Extend Privacy Radar with OCR, PDF page rendering, and stronger verification of redacted output.
- Add DeepGuard provenance and model-integration research with clear confidence reporting.
- Integrate identity monitoring through official platform APIs and abuse-reporting workflows.
- Add moderation, anonymization review, and abuse resistance to the threat-intelligence concept.
- Complete an accessibility audit, add internationalization, and support more sample personas.
- Add unit, integration, and end-to-end tests plus a CI workflow.
- Evaluate a hosted demo deployment with no real user data.

## Contributing

Contributions, issues, and design feedback are welcome.

1. Fork the repository and create a focused branch.
2. Keep all sample data fictional and preserve the demo/simulation labels.
3. Never add real personal data, credentials, tokens, or secret keys.
4. Run `npm run lint`, `npm run typecheck`, and `npm run build` before opening a pull request.
5. Describe the user-facing change, screenshots for visual work, and any new limitations.

Please keep changes aligned with the prototype's privacy-first, no-surveillance approach.
