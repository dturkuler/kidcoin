# Kidcoin MVP Implementation Plan (v2)

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Build a web app (PWA) where parents create tasks for kids (one-off + daily/weekly/monthly), kids complete them with photo proof, parents approve/reject, late tasks get penalty, virtual balance accumulates for monthly payout — with gamification (badges/streaks), reward marketplace, and paid/unpaid task distinction.

**Architecture:** Next.js 15 (App Router) monolith with Prisma ORM + SQLite for MVP. Server components for data views, client components for interactivity. File upload via local disk (`public/uploads/`). Auth via NextAuth with credentials provider. Responsive design works as PWA for mobile with "Add to Home Screen". Real-time refresh via polling (15s interval).

**Tech Stack:**
- Next.js 15 + TypeScript + Tailwind CSS + shadcn/ui
- Prisma ORM + SQLite (@prisma/client, prisma)
- NextAuth.js v5 (Auth.js) with Credentials provider
- bcryptjs for password hashing
- zod for validation
- react-hot-toast for notifications
- next-pwa or custom service worker for PWA

---

## Key Domain Concepts (see CONTEXT.md)

- **Parent** — creates tasks, approves/rejects, manages family, defines rewards
- **Child** — completes tasks, submits photo proof, earns balance, spends on rewards, collects badges
- **Task** — has period type (once/daily/weekly/monthly), deadline, penalty for late. Can be **paid** (earns balance) or **unpaid** (family responsibility, no reward)
- **Late penalty** — flat 50% reduction when past deadline (configurable later)
- **Balance** — virtual, never negative. Parent pays out at month end, child can also spend on rewards
- **Reward Marketplace** — parent defines rewards (e.g. "1hr tablet" = 30 TL), child buys with balance
- **Gamification** — badges for achievements (first task, 3-day streak, 10 tasks completed), streak counter
- **Communication** — server over internet, polling (15s) for MVP, WebSocket later

---

## Database Schema (Prisma)

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  name         String
  passwordHash String
  role         String   @default("parent") // "parent" | "child"
  avatarUrl    String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  familyId     String?
  family       Family?  @relation(fields: [familyId], references: [id])
  tasksCreated Task[]   @relation("TaskCreator")
  tasksAssigned Task[]  @relation("TaskAssignee")
  transactions Transaction[]
  achievements Achievement[]
  redemptions  Redemption[]
}

model Family {
  id         String   @id @default(cuid())
  name       String?
  inviteCode String?  @unique
  createdAt  DateTime @default(now())
  members    User[]
  rewards    Reward[]
}

model Task {
  id            String    @id @default(cuid())
  title         String
  description   String?
  rewardAmount  Float     @default(0)
  isPaid        Boolean   @default(true) // false = family responsibility (no reward)
  periodType    String    @default("once") // "once" | "daily" | "weekly" | "monthly"
  deadline      DateTime? // calculated: daily=endOfDay, weekly=nextSunday, monthly=endOfMonth
  penaltyRate   Float     @default(0.5) // 0.5 = 50% reduction when late
  status        String    @default("pending") // "pending" | "submitted" | "approved" | "rejected"
  photoUrl      String?
  submittedAt   DateTime?
  reviewedAt    DateTime?
  reviewNote    String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  createdById   String
  createdBy     User     @relation("TaskCreator", fields: [createdById], references: [id])
  assigneeId    String
  assignee      User     @relation("TaskAssignee", fields: [assigneeId], references: [id])
}

model Transaction {
  id        String   @id @default(cuid())
  amount    Float    @default(0)
  type      String   @default("earned") // "earned" | "paid_out" | "reward_spent" | "adjusted"
  note      String?
  createdAt DateTime @default(now())

  userId    String
  user      User     @relation(fields: [userId], references: [id])
}

model Reward {
  id          String   @id @default(cuid())
  title       String   // "1 Saat Tablet", "Pizza Gecesi"
  description String?
  cost        Float    // bakiye miktarı
  emoji       String?  // 🎮 🍕
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())

  familyId    String
  family      Family   @relation(fields: [familyId], references: [id])
  redemptions Redemption[]
}

model Redemption {
  id         String   @id @default(cuid())
  status     String   @default("pending") // "pending" | "approved" | "rejected"
  note       String?
  createdAt  DateTime @default(now())
  reviewedAt DateTime?

  childId    String
  child      User     @relation(fields: [childId], references: [id])
  rewardId   String
  reward     Reward   @relation(fields: [rewardId], references: [id])
}

model Achievement {
  id        String   @id @default(cuid())
  type      String   // "streak_3", "first_task", "ten_tasks", "early_bird", "perfect_week"
  label     String   // "3 Gün Üst Üste", "İlk Görev"
  emoji     String?  // "🔥" "⭐"
  awardedAt DateTime @default(now())

  childId   String
  child     User     @relation(fields: [childId], references: [id])
}
```

---

## Pages / Routes

| Route | Role | Description |
|---|---|---|
| `/` | All | Landing → redirect to dashboard if logged in |
| `/auth/login` | All | Login page |
| `/auth/register` | All | Registration |
| `/dashboard` | Parent | Overview: pending approvals, children balances, weekly champ |
| `/dashboard` | Child | My tasks, streak, badges, balance |
| `/tasks` | Both | Task list (filtered by role) |
| `/tasks/new` | Parent | Create task (paid/unpaid, period, deadline, assignee, reward) |
| `/tasks/[id]` | Both | Task detail, submit proof, approve/reject |
| `/family` | Parent | Manage family, invite code, members |
| `/balance` | Both | Balance history, transactions |
| `/rewards` | Parent | Manage reward marketplace (add/edit/delete rewards) |
| `/rewards` | Child | Browse rewards, buy with balance |
| `/rewards/history` | Both | Redemption history |
| `/achievements` | Child | Badge collection, streak, level |

---

## MVP Implementation Tasks (Sprint 1)

### Task 1: Project Scaffolding

**Objective:** Initialize Next.js 15 project with TypeScript, Tailwind, shadcn/ui, Prisma, NextAuth.

**Files:**
- Create: project root `/home/doggy/projects/kidcoin/`
- Create: `prisma/schema.prisma`
- Create: `prisma/seed.ts`
- Create: `lib/prisma.ts`
- Create: `lib/auth.ts`
- Create: `app/api/auth/[...nextauth]/route.ts`
- Create: `middleware.ts`

**Steps:**
1. `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`
2. Install deps: prisma, @prisma/client, next-auth@beta, bcryptjs, zod, react-hot-toast
3. Init Prisma with SQLite, write schema
4. Write Prisma singleton
5. Write NextAuth config (Credentials provider)
6. Write API route handler for auth
7. Write middleware for route protection
8. Create seed script
9. `npx prisma db push` + seed
10. Verify `npm run dev`

### Task 2: Auth UI and Flow

**Files:** `app/auth/login/page.tsx`, `app/auth/register/page.tsx`, `components/AuthForm.tsx`, `app/api/auth/register/route.ts`

**Details:**
- Login: email + password
- Register: name, email, password, role (parent/child)
  - Parent: creates family, gets invite code
  - Child: enters invite code to join
- Zod validation server-side
- Toast on success/error

### Task 3: Dashboard Layout and Navigation

**Files:** `app/(app)/layout.tsx`, `components/Navbar.tsx`, `app/(app)/dashboard/page.tsx`

**Details:**
- Bottom nav on mobile (PWA-friendly), sidebar on desktop
- Parent dashboard: pending approvals count, children balances, weekly champ widget
- Child dashboard: current balance, streak counter, pending tasks, recent badges
- Polling (15s) with useSWR

### Task 4: Family Management

**Files:** `app/(app)/family/page.tsx`, `app/api/family/invite/route.ts`, `app/api/family/members/route.ts`

**Details:**
- Family members with avatars
- Generate/copy 6-char invite code
- Parent can remove child

### Task 5: Create Task with Paid/Unpaid, Period, Deadline

**Files:** `app/(app)/tasks/new/page.tsx`, `app/api/tasks/route.ts` (POST), `components/TaskForm.tsx`

**Details:**
- **New field: "Ödüllü mü?" toggle** — paid (earns balance) vs unpaid (family responsibility)
- If paid: reward amount input
- If unpaid: reward amount hidden, set to 0
- Period type: once/daily/weekly/monthly → auto-calculates deadline
- Assignee: select child
- Penalty rate: default 50%
- Zod validation
- Redirect to /tasks/[id] after create

### Task 6: Task List (Both Roles)

**Files:** `app/(app)/tasks/page.tsx`, `components/TaskCard.tsx`

**Details:**
- Parent: all family tasks, filter by child, status, paid/unpaid
- Child: only their tasks
- Each card: title, reward (or "Aile Görevi" badge), status badge, deadline, late indicator
- Paid tasks show coin icon, unpaid show heart/home icon
- Sort by deadline (nearest first)
- Empty state
- Polling 15s

### Task 7: Task Detail and Proof Submission

**Files:** `app/(app)/tasks/[id]/page.tsx`, `components/PhotoUpload.tsx`, `app/api/tasks/[id]/submit/route.ts`, `app/api/tasks/[id]/review/route.ts`, `app/api/upload/route.ts`

**Details:**
- Task detail: title, description, reward (or "Aile Görevi"), deadline, status, photo
- **Child view:** "Submit Proof" button → camera/gallery → confirm
- **Parent view:** if submitted, show photo + "Approve" / "Reject" buttons + note
- **Approve logic for paid tasks:** check if past deadline → apply penalty
  - Example: 10 TL reward, late → 5 TL earned
- Unpaid tasks: approved but no transaction created
- On approve (paid): create Transaction, check & award achievements
- File upload: `public/uploads/{cuid}.{ext}`, max 5MB, images only

### Task 8: Balance System

**Files:** `app/(app)/balance/page.tsx`, `app/api/balance/route.ts`, `components/TransactionList.tsx`

**Details:**
- Child: current balance, transaction history (earned, spent, paid_out)
- Parent: all children's balances, "Mark as Paid" button per child
- Mark as Paid: creates Transaction(type=paid_out)
- No negative balance

### Task 9: Reward Marketplace

**Files:** `app/(app)/rewards/page.tsx`, `app/(app)/rewards/history/page.tsx`, `app/api/rewards/route.ts`, `app/api/rewards/buy/route.ts`, `components/RewardCard.tsx`

**Details:**
- **Parent view:** list of rewards, add new reward form (title, cost, emoji, description), edit/delete
- **Child view:** browse available rewards, see cost, "Buy" button
- Buy confirmation: child clicks Buy → status=pending → parent approves/rejects
- On parent approve: creates Transaction(type=reward_spent, amount=-cost), updates status=approved
- On reject: status=rejected, no transaction
- Redemption history: both roles can see past purchases

### Task 10: Gamification — Badges, Streaks, Achievements

**Files:** `app/(app)/achievements/page.tsx`, `lib/achievements.ts`, `components/BadgeCard.tsx`

**Badge types (MVP):**

| Badge | Trigger | Emoji |
|---|---|---|
| İlk Görev | First approved task | ⭐ |
| 3'lü Çizgi | 3-day streak (any task/day) | 🔥 |
| 10 Görev | 10 approved tasks | 🏆 |
| Erken Kuş | Task approved same day as submission (never late) | 🌅 |
| Haftanın Şampiyonu | Most tasks completed this week (auto-award Sunday) | 👑 |

**Logic:**
- `lib/achievements.ts` — functions to check and award badges
- Called after task approve (Task 7)
- Check streak: count consecutive days with at least one approved task
- Streak counter displayed on child dashboard
- Achievement page: grid of earned badges + locked (greyed out) + streak calendar

### Task 11: Real-time Updates and Polish

**Files:** `hooks/usePolling.ts`, `components/LoadingSpinner.tsx`, `components/EmptyState.tsx`, modify layout for Toaster

**Details:**
- Polling hook with useSWR + refreshInterval 15000
- Toast on: task created, submitted, approved, rejected, reward bought, badge earned
- Loading skeletons
- Error boundaries
- 404 page

### Task 12: PWA Setup and Deploy

**Files:** `public/manifest.json`, `public/sw.js`, `public/icons/`, `next.config.js`

**Details:**
- manifest.json (name: Kidcoin, standalone display)
- Service worker basics (cache strategy)
- Meta tags for apple-mobile-web-app
- Deploy to VPS or Vercel

---

## API Routes Summary

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | No | Register user, create/join family |
| POST | /api/auth/callback/credentials | No | Login |
| GET | /api/family | Parent | Get family details |
| POST | /api/family/invite | Parent | Generate/regenerate invite code |
| GET | /api/tasks | Both | List tasks (filtered) |
| POST | /api/tasks | Parent | Create task |
| GET | /api/tasks/[id] | Both | Get task detail |
| POST | /api/tasks/[id]/submit | Child | Submit proof |
| POST | /api/tasks/[id]/review | Parent | Approve/reject + achievement check |
| POST | /api/upload | Both | Upload photo |
| GET | /api/balance | Both | Get balance + history |
| POST | /api/balance/pay | Parent | Mark paid for child |
| GET | /api/rewards | Both | List rewards (role-filtered) |
| POST | /api/rewards | Parent | Create reward |
| PUT | /api/rewards/[id] | Parent | Update reward |
| DELETE | /api/rewards/[id] | Parent | Delete reward |
| POST | /api/rewards/buy | Child | Request reward purchase |
| PUT | /api/rewards/buy/[id] | Parent | Approve/reject redemption |
| GET | /api/achievements | Child | Get badges + streak info |

---

## Verification / Testing

1. Register parent → create family → note invite code
2. Register child with invite code → join
3. Parent creates **unpaid** task ("Odanı Topla", aile görevi) → child sees it
4. Parent creates **paid** task ("Bulaşık Makinesini Boşalt", 10 TL, daily)
5. Child submits photo for both → parent approves unpaid (no balance change) + paid (balance +10)
6. Verify balance reflects earned, badge "İlk Görev" awarded
7. Create second paid task, exceed deadline → submit → approve → verify reduced reward (5 TL)
8. Check streak counter on dashboard
9. Parent creates a reward ("1 saat tablet" = 30 TL)
10. Child buys reward → parent approves → balance decreases by 30
11. Check transaction history shows: earned, spent, paid_out
12. Parent marks paid → balance resets
13. Test PWA install on mobile
14. `npm run build` succeeds

---

## Future (Post-MVP)

- Push notifications (Web Push API)
- Auto-repeat for periodic tasks
- Family settings (penalty rate, limits, period toggles)
- Multiple children per task
- AI photo verification
- Monthly statement PDF
- React Native native app
- Bank integration
- Multi-currency
- Dark mode
- Email/password reset
- Avatar/customization shop (spend balance on cosmetics)
- Parent-to-parent sharing (ödünç/transfer between siblings)
