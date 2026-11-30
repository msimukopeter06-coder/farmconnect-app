# FarmConnect authentication page repair

## What was wrong
- The shared site header, mobile bar and footer were still being injected on the account page.
- The shared global `form { display:grid }` styling could override the browser's native hidden state, causing inactive login and registration forms to appear together.
- The account page needed a responsive story panel rather than the tall image/copy stack on narrow screens.

## Changes
- Added an `account-page` body class and hid shared site chrome only on this page.
- Added an explicit `[hidden] { display:none !important }` safeguard.
- Rebuilt the auth page layout sizing for a balanced desktop split.
- Kept the photo/story panel visible as a compact image banner on mobile/tablet.
- Made registration fields two-column only where space permits, stacking on small screens.
- Preserved `account.html`, existing form IDs, `account.js`, API endpoints and authentication logic.

## Preview
Open `frontend/pages/account.html`. Registration is the default tab; use the Log in tab or `account.html#login`.
