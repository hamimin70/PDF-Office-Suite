# Total PDF Office

A full-featured PDF office mobile app with PDF tools, file converters, document scanner, and a mini editor — built with Expo (React Native).

## Run & Operate

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Expo app runs via workflow: `artifacts/mobile: expo`

Required env: `SESSION_SECRET`

## Stack

- **Monorepo**: pnpm workspaces
- **Runtime**: Node.js 24, TypeScript 5.9
- **Mobile**: Expo SDK 54, Expo Router (file-based), React Native 0.81
- **API**: Express 5 (api-server artifact)
- **Database**: PostgreSQL + Drizzle ORM (lib/db)
- **Validation**: Zod v4, drizzle-zod
- **Build**: esbuild (API server), Metro (mobile)

## Where things live

```
artifacts/mobile/          # Expo mobile app
  app/(tabs)/              # 5 tab screens: index, tools, convert, scanner, files
  app/tool/[id].tsx        # Individual tool/converter screen
  app/editor/index.tsx     # Document/notes/table editor
  components/              # ToolCard, FileCard, ProgressOverlay, SectionHeader
  context/FilesContext.tsx # App-wide file history (AsyncStorage)
  constants/colors.ts      # Design tokens (dark navy + red theme)
artifacts/api-server/      # Express API server
lib/api-spec/openapi.yaml  # API contract (source of truth)
lib/api-client-react/      # Generated React Query hooks
lib/api-zod/               # Generated Zod schemas
lib/db/                    # Drizzle ORM schema
```

## Architecture decisions

- **Frontend-only first build**: All file history stored in AsyncStorage via FilesContext — no backend database needed for the mobile app
- **Dark navy + red theme**: Adobe PDF brand-inspired color scheme with both light/dark mode support in `constants/colors.ts`
- **NativeTabs with liquid glass**: Uses `expo-router/unstable-native-tabs` on iOS 26+ with BlurView fallback for older OS
- **Simulated PDF operations**: UI-complete flows with animated progress overlays; actual PDF processing would require server-side implementation
- **expo-image-picker**: Used for file/image picking and camera scanning (Expo Go compatible)

## Product

- 5 tabs: Home (dashboard + recent files), PDF Tools (8 tools), Convert (8 converters), Scanner (OCR + camera), Files (history)
- PDF tools: Merge, Split, Compress, Protect, Unlock, Annotate, Create, Sign
- Converters: PDF↔Word, PDF↔Excel, Excel/PPT→PDF, Image↔PDF, PNG↔JPG
- Scanner: Camera or gallery pick, simulated OCR text extraction, save as PDF
- Mini editor: Document, Notes, and Table (spreadsheet) modes
- Full file history with search and type filtering

## User preferences

- _Populate as you build_

## Gotchas

- Camera tab (Scanner) only works on native (iOS/Android) — gallery picker works on web
- expo-crypto v55+ crashes in Expo Go; use `Date.now() + Math.random()` for IDs
- Never run `npx expo start` directly — use `restart_workflow` tool instead
- NativeTabs: do NOT use `useBottomTabBarHeight()` with NativeTabs — it throws an error

## Pointers

- Expo skill: `.local/skills/expo/SKILL.md`
- First build guide: `.local/skills/expo/references/first_build.md`
- Tabs reference: `.local/skills/mobile-ui/references/tabs.md`
