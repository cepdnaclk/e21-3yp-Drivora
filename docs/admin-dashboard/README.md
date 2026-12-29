# Drivora Admin Dashboard

A web page for viewing the drivers registered in the Drivora app.

> **Status: work in progress, not ready for use.** Sign-in does not currently work, and access is not yet limited to administrators. See [Known issues](#known-issues).

## Intended features

- List registered users, 10 per page, with search by name, email or vehicle
- Sort by registration date, name or vehicle
- Totals for users, vehicles, today's registrations and cloud-synced users
- View one user's details
- Export the list as CSV (`drivora-users-YYYY-MM-DD.csv`)
- Delete a user's record

## Files

| File | Purpose |
| :--- | :--- |
| `index.html` | Page structure |
| `styles.css` | Styling |
| `app.js` | Sign-in, data loading, search, export and delete |
| `firebase-config.js` | Firebase project configuration |

It uses plain HTML, CSS and JavaScript with Firebase Authentication (Google sign-in) and Cloud Firestore.

## Run locally

```bash
cd docs/admin-dashboard
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Known issues

1. **Firebase does not load.** `index.html` includes the modular Firebase scripts, but `app.js` uses the older `firebase.auth()` style. The page needs the compat scripts: `firebase-app-compat.js`, `firebase-auth-compat.js` and `firebase-firestore-compat.js`.
2. **No admin restriction.** `checkAdminAccess()` in `app.js` returns `true` for every signed-in account. Fix this before fixing issue 1.
3. **Vehicle names do not appear.** The app saves the vehicle as `vehicleModel`, but the dashboard reads `carModel`.

## Security

Checks in this page can be bypassed, because the page runs in the visitor's browser. Access must be enforced by Firestore security rules. Before the dashboard is used, the rules should:

- let users read and write only their own `users/{email}` document and its `incidents`
- let only administrators read, or delete, other users' data
- prevent anyone from changing the administrator list from a browser

`app.js` looks for administrators in the `admins` collection, with one document per administrator and the email address as the document ID.

---
Drivora Admin Dashboard © 2026. All rights reserved.
