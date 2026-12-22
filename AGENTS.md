# EasyFind Project Rules

## Project Overview
- **Project:** EasyFind, a lost and found portal for ABES Engineering College students.

## Tech Stack
- **Frontend:** React with Vite, plain JavaScript (no TypeScript)
- **Styling:** Tailwind CSS v4 via `@tailwindcss/vite` (mobile-first and responsive)
- **Animations:** `motion` (framer-motion) for animations only
- **Routing:** React Router
- **Backend / Services:** Firebase v9+ modular SDK (Auth and Firestore only)
- **Image Uploads:** Cloudinary unsigned uploads
- **Maps:** Leaflet with `react-leaflet` and OpenStreetMap tiles

## Disallowed Technologies
- No backend server
- No MongoDB
- No Firebase Storage
- No Redux
- No UI component libraries (only `motion` is allowed for animations)

## Design
- **Theme:** Minimalist, monochrome "neon on black".
- **Palette:** Near-black background (`#050505`), white and soft grey text and borders. No other colours, except small status dots (soft white for Lost, dimmer grey for Found).
- **Neon Glow:** Subtle `text-shadow` glow on white text, thin 1px white/grey borders with soft white `box-shadow` glow on buttons and cards, brightening smoothly on hover.
- **Typography:** One clean modern sans font (`Space Grotesk` via Google Fonts), large bold headings, generous spacing, and no clutter.
- **Tokens & Classes:** Colours, glow shadows, and transition timings live as CSS variables in `src/index.css` with reusable classes `.glow-text`, `.glow-border`, `.btn-neon`, `.btn-neon-solid`, `.card-neon`, and `.input-neon`.
- **Motion:** Smooth `300ms`–`500ms` `ease-out` transitions, fade-and-slide-up page transitions between routes, soft hover effects, gentle loading skeletons, and full support for `prefers-reduced-motion`.
- **Maps:** Leaflet map tiles use a dark monochrome CSS filter (invert + grayscale + reduced brightness) to match the theme.

## Coding Standards
- Keep code simple and beginner-readable: small components, short comments, no clever abstractions.
- All secrets and config must come from `.env` variables starting with `VITE_`.
- Mobile-first and responsive design.
- Do not change Firestore security rules; they are managed in the Firebase console.

## Workflow After Each Task
- Run the app and check for errors.
- Summarize in simple words what was changed and how to test it.
