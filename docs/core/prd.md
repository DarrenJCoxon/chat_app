# 📋 Product Manager

Here is the complete **Product Requirements Document (PRD)** for the **Chat App**. This document consolidates all the decisions we have made and serves as the source of truth for the Architecture and Development phases.

You can copy this content and save it as `docs/prd.md` in your project.

***

# Product Requirements Document (PRD)

**Project Name:** Chat App
**Version:** 1.0
**Status:** Approved

## 1. Goals and Background Context

**Background Context**
Chat App is a response to the fragmentation of the AI landscape. While powerful open-source and proprietary models exist (via OpenRouter), accessing them often requires technical hurdles or disjointed subscriptions. This project aims to centralize access for a small group of users (friends/team), providing a clean, "ChatGPT-like" interface where the infrastructure and billing are handled by the admin, but the experience is personalized for the user.

**Goals**
* **Zero-Friction Access:** Enable users to chat with any OpenRouter model by simply inputting its ID, with no API key management required on their end.
* **Data Privacy:** Ensure strict isolation of chat history and model lists between users via Supabase RLS.
* **Modern UX:** Deliver a responsive, app-like experience using Next.js 15 capabilities (streaming, server actions).
* **Low Maintenance:** Use managed services (Supabase, OpenRouter) to minimize DevOps overhead.

**Change Log**
| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| Today | 1.0 | Initial Release | PM Agent |

## 2. Requirements

### Functional Requirements (FR)
* **FR1 - Authentication:** Users must be able to sign up and log in using email/password (via NextAuth).
* **FR2 - Chat Interface:** Users can send text messages and receive streaming responses from the AI.
* **FR3 - Model Management:** Users can add a model to their personal list by typing the OpenRouter model ID (e.g., `openai/gpt-4o`).
* **FR4 - Model Selection:** Users can switch the active model for a chat session from their personal list.
* **FR5 - Chat History:** Users can view a list of past conversations in a sidebar and switch between them.
* **FR6 - CRUD Operations:** Users can create a new chat and delete existing chats.
* **FR7 - Markdown Rendering:** The chat interface must render code blocks and standard markdown formatting in AI responses.

### Non-Functional Requirements (NFR)
* **NFR1 - Data Isolation:** Database Row Level Security (RLS) policies must prevent any user from accessing another user's chats or model configurations.
* **NFR2 - Performance:** AI responses must utilize streaming to ensure Time To First Byte (TTFB) is perceived as instantaneous (<1s).
* **NFR3 - Responsiveness:** The UI must be fully functional on mobile devices and desktop browsers.
* **NFR4 - Usage:** The system will use a single, centralized OpenRouter API key stored in server-side environment variables.

## 3. User Interface Design Goals
* **Interaction Paradigm:** "Chat-First" — The main view is always the active conversation.
* **Core Layout:** A collapsible sidebar for history/settings on the left, main chat area in the center.
* **Visual Style:** Clean, minimalist, distraction-free (using Shadcn/UI defaults). Supports Light/Dark mode.
* **Accessibility:** WCAG AA compliance (standard with Shadcn components).

## 4. Technical Assumptions
* **Repository:** Standard Next.js project structure (Single Repo).
* **Service Architecture:** Monolithic Next.js application (Frontend + API Routes in one).
* **Testing:** Unit testing for critical utilities; Manual testing for UI flows (MVP).
* **Deployment:** Vercel (Frontend/API) + Supabase (Backend/DB).
* **Existing Context:** The application vanilla scaffolding is already built and deployed; work will focus on integration and features.

## 5. Epic List

* **Epic 1: Integration & Authentication:** Connect the existing deployment to Supabase and implement NextAuth.
* **Epic 2: The Chat Engine:** Build the core real-time chat interface and the backend API route that proxies requests to OpenRouter.
* **Epic 3: Dynamic Model Management:** Implement the "Add Model" feature, allowing users to manage their own list of model IDs.
* **Epic 4: History & Persistence:** Implement the sidebar conversation list, saving/loading chat history, and "New Chat" functionality.

## 6. Epic Details & Stories

### Epic 1: Integration & Authentication
*Goal: Connect the existing deployment to the backend infrastructure.*

* **Story 1.1: Supabase Integration & Environment Config**
    * **As a** Developer, **I want** to configure the existing project with Supabase credentials, **so that** the app can connect to the database.
    * **AC:** Install `@supabase/ssr` and `supabase-js`; Configure `NEXT_PUBLIC_SUPABASE_URL` and `ANON_KEY` in local `.env` and Vercel; Verify connection with a helper script.
* **Story 1.2: User Authentication (NextAuth)**
    * **As a** User, **I want** to sign up and log in via Email/Password, **so that** I can access my private chat area.
    * **AC:** Install NextAuth (v5 beta or v4 depending on Next.js 15 compat); Configure Supabase Adapter; Create Login/Signup pages; Protect dashboard routes.

### Epic 2: The Chat Engine
*Goal: A functional chat interface where I can talk to a default AI model.*

* **Story 2.1: OpenRouter API Proxy (Backend)**
    * **As a** Developer, **I want** a secure API route that accepts a message and streams back the OpenRouter response, **so that** we don't expose API keys on the client.
    * **AC:** API route `/api/chat` exists; Uses server-side `OPENROUTER_API_KEY`; Supports streaming response using `ai` SDK or native streams.
* **Story 2.2: Basic Chat Interface (Frontend)**
    * **As a** User, **I want** a text input and a message feed, **so that** I can send messages and see the AI's response in real-time.
    * **AC:** UI has input field and message list; Auto-scrolls on new token; Handles loading states.

### Epic 3: Dynamic Model Management
*Goal: The ability to switch models, moving beyond a hardcoded default.*

* **Story 3.1: Model Schema & RLS**
    * **As a** System, **I want** to store user-specific model configurations in the database, **so that** users see only their own models.
    * **AC:** `user_models` table created; RLS policies enforce privacy; Database types generated.
* **Story 3.2: Model Manager UI**
    * **As a** User, **I want** a settings modal to add/remove model IDs (e.g., `openai/gpt-4o`), **so that** I can customize my available models.
    * **AC:** Settings modal with "Add Model" form; List of added models; Delete button; Validates input is not empty.
* **Story 3.3: Model Selection Integration**
    * **As a** User, **I want** to select a model from my list before chatting, **so that** the chat uses my preferred intelligence.
    * **AC:** Dropdown selector in Chat UI; Selected model ID is passed to the API route from Story 2.1.

### Epic 4: History & Persistence
*Goal: Turning a "session" into a full "application" with memory.*

* **Story 4.1: Chat Persistence**
    * **As a** User, **I want** my messages saved to the database automatically, **so that** I don't lose them on refresh.
    * **AC:** Messages saved to Supabase `messages` table; Chats linked to `conversations` table.
* **Story 4.2: Sidebar & Navigation**
    * **As a** User, **I want** a sidebar showing past conversations, **so that** I can switch between topics or start a new one.
    * **AC:** Collapsible sidebar; List of chats (sorted by date); "New Chat" button clears context.
* **Story 4.3: Markdown & Polish**
    * **As a** User, **I want** AI code blocks to be formatted nicely, **so that** code is readable.
    * **AC:** Markdown renderer implemented; Code syntax highlighting; UI adheres to Shadcn theme.

***

### ➡️ Next Step: UI/UX Specification

The requirements are now concrete. The next logical step is to bring in **Sally (UX Expert)** to define the specific user flows and screen layouts. This will help our Architect understand exactly what data needs to be fetched and when.

**Shall we activate the UX Expert to create the UI/UX Specification?**