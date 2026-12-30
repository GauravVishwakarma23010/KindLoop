# KindLoop — Donation & Reuse Platform (Frontend)

A complete, responsive web application for donating unused clothes and household items to verified NGOs, orphanages, and shelters — with a built-in **Dark Mode / Light Mode** toggle and interactive multi-role demo workflows persisted in `localStorage`.

## Features
- **Dark Mode / Light Mode Toggle:** Animated Sun/Moon switch in the navbar and footer (remembers preference + detects OS theme on first visit).
- **Landing Page:** Hero with live tracking lookup, animated impact counters, 3-step guide, accepted item categories, featured verified NGOs, and trust pillars.
- **Verified NGO Directory:** Search by name, area, pincode, or urgent need; filter by city, org type, and category; view full NGO profile modal.
- **3-Step Donation Wizard:** Multi-item listing with photo preview & hygiene checklist, pincode-sorted NGO picker, pickup slot scheduler, and instant tracking code + OTP generation.
- **Live Tracking & Receipts:** Enter any tracking code (e.g., `DRP-2026-00482`) to see the full lifecycle stepper, audit timeline, handover OTP, and printable PDF receipt.
- **Donor Dashboard:** Active/history donations, cancel/accept rescheduled slot, rate completed pickups, raise disputes, and manage saved pickup addresses.
- **NGO Onboarding Module:** Complete registration form with service pincodes, accepted categories, aggregate beneficiary summary, and mock private document uploads.
- **NGO Operations Portal:** Switch between demo NGOs, pause/resume requests, masked addresses before acceptance, accept & assign staff, propose alternate slots, verify handover OTP, and log distribution proof.
- **Admin Control Center:** Analytics bar charts, NGO verification queue, live donations table with SLA alerts & real CSV export, dispute resolution console, and category taxonomy CRUD.

## Run Locally
```bash
npm install
npm run dev
```

## Build for Production
```bash
npm run build
npm run preview
```
