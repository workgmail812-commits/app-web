# TicketWala Pakistan (ٹکٹ والا پاکستان) 🎟️

Pakistan's premier event discovery, event management, and ticketing platform. Built with **Next.js 14 (App Router)**, **React 18**, **TypeScript**, **Tailwind CSS**, and **Firebase Realtime Database**.

---

## 🌟 Features Overview

### 1. 🔍 Attendee & Discovery Features
- **Modern Landing Page**: High-impact hero section with Pakistani metropolitan backdrop, search bento box, featured trending highlights, and category explorers.
- **Personalized Home Feed**: Authenticated discovery tailored to Pakistani cities (Lahore, Karachi, Islamabad, Rawalpindi, etc.) and genre categories.
- **Live Search & Filter**: Real-time keyword search, Pakistani city dropdown, category chips, and price/date sorting.
- **Rich Event Details**: Cover banners, event schedules, organizer verification badge, venue logistics with Google maps pin, and multi-tier pass selection.
- **Instant Checkout**: Multi-tier quantity selection, PKR (Rs.) subtotal with 3% transparent ticketing fee, attendee contact forms, and localized payment options:
  - 🟢 **JazzCash Mobile Wallet**
  - 🟢 **EasyPaisa Wallet & QR**
  - 💳 **Pakistani Visa / Mastercard Debit & Credit Cards**
  - 🏦 **Direct IBFT / Raast Bank Transfer**
  - 🚪 **Pay at Gate / On Arrival**
- **Dynamic QR Code Ticket Passes**: Instant digital pass issuance (`qrcode.react`) with unique ticket codes (`TW-PK-XXXX-XX`), holder information, and print capability.
- **Saved / Bookmarked Events**: Real-time bookmarking synced directly to Firebase Realtime Database.
- **Order & Transaction Receipts**: Comprehensive booking history with line item breakdowns.
- **In-App Notifications**: Real-time alerts for ticket issuance, event reminders, and updates.

### 2. 🎪 Organizer Workspace & Management
- **Command Dashboard**: Real-time KPI cards for Gross Revenue in PKR, Total Tickets Sold, Active Events, and Gate Check-In Rate.
- **Multi-Step Event Creator**: 5-step wizard covering Basic Details, Banner Media presets, Date & Venue, Multi-Tier Pricing (General, VIP, Gold, Early Bird), and Publish/Draft controls.
- **Event Roster & Inventory**: Manage status (`published`, `draft`, `sold_out`, `completed`, `cancelled`), adjust capacity, and track sales progress bars.
- **Attendee Rosters**: Live guest list with search, ticket tier badges, check-in timestamps, and manual admission toggles.
- **Gate QR Scanner**: Interactive camera scanning console + manual pass verification with instant duplicate check-in prevention and admission alerts.
- **Sales Analytics**: Gross revenue breakdown by event, ticket tier distribution, and Pakistani payment gateway share.

### 3. 🛡️ Administrative Control Center
- **Platform KPIs**: Total Users, Verified Organizers, Active Events, and Platform Volume in PKR.
- **User Directory**: Search and assign roles (`attendee`, `organizer`, `admin`).
- **Organizer Verification**: Grant and revoke official verified partner badges.
- **Event Moderation**: Approve, feature on hero spotlight, or suspend events across Pakistan.
- **Dispute & Report Center**: Resolve community flags and refund inquiries.
- **System Configuration**: Adjust default currency (PKR), platform commission %, minimum ticket fees, and maintenance mode.

---

## 🏗️ Technology Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript (Strict Typing) |
| **UI & Styling** | React 18, Tailwind CSS, Glassmorphic Accents |
| **Typography** | Plus Jakarta Sans (Google Fonts) |
| **Iconography** | Google Material Symbols Outlined |
| **Authentication** | Firebase Authentication (Email / Password) |
| **Database** | Firebase Realtime Database (`pakistan-event-manager`) |
| **Storage** | Firebase Storage |
| **Ticketing & Passes**| `qrcode.react`, Canvas QR & Barcodes |
| **Deployment** | Vercel Ready |

---

## 📂 Project Architecture

```
project/
├── app/
│   ├── globals.css                 # Global Tailwind & design token stylesheet
│   ├── layout.tsx                  # Root layout with AuthProvider & Navigation
│   ├── page.tsx                    # Landing page (Logged out)
│   ├── login/                      # Login page with Firebase Auth
│   ├── signup/                     # Signup with Attendee / Organizer role selection
│   ├── home/                       # Authenticated discovery feed
│   ├── explore/                    # Search, city filter, & category pills
│   ├── events/[eventId]/           # Event detail view & ticket selector
│   ├── checkout/                   # Checkout flow & PKR payment options
│   ├── payment/
│   │   ├── success/                # Confetti celebration & ticket links
│   │   └── failed/                 # Transaction error handling
│   ├── tickets/                    # Attendee passes (Active & Past)
│   │   └── [ticketId]/             # Dynamic QR pass view & print
│   ├── saved/                      # Bookmarked events
│   ├── orders/                     # Order history & receipts
│   ├── notifications/              # In-app notification center
│   ├── profile/                    # User profile editor
│   ├── settings/                   # User preferences & security
│   ├── organizer/                  # Organizer Workspace
│   │   ├── layout.tsx              # Organizer sidebar drawer
│   │   ├── dashboard/              # Organizer metrics & recent orders
│   │   ├── events/                 # Event management roster
│   │   │   ├── create/             # 5-step event creation wizard
│   │   │   └── [eventId]/          # Manage single event & inventory
│   │   ├── attendees/              # Attendee roster & manual check-in
│   │   ├── analytics/              # Revenue charts & tier stats
│   │   └── scanner/                # Gate QR code scanner console
│   └── admin/                      # Administrative Control Center
│       ├── layout.tsx              # Admin sidebar drawer
│       ├── dashboard/              # Global platform metrics
│       ├── users/                  # User accounts & role assignment
│       ├── organizers/             # Organizer verification
│       ├── events/                 # Event moderation queue
│       ├── reports/                # Flagged content & disputes
│       └── settings/               # System commission & rules
├── components/
│   ├── ui/                         # Primitives: Button, Input, Select, Badge, Modal, LoadingState, EmptyState
│   └── common/                     # Domain: DesktopHeader, MobileBottomNav, EventCard, EventGrid, SearchBar, CategoryPills, TicketCard, QRDisplay, StatCard
├── lib/
│   ├── firebase/                   # Firebase Client, Auth, Database, Storage
│   ├── services/                   # High-level domain services (auth, event, ticket, order, notification, organizer, admin)
│   ├── context/                    # React AuthContext
│   ├── mockData.ts                 # Seed Pakistani events & cities
│   └── utils/                      # PKR currency formatters, date formatters, ticket code generators
├── types/                          # TypeScript definitions (user, event, ticket, order, notification, organizer, report)
├── tailwind.config.ts              # Stitch design system tokens & colors
└── package.json
```

---

## 🗄️ Firebase Realtime Database Structure

```json
{
  "users": {
    "userId": {
      "id": "string",
      "email": "string",
      "fullName": "string",
      "role": "attendee | organizer | admin",
      "city": "Lahore | Karachi | Islamabad | Rawalpindi",
      "savedEvents": { "eventId": true }
    }
  },
  "organizers": {
    "userId": {
      "userId": "string",
      "organizationName": "string",
      "verified": true,
      "totalEventsHosted": 5
    }
  },
  "events": {
    "eventId": {
      "id": "string",
      "title": "Atif Aslam Live in Concert",
      "city": "Lahore",
      "venueName": "Gaddafi Stadium Arena",
      "status": "published | draft | sold_out | completed",
      "ticketTiers": [
        {
          "id": "tier_general",
          "name": "General Admission",
          "price": 3500,
          "quantity": 5000,
          "quantitySold": 1840
        }
      ]
    }
  },
  "tickets": {
    "ticketId": {
      "id": "string",
      "orderId": "string",
      "eventId": "string",
      "holderName": "Ali Khan",
      "qrCode": "TW-PK-8942-X7",
      "status": "valid | used | cancelled",
      "checkedInAt": "2026-11-15T20:15:00Z"
    }
  },
  "orders": {
    "orderId": {
      "id": "string",
      "userId": "string",
      "total": 7250,
      "paymentMethod": "jazzcash | easypaisa | card | bank_transfer | gate",
      "status": "confirmed"
    }
  },
  "notifications": {
    "userId": {
      "notificationId": {
        "title": "Tickets Confirmed! 🎟️",
        "read": false
      }
    }
  }
}
```

---

## 🚀 Getting Started Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build
```bash
npm run build
npm run start
```

---

## 🌐 Deploying to Vercel

1. Push your repository to GitHub.
2. Import the project into [Vercel](https://vercel.com).
3. Set the Root Directory to `./project` if deploying from monorepo root.
4. Optional: Provide custom Firebase environment variables in Vercel Project Settings if overriding standard defaults.
5. Click **Deploy**!
