# EasyFind

A lost and found campus portal for ABES Engineering College students.

## Features

- **Google Sign-In:** Firebase Authentication with `signInWithPopup`.
- **Report Lost & Found Items:** Post items with category, campus location, date, photo upload (Cloudinary unsigned upload), and an optional Leaflet map pin.
- **Real-Time Feed:** Browse open items newest first with filters for type, category, campus location, and text search.
- **Smart Matches:** Automatically matches open lost and found items by category, location, title keywords, and map proximity.
- **Private Messaging:** Contact item posters privately inside the app without sharing phone numbers or emails.
- **My Posts:** Mark your items as returned or delete posts.

## Tech Stack

- React + Vite (JavaScript)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router
- Firebase v9+ Modular SDK (Auth & Firestore)
- Cloudinary (unsigned image uploads)
- Leaflet + `react-leaflet` (OpenStreetMap)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Firebase and Cloudinary values:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_CLOUDINARY_CLOUD_NAME`
   - `VITE_CLOUDINARY_UPLOAD_PRESET`
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
