# CampusConnect · PEC Chandigarh

> One Place for Campus Updates — Announcements, Class Schedules, Academic Alerts, Clubs, Hackathons, Internships & Role-Based Admin Dashboard.

## Folder Structure (VS Code Ready)

```text
campusconnect-pec/
├── ui-ux/                    # Standalone UI/UX Design System (copy directly into VS Code)
│   ├── design-tokens.css     # White (Light) & Royal Blue (Dark) + Orange accent tokens
│   ├── tailwind.config.js    # Complete Tailwind configuration
│   ├── CampusConnectUI.css   # Ken Burns slideshow & UI motion styles
│   └── theme-guide.md        # Palette, typography & UX documentation
├── backend/                  # Express REST API + Persistent JSON DB + Strict RBAC
│   ├── server.js             # API endpoints (Auth, RBAC, Announcements, Schedules, Uploads)
│   ├── db.js                 # Atomic JSON store + PEC Chandigarh seed data
│   ├── authMiddleware.js     # scrypt hashing + HMAC-SHA256 JWT + RBAC middleware
│   ├── branchUtils.js        # Detects branch codes in PEC student email IDs
│   └── firebase/             # Production Firebase pack (Auth, Firestore, Storage, FCM)
│       ├── firebaseConfig.js
│       ├── firebaseService.js
│       ├── firestore.rules
│       ├── storage.rules
│       └── firebase-messaging-sw.js
└── frontend/                 # React + Vite + Tailwind CSS full web application
    ├── public/images/        # PEC logo + 6 animated campus landmark photos
    └── src/                  # Pages, Components, Contexts, API service & Data
```

## Quick Start in VS Code

### 1. Start Backend API (`http://localhost:5000`)
```bash
cd backend
npm install
npm start
```

### 2. Start Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

## Demo Login Credentials
| Portal | Role | Email | Password |
| --- | --- | --- | --- |
| Teacher / Admin | Website Creator (Super Admin) | `creator@pec.edu.in` | `Creator@PEC2026` |
| Teacher / Admin | Verified Faculty (CSE) | `dr.sharma.cse@pec.edu.in` | `Faculty@PEC2026` |
| Teacher / Admin | Verified Faculty (ECE) | `prof.verma.ece@pec.edu.in` | `Faculty@PEC2026` |
| Teacher / Admin | Authorized Branch CR (CSE) | `arjun.bt24cse@pec.edu.in` | `Student@PEC2026` |
| Student Login | Regular Student (ECE) — **Blocked from Admin** | `priya.bt24ece@pec.edu.in` | `Student@PEC2026` |

## Key Rules Enforced
- **Zero-Green Policy**: Vibrant **Orange** replaces green for all verified, active, live, and success indicators.
- **Theme Toggle**: Interconvertible **White (Light Mode)** and **Royal Blue (Dark Mode)**.
- **Unlimited Admins**: No cap on Teachers or CRs across any branch.
- **Strict RBAC**: Student IDs containing branch codes (`.bt24cse`, `.bt24ece`, numeric SIDs) cannot access the Admin Portal unless granted CR access by the **Website Creator** or a **Verified Teacher**. Only the **Creator** can add/remove Teachers.
