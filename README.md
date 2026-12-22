# Stock Bidding Portal

A full-stack B2B wholesale stock bidding portal with a clean green-and-white UI, real email/password authentication, role-based access control, and persistent **USD-only ($)** bidding backed by MongoDB.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS v4
- **Backend:** Node.js, Express, Mongoose
- **Database:** Local MongoDB (`stock_bidding_portal`)
- **Authentication:** JWT (`jsonwebtoken`) & `bcryptjs`

## Features
- Editorial landing page with contextual warehouse/stock imagery
- User registration & login (`users` collection in MongoDB)
- Protected routes for bidders (`/my-bids`, `/orders`, `/results`) and admins (`/admin`)
- Real-time USD ($) bid placement, persistence, and offline server error handling
- Admin tools for managing listings, statuses, and counter offers

## Prerequisites
- Node.js (v18 or higher)
- Local MongoDB running on `mongodb://127.0.0.1:27017`

## Setup & Running Locally

### 1. Backend Setup
```bash
cd backend
npm install