# Kidcoin MVP Spec

## Problem Statement

Aileler, çocuklarına ev işlerini ve sorumluluklarını kazandırmakta zorlanıyor. Fiziksel görev tabloları (çizelgeler) bir ay içinde terk ediliyor. Çocuklar soyut "aferin" yerine somut geri bildirim ve ödül istiyor. Ebeveynler de çocuklarına finansal okuryazarlık kazandırmak istiyor ama bunun için basit bir dijital araca ihtiyaç duyuyor. Mevcut uygulamalar (BusyKid, Greenlight) Türkçe değil, pahalı ve Türkiye'deki bankacılık altyapısıyla çalışmıyor.

## Solution

Kidcoin: bir PWA web uygulaması. Ebeveynler çocuklara görev atar (ücretli veya ücretsiz), çocuklar fotoğraf çekerek kanıt sunar, ebeveyn onaylar/reddeder. Geç kalan görevlere ceza uygulanır. Çocuklar sanal bakiye biriktirir, ay sonu ebeveynden tahsil eder veya ödül pazarında anında harcar. Badge'ler ve streak'ler motivasyonu artırır.

## User Stories

1. As a **Parent**, I want to register with email+password and create a family, so that I can start assigning tasks to my children
2. As a **Child**, I want to join my family with an invite code, so that I can see my tasks and earn balance
3. As a **Parent**, I want to create tasks (paid or unpaid) with a title, description, reward amount, period type, and assignee, so that I can define what my child needs to do
4. As a **Parent**, I want to set tasks as daily/weekly/monthly with auto-calculated deadlines, so that recurring responsibilities are easy to manage
5. As a **Child**, I want to see my assigned tasks in a list with status and deadline, so that I know what I need to do and when
6. As a **Child**, I want to submit a photo as proof of completing a task, so that my parent can verify I did it
7. As a **Parent**, I want to view submitted proof photos and approve or reject tasks, so that I can verify quality
8. As a **Parent**, I want late-submitted tasks to automatically reduce the reward by 50%, so that children learn timeliness
9. As a **Child**, I want to see my current balance and transaction history, so that I can track my earnings and spending
10. As a **Parent**, I want to view all children's balances and mark as paid, so that I can handle monthly payouts
11. As a **Parent**, I want to manage family members and generate invite codes, so that I can control who joins
12. As a **Child**, I want to earn badges for achievements (first task, streaks, milestones), so that I feel recognized beyond monetary rewards
13. As a **Child**, I want to see a streak counter on my dashboard, so that I'm motivated to be consistent
14. As a **Parent**, I want to define rewards in the Reward Marketplace (title, emoji, cost), so that my child can spend their balance on meaningful prizes
15. As a **Child**, I want to browse available rewards and buy them with my balance, so that I can use my earnings immediately
16. As a **Parent**, I want to approve or reject reward purchase requests, so that I maintain control over what my child gets
17. As a **Child**, I want to view my badge collection and locked achievements, so that I have goals to work toward
18. As a **Parent**, I want to see a weekly champion widget showing which child completed the most tasks, so that healthy competition is encouraged
19. As a **Child**, I want the app to work on my phone as an installed app (PWA), so that I don't need to open a browser every time
20. As a **Parent**, I want real-time updates via polling so that I see submissions and approvals without manual refreshing

## Implementation Decisions

- **Auth:** NextAuth.js v5 with Credentials provider (email+password, bcryptjs hashing). JWT sessions (no DB sessions). No email verification, no password reset for MVP
- **Database:** Prisma ORM + SQLite for MVP. Single server process only (no SQLite concurrency issues)
- **Schema:** 7 models — User, Family, Task, Transaction, Reward, Redemption, Achievement
- **API:** Next.js App Router API handlers, no separate backend
- **File upload:** Local disk `public/uploads/{cuid}.{ext}`, max 5MB, images only (accept image/*)
- **Real-time:** SWR polling at 15s intervals. No WebSocket for MVP
- **PWA:** manifest.json + service worker for "Add to Home Screen". Camera access via `<input type="file" accept="image/*" capture>`
- **Gamification:** 5 badge types checked on task approval. Streak = consecutive days with at least one approved task. Badge system in `lib/achievements.ts`
- **Reward Marketplace:** Parent defines rewards. Child buys → status=pending → Parent approves → balance deducted + transaction created
- **Task types:** `isPaid` boolean. Paid tasks earn balance on approval. Unpaid are family responsibilities
- **Late penalty:** Flat 50% reduction (`penaltyRate = 0.5`), applied server-side on approval when `submittedAt > deadline`
- **Language:** Turkish UI only for MVP
- **Deploy:** VPS via Docker or Vercel

## Testing Decisions

- **Automated API tests** using Vitest + supertest (lightweight, JS-native). Every API route gets a test
- Test DB: separate SQLite file (`prisma/test.db`), seeded per test run
- **Seam:** API route handler level. Each route is tested via HTTP call, asserts response shape + DB state
- **What to test:** success paths, validation errors, auth guards (unauthenticated, wrong role)
- **No UI tests** for MVP (covered by API tests + manual verify)
- PWA installability verified via Chrome Lighthouse

## Out of Scope

- Push notifications (Web Push API) — post-MVP
- Auto-repeat for periodic tasks — post-MVP
- Family settings page (penalty rate, limits) — post-MVP
- Multiple children per task — post-MVP
- AI photo verification — post-MVP
- Monthly statement PDF — post-MVP
- Native mobile app (React Native) — post-MVP
- Bank integration — post-MVP
- Email/password reset — post-MVP
- Dark mode — post-MVP
- Avatar/customization — post-MVP
- Automated tests — post-MVP

## Further Notes

- Project root: `/home/doggy/projects/kidcoin/`
- GitHub: `github.com/dogan-turkuler/kidcoin`
- Matt Pocock skills installed at `.agents/skills/`
- CLI tools used: `npx create-next-app`, `npx prisma`, `gh`
