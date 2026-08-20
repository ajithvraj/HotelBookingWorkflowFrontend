# 🏨 Grand Horizon Resort — Hotel Booking & Front Desk Workflow Portal

A modern, full-lifecycle luxury hotel booking and administrative front desk operations web application built with **React**, **Vite**, and **Tailwind CSS**, designed for seamless integration with an **ASP.NET Core REST API** backend.

---

## 🌟 Key Highlights & Features

### 👤 1. Guest Booking Journey (5-Step Reservation Stepper)
- **Step 1: Identity Registration** — Guest name, email, and phone validation with instant backend customer registration.
- **Step 2: Date & Capacity Search** — Check-in / check-out date picker with duration calculations and guest count selection.
- **Step 3: Suite Selection** — Interactive suite cards (Deluxe Ocean Suite, Executive Skyline King, Royal Villa) with amenities, real-time availability filters, and modal view.
- **Step 4: Reservation Summary** — Itemized stay review, night calculations, tax estimations, and price calculations in Indian Rupees (**₹**).
- **Step 5: Inquiry Submitted** — Instant booking reference generation (`GHR-XXXXX`) awaiting admin review.

### 🛡️ 2. Admin Operations Dashboard (`/admin/dashboard`)
- **Live Summary Metrics** — Dynamically computed counts for:
  - ⏳ **Pending Review** (Inquiries awaiting confirmation)
  - 🏨 **Confirmed Stays** (Awaiting guest arrival)
  - 🔑 **Checked-In Guests** (Currently in residence)
  - 💰 **Confirmed Revenue** (Total confirmed reservation value in ₹)
- **Status Filter Tabs** — Filter reservations by `All`, `Pending`, `Confirmed`, `CheckedIn`, `CheckedOut`, or `Cancelled`.
- **Review & Confirm Actions** — One-click booking approval generating customer magic access links and triggering backend SMTP confirmation emails.

### 🔗 3. Guest Magic Link Portal (`/booking/access?token={token}`)
- **Stage 1: Advance Payment** — Secure checkout simulation (Credit/Debit Card, UPI / Net Banking, Apple/Google Pay) updating `PaymentStatus` to `Paid`.
- **Stage 2: Digital Pre-Check-In** — Guest enters residential address and emergency contact ahead of time, advancing `PreCheckInStatus` from `NotStarted (1)` to `Completed (2)`.
- **Stage 3: Arrival Instructions** — Verified stay voucher and physical check-in instructions with print voucher capability.

### 📑 4. Front Desk Physical Check-In & Document Verification
- **Identity Document Upload** — Upload scanned ID documents supporting backend enum validation:
  - `Aadhaar`
  - `Passport`
  - `DrivingLicense`
- **ID Verification Step** — Document status shifts from `None` ➔ `Pending` ➔ `Verified`.
- **Physical Key Handover** — Check-In is strictly gated until the guest's ID is verified, transitioning status to `CheckedIn`.
- **Express Check-Out** — Releases the suite upon departure, transitioning status to `CheckedOut`.

---

## 🏗️ Technical Architecture & API Specification

### Backend Data Contracts & Enums

| Enum | C# Definition | Values |
|---|---|---|
| **`BookingStatus`** | `enum BookingStatus` | `Pending = 1`, `Confirmed = 2`, `CheckedIn = 3`, `CheckedOut = 4`, `Cancelled = 5` |
| **`PaymentStatus`** | `enum PaymentStatus` | `Unpaid = 1`, `Pending = 2`, `Paid = 3`, `Failed = 4`, `Refunded = 5` |
| **`PreCheckInStatus`** | `enum PreCheckInStatus` | `NotStarted = 1`, `Completed = 2` |
| **`DocumentType`** | `enum DocumentType` | `Aadhaar = 1`, `Passport = 2`, `DrivingLicense = 3` |
| **`DocumentStatus`** | `enum DocumentStatus` | `None = 1`, `Pending = 2`, `Verified = 3`, `Rejected = 4` |

---

## 🔄 End-to-End Workflow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Guest
    participant Frontend as React Frontend
    participant Backend as ASP.NET Core API
    actor Admin as Front Desk Admin

    Guest->>Frontend: Fill 5-Step Booking Form
    Frontend->>Backend: POST /api/bookings
    Backend-->>Frontend: 200 OK (Status: Pending)
    
    Admin->>Frontend: Open Admin Dashboard
    Admin->>Frontend: Click "Confirm Booking"
    Frontend->>Backend: POST /api/admin/bookings/{id}/confirm
    Backend-->>Guest: Sends Magic Link via Email (Mailtrap SMTP)
    
    Guest->>Frontend: Opens Magic Link Portal (?token=...)
    Guest->>Frontend: Completes Advance Payment (₹)
    Frontend->>Backend: POST /api/bookings/access/pay (Payment: Paid)
    
    Guest->>Frontend: Submits Address & Emergency Contact
    Frontend->>Backend: POST /api/precheckin (PreCheckIn: Completed)
    
    Note over Guest,Admin: Guest Arrives at Hotel Reception
    
    Admin->>Frontend: Uploads ID (Aadhaar / Passport / DrivingLicense)
    Frontend->>Backend: POST /api/admin/checkin/{id}/document
    Admin->>Frontend: Clicks "Verify Document"
    Frontend->>Backend: POST /api/admin/checkin/{id}/verify
    
    Admin->>Frontend: Clicks "Check In Guest"
    Frontend->>Backend: POST /api/admin/checkin/{id} (Status: CheckedIn)
    
    Admin->>Frontend: Clicks "Check Out"
    Frontend->>Backend: POST /api/admin/bookings/{id}/checkout (Status: CheckedOut)
```

---

## 💻 Tech Stack

- **Framework**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Styling**: Tailored Modern CSS + Utility classes (Responsive & Dark Mode UI)
- **HTTP Transport**: Fetch API with automated Bearer token injection, robust error extraction, and Vite development proxy fallback
- **Currency Standard**: Indian Rupee (`INR` / `₹`) with `en-IN` numbering format

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (v9 or higher)
- Running ASP.NET Core Backend (default: `https://localhost:7002`)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/ajithvraj/HotelBookingWorkflowFrontend.git

# Navigate into project directory
cd HotelBookingWorkflowFrontend

# Install dependencies
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory (or use `.env.example`):
```env
VITE_API_BASE_URL=https://localhost:7002
```

### 4. Running the Development Server
```bash
# Starts Vite development server strictly locked on port 5173
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 5. Production Build
```bash
npm run build
```

---

## 🖼️ UI Component Overview

- **`Navbar.jsx` & `Footer.jsx`**: Luxury resort navigation with quick toggle between Guest Booking Portal and Admin Portal.
- **`HeroBanner.jsx` & `Highlights.jsx`**: Immersive resort visuals, suite preview cards, and promotional highlights.
- **`Step1Identity.jsx` - `Step5Success.jsx`**: Modular step-by-step reservation wizard.
- **`AdminLogin.jsx`**: Admin authentication form with JWT token storage.
- **`AdminDashboard.jsx`**: Operations workspace with real-time revenue cards, booking tables, document inspection, and lifecycle actions.
- **`BookingAccessPay.jsx`**: Secure guest portal with step progression from payment settlement to pre-check-in registration and stay voucher display.

---

## 📜 License

This project is licensed under the MIT License.
