# FarmConnect UI/UX Redesign Notes

## Direction
Modern, clean, marketplace-led agricultural platform. The redesign uses a restrained green-and-neutral palette, clearer hierarchy, softer surfaces, stronger spacing, and responsive layouts.

## What changed
- Refreshed the shared design system in `frontend/components/css/style.css` across navigation, cards, forms, buttons, page banners, homepage hero, counters, and mobile navigation.
- Reworked the Village Market page into a clearer marketplace experience with a sell panel, browse area, search, category filters, listing count, and helpful empty states.
- Improved product card semantics and visual hierarchy without changing the listing data contract, contact actions, API endpoints, or form submission flow.
- Promoted the Village Market feature on the homepage to reflect the marketplace-first direction.
- Kept the existing static HTML/JavaScript architecture, backend, authentication flow, language selector, offline support, and other page behaviours.

## Validation performed
- Ran `node --check` on all frontend JavaScript files.
- Checked market page IDs for duplicates and verified the IDs required by the market script remain present.
- Checked shared stylesheet and script references used by the pages.

## Run locally
The backend package is in `backend/` and expects its existing environment/database configuration. Install backend dependencies with `npm install` from that directory, then start it with `npm start`. Serve the `frontend/` files from the same origin expected by the backend API routes.

## Notes
This is a visual and interaction-structure refresh, not a backend rewrite. Existing data and account flows have been preserved. A full browser/device QA pass against a configured live database is still recommended before deployment.
