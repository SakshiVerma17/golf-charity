# 🏌️ Golf Charity Platform

A full-stack web application built with **Next.js**, **Supabase**, and **Tailwind CSS** that allows users to:

- Register and login securely
- Add and manage golf scores
- Participate in monthly draws
- Check results and winnings
- View leaderboard rankings

---

## 🚀 Live Features

### 👤 Authentication
- Email & password signup/login using Supabase Auth
- Protected dashboard (only logged-in users can access)

### 📊 Score Tracking
- Add golf scores (1–45 range)
- Edit or delete scores
- Stores user-specific data securely

### 🎲 Monthly Draw System
- Admin can generate random monthly draw numbers
- Each draw contains 5 random numbers (1–45)

### 🎯 Result System
- Matches user scores with draw numbers
- Calculates number of matches
- Computes prize based on matches

### 🏆 Leaderboard
- Shows top users based on best match results

---

## 🧰 Tech Stack

- **Frontend:** Next.js (App Router)
- **Backend:** Supabase (Auth + Database)
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL (via Supabase)

---

## 📂 Project Structure
app/
├── page.tsx (Home)
├── login/page.tsx
├── signup/page.tsx
├── dashboard/page.tsx
├── components/
│ └── Navbar.tsx

lib/
└── supabase.ts


---

## 🔐 Security Features

- Dashboard is protected (redirects if not logged in)
- User-specific data isolation using Supabase `auth.uid()`
- Row Level Security (RLS) enabled in database

---

## ⚠️ Important Notes

### 💳 Payment Integration (Stripe)
Stripe payment system is **NOT implemented** in this project.

Reason:
- Stripe requires **invitation / approval for Indian accounts before activation**
- Due to this limitation, payment gateway integration was skipped

This can be added later once Stripe onboarding is available.

---

## 🛠️ Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/your-username/golf-charity-platform.git
cd golf-charity-platform
```
### 1. Install Dependencies
```bash
npm install
```
### 2. Run the project
```bash
npm run dev
```

