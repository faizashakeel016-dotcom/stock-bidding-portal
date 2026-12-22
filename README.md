Stock Bidding Portal

A B2B portal where wholesale buyers bid on warehouse stock lots in scheduled rounds. All prices, offers, counters and totals are in USD ($) only. There are no payment, invoice, deposit or refund flows.

Frontend: React + Vite + Tailwind CSS v4 (src/)
Backend: Node.js + Express + Mongoose (backend/)
Database: local MongoDB, database stock_bidding_portal
Auth: email + password, JWT (Authorization: Bearer <token>)
Accounts are created by the admin

Public sign-up is turned off.

There is no Register page. Visiting /register sends the user to /login.
POST /api/auth/register always returns 403.
Only an admin can create accounts, from Admin Panel → Users → Create User or with POST /api/admin/users.
An admin can create bidder or admin accounts. Passwords are hashed with bcryptjs and are never returned by the API.
On first start, the backend creates one admin from ADMIN_EMAIL / ADMIN_PASSWORD in backend/.env (only if no admin exists yet) and prints the admin email in the terminal.
Stocklist is for logged-in users only
/listings, /my-bids, /orders and /results need a login. Visitors are redirected to /login.
/admin needs an admin account. Bidders see "Access denied".
The Stocklist link is hidden in the navbar, home page and footer until the user logs in.
GET /api/listings and every /api/bids route return 401 without a valid token.
Public pages: / (home), /login, /schedules, /help.
Setup
1. Backend
bash
cd backend
npm install

Create backend/.env:

env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/stock_bidding_portal
CLIENT_ORIGIN=http://localhost:5173

JWT_SECRET=replace-this-with-a-long-random-secret-at-least-32-characters
JWT_EXPIRES_IN=7d

ADMIN_EMAIL=admin@stockbidding.local
ADMIN_PASSWORD=Admin@12345

Change JWT_SECRET and ADMIN_PASSWORD before sharing the project. The server will not start without JWT_SECRET.

Start the API (MongoDB must be running on 127.0.0.1:27017):

bash
npm run dev

On an empty database the server adds demo listings and bids, then creates the admin account.

2. Frontend

From the project root:

bash
npm install
npm run dev

Open http://localhost:5173. The frontend calls http://localhost:5000 by default. Set VITE_API_URL to use another address.

API routes
Method	Route	Access	Notes
GET	/api/health	Public	200 when MongoDB is connected, 503 when not
POST	/api/auth/login	Public	Returns { token, user }. 401 on wrong email or password
POST	/api/auth/register	Disabled	Always 403
GET	/api/auth/me	Logged in	Current user, without passwordHash
GET	/api/admin/users	Admin	List of all users
POST	/api/admin/users	Admin	Body { name, email, password, role }. 201 created, 400 invalid input, 409 email already used, 401 not logged in, 403 not admin
GET	/api/listings	Logged in	All listings
POST	/api/listings	Admin	Create a listing
PATCH	/api/listings/:listingCode/status	Admin	Open, Upcoming or Closed
GET	/api/bids	Logged in	Admin sees all bids, a bidder sees only their own
POST	/api/bids	Logged in	userId and bidder come from the token, not the request body
PATCH	/api/bids/:bidRef	Logged in	Bidders can only accept (In Cart) or decline (Declined) a counter on their own bid. Admins can counter and set any status
MongoDB collections
users: accounts with name, email, passwordHash, role
listings: stock lots
bids: bids and counters
counters: next bid number (BID-1008, BID-1009, ...)

Schedules, results and orders are still kept in frontend memory and reset on page refresh.

Quick checks
bash
curl.exe http://localhost:5000/api/listings
# 401: Please log in to continue.

curl.exe -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d "{}"
# 403: Public registration is disabled.

Log in as the admin, open Admin Panel → Users, create a bidder, then check the new document in MongoDB Compass under stock_bidding_portal → users.