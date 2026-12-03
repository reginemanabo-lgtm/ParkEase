# ParkEase – Parking Reservation System

## Requirements
- Node.js 18 or newer
- npm

## Run the project
1. Extract the ZIP file.
2. Open the extracted `ParkEase` folder in VS Code.
3. Open the terminal in that folder.
4. Run `npm install`.
5. Run `npm run dev`.
6. Open the Vite URL shown in the terminal (usually http://localhost:5173).

The React website runs on port 5173 and the Express API runs on port 4000.

## Admin / Staff login
- Email: admin@parkease.com
- Password: admin6767

## Customer login
Register using any personal email address (do not use the reserved admin email), then log in with the same email and password.

## Main workflow
- Landing page asks “Have an account?” with Yes and No choices.
- Yes leads to Log In; No leads to Register Account.
- After login, the system identifies Customer or Admin/Staff.
- Customers can view spaces, select an available slot, submit a date/time request, and wait for Admin/Staff review.
- Admin/Staff can add, update, and delete spaces, then approve or decline pending reservations.
- Customers see the latest status and admin note on their dashboard and reservation history.
- Logout always asks “Are you sure you want to Log out?” Yes logs out; No closes the confirmation and returns to the same dashboard.

## Notes
- The backend stores demo data in `server/db.json`. Do not delete this file while the server is running.
- This is a classroom/demo implementation. Passwords are stored in the local JSON database for demonstration only; do not deploy it with real user credentials.
- The admin credentials are intentionally fixed to match the requested project specification.
