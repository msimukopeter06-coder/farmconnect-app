# FarmConnect marketplace UX — phase 2

## Implemented
- Added marketplace location filtering and sort options (newest, price ascending/descending, product name).
- Added product detail dialog with quantity, seller, location, description and a seller-supplied-information disclaimer.
- Added direct call and WhatsApp actions from product details.
- Added share support using the Web Share API, with clipboard/prompt fallback.
- Added shareable product URLs using `?product=<listing-id>`; opening the URL loads the product detail after public listings arrive.
- Added seller profile dialog that groups public listings by seller phone (falling back to seller name), shows the supplied location and contact actions, and links to the seller's other listings.
- Added a seller dashboard overview showing the user's product, land and transport post counts, plus a clearer post-management section.

## Data and safety constraints
- No new backend endpoints or database schema changes.
- No fabricated seller verification, ratings, reviews, delivery promises or trust badges. Seller details are explicitly described as seller-supplied and should be confirmed directly.
- Existing public listing fields and `/api/listings`, `/api/my`, and `/api/mine/delete` contracts are unchanged.
- Editing listings is not offered because the current backend exposes deletion and ownership listing, but no update endpoint.

## Validation
- `node --check` passed for the changed market and account scripts and the backend.
- Checked for duplicate IDs in market and account pages; none found.
- Confirmed all new marketplace DOM hooks are present.
- Started the existing backend in file-storage mode and confirmed `/healthz`, `/market.html`, and `/account.html` respond.
- Browser QA with a configured production database and real user accounts remains recommended before deployment.
