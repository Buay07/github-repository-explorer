# GitHub Repository Explorer

ค้นหา repository บน GitHub แบบง่ายๆ ผ่าน REST API

## How to run

1. ติดตั้ง dependencies

   ```bash
   bun install
   ```

   (ใช้ `npm install` หรือ `pnpm install` ก็ได้)

2. (optional) ใส่ GitHub token เพื่อปลด rate limit (search: 10 → 30 req/min, อื่นๆ: 60 → 5,000 req/hr)

   ```bash
   cp .env.example .env
   ```

   แล้วแก้ `VITE_GITHUB_TOKEN=ghp_xxx` (สร้าง token ได้ที่ https://github.com/settings/tokens — ไม่ต้องให้ scope อะไรเลย)

3. รัน dev server

   ```bash
   bun dev
   ```

   เปิด http://localhost:5173

## Tech stack

- React 19 + Vite + TypeScript
- React Router สำหรับหน้า detail
- React Query สำหรับยิง API + cache
- axios
- Tailwind CSS

### Component structure

แบ่งตาม concern:

- `pages/` — route-level (`SearchPage`, `RepoDetailPage`)
- `components/` — UI ย่อย (`SearchBar`, `SortControls`, `RepoList`, `RepoCard`, `StateMessage`)
- `api/` — axios client + endpoint functions
- `types/` — TypeScript interfaces ของ GitHub API
- `lib/` — helper เล็กๆ (queryClient, formatRelative)

### State management

- ใช้ **React Query** จัดการ async state (loading, error, cache)
- เก็บ search query (`q`, `sort`, `order`) ใน URL ผ่าน `useSearchParams` เพื่อให้ refresh แล้วยังอยู่หน้าเดิม + แชร์ลิงก์ได้

### Styling

ใช้ **Tailwind CSS** อย่างเดียว ไม่ใช้ component library

### Error states

มี `StateMessage` component กลางที่รับ kind (`idle`, `loading`, `empty`, `rate-limit`, `invalid-query`, `not-found`, `server`, `network`) แล้วแสดงข้อความที่เหมาะกับแต่ละกรณี

## What I'd improve with more time

- ทำ pagination หรือ infinite scroll (ตอนนี้แสดงแค่ 30 รายการแรก)
