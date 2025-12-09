# CLAUDE.md - Build Standards & Architecture

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 1. AI & Inference Strategy (CRITICAL)

This project uses **OpenRouter** as the AI gateway. The user's selected model is passed to the `/api/chat` endpoint. **Do not hallucinate model names.**

```typescript
// Model selection is user-driven via OpenRouter
// Example: "openai/gpt-4o", "anthropic/claude-3-opus"
const selectedModel = userModel.modelId; // From UserModel table
```

**Model Selection Rules:**
- **User Models:** Stored in `UserModel` table - user adds OpenRouter model IDs (e.g., `openai/gpt-4o`).
- **Validation:** API routes MUST verify the user owns the model before proxying to OpenRouter.
- **No Hardcoding:** Never hardcode model IDs in components; always fetch from user's model list.

## 2. Package Management

**System Standard: pnpm**
- **Strict Rule:** Do not mix npm/yarn/pnpm. Lockfile conflicts break CI/CD.
- **Command:** `pnpm install | add | run`

## 3. Commands

```bash
pnpm dev          # Start development server (localhost:3000)
pnpm build        # Production build
pnpm start        # Start production server
pnpm lint         # Run ESLint
```

## 4. Project Structure & Organization

Maintain separation of concerns. Do not mix business logic inside UI components.

```
chat_app/
├── src/
│   ├── app/                 # App Router pages and layouts
│   ├── components/          # React components
│   │   └── ui/              # shadcn/ui components
│   ├── lib/                 # Singletons (DB, AI clients, Utils)
│   │   └── utils.ts         # cn() helper for className merging
│   └── hooks/               # Custom React hooks
├── prisma/                  # Schema & Migrations
├── docs/                    # Architecture decisions & Specs
└── public/                  # Static assets
```

### Path Aliases

Use `@/*` to import from `src/*`:
```typescript
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
```

## 5. Tech Stack (Immutable)

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Framework | Next.js | 16.0+ | App Router, RSC, API Routes |
| Language | TypeScript | 5.x | Type safety (strict mode) |
| UI Library | React | 19.x | Server Components enabled |
| Components | shadcn/ui | Latest | New-york style, neutral base |
| Styling | Tailwind CSS | 4.x | CSS variables for theming |
| Database | Supabase | PostgreSQL | Managed database + RLS |
| ORM | Prisma | Latest (5.x+) | Schema management, type-safe queries |
| Auth | NextAuth.js | v5 | App Router compatible auth |
| AI SDK | Vercel AI SDK | 3.x+ | Streaming from OpenRouter |
| AI Gateway | OpenRouter | - | Multi-model access |
| Deployment | Vercel | - | Frontend + API hosting |

## 6. Data Access Layer

**Connection Rules:**
- Use Supabase connection pooling for serverless environments.
- Use direct connections ONLY for migrations/deployments.

**Prisma Standards:**
1. **Singleton Pattern:** Always import the Prisma client from `lib/db`. Never instantiate a new client inside a route.
2. **Migrations:**
   - Commit schema and migration files together.
   - **NEVER** edit a migration file after it is applied.
   - **BANNED:** `prisma db pull --force` without backup.
3. **Generate Types:** Run `npx prisma generate` after schema changes.

```typescript
// lib/db.ts - Singleton pattern
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

## 7. Database Schema (Prisma)

Core models (see `prisma/schema.prisma` for full schema):

- **User** - NextAuth user with accounts, sessions
- **UserModel** - User's OpenRouter model configurations
- **Conversation** - Chat sessions linked to users
- **Message** - Individual messages with role and content

**RLS Enforcement:** Since Prisma bypasses RLS, enforce authorization in API routes:
- Every API route MUST check `auth()` before Prisma queries
- All queries MUST include `where: { userId: session.user.id }`

## 8. Styling & UI Architecture

**Framework:** Tailwind CSS v4 / shadcn/ui (new-york style)

**Rules:**
1. **Variables:** Use CSS variables for all colors/spacing (theme-able). No hardcoded hex values.
2. **Merging:** Use `cn()` utility to merge Tailwind classes.
   ```typescript
   import { cn } from "@/lib/utils"
   className={cn("base-styles", condition && "active-styles")}
   ```
3. **Dark Mode:** Supported via CSS variables in `globals.css`.
4. **Adding Components:**
   ```bash
   pnpm dlx shadcn@latest add <component-name>
   ```

## 9. Type Safety & Code Quality

- **Strict Mode:** Enabled in tsconfig.json.
- **No `any`:** Use `unknown`, Generics, or specific interfaces.
- **Generated Types:** Prioritize Prisma-generated types (Single Source of Truth).
- **File Limits:**
  - Components: < 250 lines (break into sub-components).
  - Logic/API: < 200 lines (extract services).

## 10. API & Security Patterns

**Workflow:**
1. **Authenticate:** Check user session immediately via `auth()`.
2. **Validate:** Zod/Schema validation on all inputs.
3. **Authorize:** Verify user owns the resource (model, conversation).
4. **Execute:** Perform DB/AI operations.
5. **Error Handle:** Wrap in Try/Catch and return standardized error objects.

```typescript
// Pattern for API routes
import { auth } from "@/auth"

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Validate model ownership before OpenRouter call
  const userModel = await prisma.userModel.findFirst({
    where: { userId: session.user.id, modelId: requestedModel }
  })
  if (!userModel) {
    return Response.json({ error: "Model not found" }, { status: 404 })
  }

  // ... proceed with OpenRouter request
}
```

## 11. Streaming & AI Integration

Use Vercel AI SDK for streaming responses:

```typescript
import { streamText } from 'ai'
import { createOpenRouter } from '@openrouter/ai-sdk-provider'

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
})

// In API route
const result = await streamText({
  model: openrouter(userSelectedModel),
  messages,
  onFinish: async ({ text }) => {
    // Async persistence to database
    await prisma.message.create({ ... })
  }
})

return result.toDataStreamResponse()
```

## 12. Git & Version Control

**BANNED COMMANDS:**
- `git reset --hard` (unless explicitly authorized)
- `git clean -fd`
- `git push --force` on shared branches

**Workflow:**
- Feature Branch (`feat/name`) -> Pull Request -> Main
- Commit messages must be descriptive

## 13. Version Pinning

Keep core infrastructure stable.

```json
{
  "next": "16.0+",
  "react": "19.x",
  "typescript": "5.x",
  "tailwindcss": "4.x",
  "@prisma/client": "latest"
}
```

## 14. Quick Reference

| Do | Don't |
|---|---|
| Use `pnpm` | Use `npm` or `yarn` |
| Import singletons (`lib/`) | `new PrismaClient()` in routes |
| Use CSS Variables | Hardcode hex codes |
| `cn()` for class merging | String concatenation |
| Check `auth()` first | Run queries then check auth |
| Validate model ownership | Trust client model selection |
| Stream AI responses | Wait for full response |
| `git reset --soft` | `git reset --hard` |

## 15. Environment Variables

Ensure these are set in `.env.local` and Vercel:

```env
# Database (Supabase)
DATABASE_URL="postgresql://..."        # Pooled connection
DIRECT_URL="postgresql://..."          # Direct connection (migrations)

# Auth (NextAuth)
AUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"

# AI Gateway (OpenRouter)
OPENROUTER_API_KEY="..."

# Supabase (if using client SDK)
NEXT_PUBLIC_SUPABASE_URL="..."
NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
```

## 16. Testing Strategy (MVP)

- **Unit Testing:** Critical utilities only
- **Manual Testing:** UI flows
- **Future:** Add integration tests as app matures

## 17. Deployment

- **Platform:** Vercel (automatic from main branch)
- **Database:** Supabase PostgreSQL
- **Migrations:** Run via `npx prisma migrate deploy` in CI/CD
