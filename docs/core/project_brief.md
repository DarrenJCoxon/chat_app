# Project Brief: Chat App

## 1. Executive Summary
Chat App is a user-friendly, multi-tenant AI chat platform built on Next.js 15 and Supabase. It abstracts the technical complexity of AI integration by leveraging OpenRouter as a unified backend. The platform allows authenticated users to create their own isolated chatbot instances and easily access any OpenRouter-supported model via a simple text interface. The application is centrally managed, with the administrator providing the API access, ensuring a seamless "batteries-included" experience for end-users.

## 2. Problem Statement
Casual users and small teams often want access to specific, cutting-edge AI models (like new open-source releases) without the technical friction of managing API keys, endpoints, or local deployments. Existing solutions are either single-user "wrappers" requiring personal API keys or rigid SaaS platforms that lock users into specific models. There is a need for a shared, self-hosted interface where an admin handles the infrastructure/billing, while users enjoy a private, customizable chat experience.

## 3. Proposed Solution
* **Unified OpenRouter Gateway:** The backend exclusively uses OpenRouter with a centralized (Admin-provided) API key.
* **Simple "Add Model" UI:** A straightforward interface where users input a model ID (e.g., `openai/gpt-4o`) to add it to their personal list.
* **Multi-Tenant Isolation:** Supabase Auth + Row Level Security (RLS) ensures 100% data separation. User A cannot see User B's chats or custom model configurations.
* **Modern Stack:** Next.js 15 (App Router), Shadcn/UI, Tailwind CSS, and Supabase.

## 4. Target Users
* **Primary (Casual/End User):** Wants a clean, ChatGPT-like interface but with the ability to "summon" any model they hear about in the news simply by typing its name.
* **Secondary (Admin/Host):** Wants to host a private chat service for friends/colleagues without forcing them to manage their own billing/keys.

## 5. Goals & Success Metrics
* **Simplicity:** A user can add a new model and send a message within 30 seconds of login.
* **Isolation:** Strict data privacy between users verified via RLS policies.
* **Flexibility:** System successfully handles inference from at least 3 distinct provider types (e.g., OpenAI, Anthropic, and an Open-Source model) via the single OpenRouter integration.

## 6. MVP Scope
* **Must Have:**
    * User Authentication (NextAuth + Supabase).
    * Chat Interface (Streaming responses).
    * Sidebar for Chat History (CRUD).
    * Settings/Modal to "Add Model" by string ID.
    * Centralized Environment Variable for OpenRouter Key.
* **Out of Scope (MVP):**
    * User-provided API keys.
    * Per-user usage/billing tracking (Admin accepts cost risk for MVP).
    * Image generation / Multimodal uploads (Text-only for MVP).

## 7. Technical Constraints
* **Framework:** Next.js 15+ (App Router).
* **Styling:** Tailwind CSS + Shadcn/UI.
* **Backend:** Supabase (PostgreSQL).
* **Auth:** NextAuth.js.
* **Package Manager:** pnpm.