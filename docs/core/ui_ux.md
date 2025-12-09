# UI/UX Specification

**Project Name:** Chat App
**Version:** 1.1 (Revised: No Gradients)
**Status:** Approved

## 1. Introduction
This document defines the user experience and visual specifications for the Chat App. The core design philosophy is "Swiss Functional"—prioritizing legibility, speed, and solid, reliable interactions over decorative elements.

## 2. Overall UX Goals & Principles
* **Speed is Feature #1:** Interactions (opening sidebar, switching models) must happen instantly.
* **Honest Design:** No decorative gradients or glassmorphism. UI elements should look like what they are.
* **Content First:** The AI's response is the hero. The UI recedes to frame the text.

### Target Personas
* **The Power User:** Wants to type `/model gpt-4` and hit enter. Hates friction.
* **The Host:** Wants a dashboard that looks professional and "enterprise-grade" out of the box.

## 3. Visual Design Specifications

### Color Palette (Solid Only)
| Color Name | Hex Code | Usage |
| :--- | :--- | :--- |
| **Primary** | `#4F46E5` (Indigo-600) | Primary buttons, active tabs, accent text. |
| **Primary Hover** | `#4338CA` (Indigo-700) | Hover states for primary actions. |
| **Background** | `#FAFAFA` (Zinc-50) | Main app background (Light). |
| **Surface** | `#FFFFFF` (White) | Cards, Sidebar, Input fields. |
| **Border** | `#E4E4E7` (Zinc-200) | Dividers, Borders (critical for structure). |
| **Text Main** | `#18181B` (Zinc-900) | Primary reading text. |
| **Text Muted** | `#71717A` (Zinc-500) | Timestamps, secondary labels. |

### Typography
* **Font Family:** `Inter` or `Geist Sans`.
* **Weights:**
    * **Regular (400):** Chat body text.
    * **Medium (500):** UI Labels, Button text.
    * **SemiBold (600):** Headings, Active Model Name.

### Layout & Spacing
* **Grid System:** Flexible Flexbox/Grid layout.
* **Sidebar width:** Fixed `260px` (Collapsible to icon-only `64px`).
* **Max Chat Width:** `768px` (centered for readability).

## 4. Key UI Components

### A. The Model Selector (Command Palette Style)
* **Location:** Top-center of the chat view.
* **Appearance:** A discrete button with a chevron: `Isolate > 4o`.
* **Interaction:**
    * **Click:** Opens a native-feeling popover list.
    * **Type:** Filters the list instantly.
    * **Enter:** Selects model.
* **Visuals:** Solid background, 1px border. No shadows.

### B. Chat Bubbles
* **User:** Solid Indigo background (`bg-indigo-600`), White text. Border-radius `8px`.
* **AI:** Transparent background. Markdown text renders directly on the canvas for a cleaner look (like Claude/ChatGPT). Code blocks use a solid `Zinc-100` background.

### C. Sidebar (History)
* **Structure:** Flat list of past chats.
* **Active State:** Highlighted with a `Zinc-100` background and a vertical Indigo bar on the left edge.
* **Actions:** "New Chat" button is a clear, outlined button at the top.

## 5. Responsiveness
* **Mobile (<768px):** Sidebar is hidden behind a "Hamburger" menu. Chat takes 100% width.
* **Desktop:** Sidebar always visible (unless collapsed manually).

## 6. Accessibility
* **Contrast:** All text meets WCAG AA standards (4.5:1 ratio).
* **Keyboard:** Full keyboard navigation support (Tab to input, `/` to focus command palette).
* **Reduced Motion:** Respect user settings for turning off smooth scrolling.