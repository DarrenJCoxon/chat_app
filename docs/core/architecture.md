# 🏗️ Architect

Understood. We will proceed with **Prisma**. It offers an excellent developer experience, robust type safety, and seamless integration with Next.js. While you mentioned "2.0," we will use the **latest stable version** (currently v5+) to ensure compatibility with Next.js 15 and Supabase, as legacy versions would not support the modern features we need.

[Image of Prisma Architecture Diagram]

Here is the **Finalized Full-Stack Architecture Document**. Please copy this and save it as `docs/architecture.md`.

-----

# Architecture Document: Chat App

**Project Name:** Chat App
**Version:** 1.0
**Status:** Approved
**Stack:** Next.js 15, Supabase, NextAuth, Prisma, OpenRouter

## 1\. High-Level Architecture

We will utilize a **Monolithic** architecture within the Next.js App Router framework. This simplifies development and deployment (Vercel) while leveraging server-side capabilities for security.

  * **Frontend:** Server Components (RSC) for initial data fetching (history, settings) + Client Components for interactive chat and streaming.
  * **Backend:** Next.js Route Handlers (`/api/chat`) acting as a secure proxy to OpenRouter.
  * **Database:** Supabase (PostgreSQL) managed via Prisma ORM.
  * **Auth:** NextAuth.js (v5 Beta) for session management, integrating with Supabase via the Prisma Adapter.

## 2\. Tech Stack & Versions

| Category | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js | 15.0+ | Core Application Framework (App Router) |
| **Language** | TypeScript | 5.x | Type safety |
| **UI Library** | Shadcn/UI | Latest | Pre-built accessible components |
| **Styling** | Tailwind CSS | 3.4+ | Utility-first styling |
| **Database** | Supabase | - | PostgreSQL + Auth + Realtime |
| **Auth** | NextAuth.js | v5 (Beta) | App Router compatible authentication |
| **ORM** | Prisma | Latest | Schema management and Type-safe DB access |
| **AI SDK** | Vercel AI SDK | 3.x+ | Standardizes streaming from OpenRouter |

## 3\. Database Schema (Prisma)

We will use the following Prisma schema to manage our Supabase instance.

```prisma
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?
  accounts      Account[]
  sessions      Session[]
  conversations Conversation[]
  models        UserModel[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

// Custom models added by the user
model UserModel {
  id        String   @id @default(cuid())
  userId    String
  modelId   String   // OpenRouter string (e.g. "anthropic/claude-3-opus")
  isActive  Boolean  @default(true)
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
}

// Chat History
model Conversation {
  id        String    @id @default(cuid())
  title     String
  userId    String
  messages  Message[]
  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt

  @@index([userId])
}

model Message {
  id             String       @id @default(cuid())
  conversationId String
  role           String       // 'user' or 'assistant'
  content        String       @db.Text
  modelUsed      String?
  conversation   Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  createdAt      DateTime     @default(now())

  @@index([conversationId])
}

// NextAuth standard models (Account, Session, VerificationToken) omitted for brevity but required
```

## 4\. Data Flow & Streaming Strategy

To meet the "Instant Response" NFR, we will use the **Vercel AI SDK (`ai` package)**.

1.  **User Input:** User types message and selects model (e.g., `gpt-4o`).
2.  **Client Request:** `useChat` hook sends POST to `/api/chat` with `{ messages, model }`.
3.  **Server Verification:**
      * Check session (NextAuth).
      * **Validate Model:** Prisma query to `userModel` table to ensure the user actually "owns" or has added that model configuration.
4.  **OpenRouter Proxy:** Server injects `OPENROUTER_API_KEY` and forwards request to OpenRouter API.
5.  **Streaming Response:** The `AIStream` is piped directly back to the client.
6.  **Async Persistence:** We will use the `onFinish` callback in the `streamText` function to save the completed message to Supabase via Prisma.

## 5\. Security & RLS

  * **Database Level:** We will enable RLS on Supabase.
  * **Application Level:** Since we are using Prisma (which bypasses RLS by default when using the service role key), we must enforce authorization in our API routes.
      * *Rule:* Every API route must check `auth()` before executing a Prisma query.
      * *Rule:* All Prisma queries must include a `where: { userId: session.user.id }` clause.

-----

### ➡️ Next Step: Validation & Sharding

The architecture is set. We have our **PRD**, **UI Spec**, and **Architecture** documents ready.

The next step in the workflow is for the **Product Owner (PO)** to validate everything and "shard" these documents into bite-sized tasks for our developers.

**Shall we activate the Product Owner to validate and shard the plan?**
(Type `*agent po` or say "Ready for PO")