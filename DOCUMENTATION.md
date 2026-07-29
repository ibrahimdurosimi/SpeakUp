# SpeakUp: Anonymous Multilingual Incident Reporting Platform
## Project Documentation & Current State

### 1. Executive Summary
SpeakUp is a full-stack, responsive web application designed to facilitate secure, anonymous, and multilingual workplace incident reporting. It bridges the communication gap between on-the-ground employees (field workers, truck drivers, factory staff) and global compliance/investigation teams.

The platform uses a chat-based reporting interface that supports multimodal inputs (text, voice, image), and an investigator dashboard equipped with AI-assisted summarization and translation capabilities.

---

### 2. Architecture & Technology Stack
*   **Frontend Framework:** React 18 with TypeScript.
*   **Build Tool:** Vite.
*   **Styling:** Tailwind CSS (utility-first, responsive, mobile-first design) + `lucide-react` for iconography.
*   **Animations:** `motion/react` (Framer Motion) for fluid transitions and micro-interactions.
*   **Backend Server:** Node.js with Express (currently set up with Vite middleware for local development and static serving for production via `esbuild`).
*   **State Management:** React local state (`useState`, `useEffect`) and prop drilling for current mock implementation.
*   **Routing:** Custom state-based component rendering within `App.tsx` (Screens: `landing`, `chat`, `confirmation`, and admin override).

---

### 3. Feature Breakdown & Component Documentation

#### A. Reporter Flow (Public Facing)
1.  **Landing Page (`/src/components/LandingPage.tsx`)**
    *   **Visual Identity:** Modern, wide-screen layout with a darkened photographic hero background.
    *   **Language Selector:** Global dropdown allowing users to select their preferred language immediately upon landing (currently mocking English, French, Portuguese).
    *   **Value Proposition / "How it works":** 4-step explanatory grid (Medium Selection, Translation, Anonymity, Secure Follow-up) utilizing intuitive icons.
    *   **FAQ Section:** Collapsible accordion addressing critical concerns regarding IP tracking, data security, and language barriers.

2.  **Reporting Interface (`/src/components/ChatScreen.tsx`)**
    *   **Conversational UI:** Simulates a chat interface to make the reporting process feel familiar and less intimidating than a traditional long-form web form.
    *   **Multimodal Input:** 
        *   Text messaging.
        *   Voice note recording (ideal for low-literacy or on-the-go users like truck drivers).
        *   Image/Video uploads (for empirical evidence).
    *   **Progressive Disclosure:** Guides the user conversationally to gather the "What, When, Where, Who".

3.  **Confirmation Screen (`/src/components/ConfirmationScreen.tsx`)**
    *   **Case Code Generation:** Provides a randomly generated, secure Case ID (e.g., `SPK-4821`).
    *   **Reassurance:** Explains how to use the code to log back in for updates without compromising anonymity.

#### B. Investigator Flow (Internal Dashboard)
1.  **Admin Dashboard (`/src/components/AdminDashboard.tsx`)**
    *   **Case Queue:** A data table listing all submitted cases.
    *   **Data Columns:** Case ID, Country, Category (Fraud, Harassment, Safety, etc.), Severity (Urgent, High, Medium, Low), Status, and Date.
    *   **Filtering & Sorting:** Role-based view switching (e.g., "All Countries (HQ)" vs. "Nigeria") and column sorting.
    *   **Status Badges:** Color-coded visual indicators for quick triaging.

2.  **Case Detail View (`/src/components/CaseDetailView.tsx`)**
    *   **Two-Column Layout:** Designed for dense data consumption and cross-referencing.
    *   **Left Column (AI & Summaries):** 
        *   Case metadata (ID, timestamps, severity dropdowns).
        *   AI-Generated Summary broken into critical components: What, When, Where, Who.
        *   Reporter's confirmed summary (quote block).
    *   **Right Column (Raw Evidence & Timeline):**
        *   Chronological scrolling timeline of all artifacts.
        *   Displays original transcripts alongside translated transcripts for voice notes.
        *   Displays AI-generated captions for uploaded images.
    *   **Bottom Action Bar (Internal & External Communication):**
        *   **Internal Notes:** Private, timestamped running log for investigators (not visible to reporters).
        *   **Message Reporter:** Secure 2-way chat interface allowing investigators to ask follow-up questions to the anonymous reporter.

#### C. Backend & Data Layer
1.  **Server (`/server.ts`)**
    *   Production-ready Express shell.
    *   `dist/server.cjs` bundling via ESBuild for deployment in containerized environments (like Google Cloud Run).
2.  **Data Mocking (`/src/data.ts`)**
    *   Currently utilizes robust static objects (`mockCases`, `mockCaseDetails`, `languages`) to simulate backend database responses and demonstrate UI capabilities perfectly.

---

### 4. Required Next Steps (To transition to Production)

#### Database & Storage
*   **Replace Mock Data:** Implement a real persistent database (Firestore or Cloud SQL/PostgreSQL).
*   **Blob Storage:** Implement secure Google Cloud Storage buckets for handling image and voice note uploads.

#### Authentication & Authorization
*   **Investigator Auth:** Implement Firebase Auth or Google Workspace OAuth for investigators accessing `/admin`.
*   **Reporter Sessions:** Implement a secure cookie/token mechanism tied to the generated Case Code to allow reporters to resume sessions anonymously.

#### AI Integrations
*   **Gemini API Integration:**
    *   Connect the Gemini API to dynamically generate the "What, When, Where, Who" summary from the raw chat log.
    *   Use Gemini Vision API to automatically generate descriptions/captions for uploaded evidence images.
*   **Translation API:** Connect Google Cloud Translation or Gemini to handle real-time messaging translation between the reporter's native language and the investigator's language.
