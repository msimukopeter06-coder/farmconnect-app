# FarmConnect UI/UX refresh

This patch refreshes the existing static HTML/CSS/JS frontend without changing backend routes, form IDs, data contracts, or page scripts.

## Included
- Clearer visual hierarchy and more consistent spacing/type
- Split desktop homepage hero; compact mobile hero
- Cleaner green/neutral palette and softer surfaces
- More legible listing cards, counters, alerts, forms and filters
- Larger touch targets and visible keyboard focus states
- Mobile bottom navigation retained; desktop navigation retained
- Responsive breakpoints and reduced-motion support

## Apply
Replace `frontend/components/css/style.css` with the file in this patch. The ZIP also contains the complete frontend and backend source for convenience.

No backend or database changes are included.
