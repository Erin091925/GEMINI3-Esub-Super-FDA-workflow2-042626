# Technical Specification: Agentic Medical Device Reviewer (V2)
**Product Version:** 2.5.0 Stable  
**Project Identifier:** Remix: Agentic Medical Device Reviewer-V2-041626  
**Last Updated:** April 26, 2026  
**Status:** Design Implementation Document  

---

## 1. Executive Summary

The **Agentic Medical Device Reviewer-V2** is a high-intelligence regulatory compliance platform designed to streamline the complex process of 510(k) (FDA) and TFDA (Taiwan) submissions. Leveraging an "Agentic" workflow, the system moves beyond simple chatbot interfaces into autonomous pipeline orchestration. It ingests large medical device dossiers, performs high-fidelity OCR, analyzes design controls against specific regulatory citations (e.g., 21 CFR 870.2300), and synthesizes a comprehensive review memo.

The platform is built on the **Sleek UI Design System**, prioritizing cognitive clarity, precision feedback, and "WOW" user experience moments. It bridges the gap between raw unstructured data (PDFs) and structured regulatory intelligence.

---

## 2. Theoretical Framework: Agentic Regulatory Intelligence

### 2.1 The Problem Space
Regulatory affairs professionals often spend 60-70% of their time on "document hunting" and manual cross-referencing. The 510(k) process requires demonstrating "Substantial Equivalence" (SE) to a predicate device, a task that involves matching thousands of data points across labeling, bench testing, and clinical evidence.

### 2.2 The Agentic Solution
Unlike traditional RAG (Retrieval-Augmented Generation) systems that simply retrieve text, this application implements an **Agentic Orchestrator**. The orchestrator:
1. **Plans**: Breaks the review into logical modules (Ingestion → Analysis → Synthesis → Optimization).
2. **Executes**: Uses specialized models (Gemini 2.5 Flash) for specific sub-tasks.
3. **Observes**: Tracks state transitions and logs low-level execution data.
4. **Iterates**: Allows users to step back into the pipeline to adjust OCR parameters or prompts.

---

## 3. Architecture Overview

### 3.1 Frontend Architecture
The application is a Single Page Application (SPA) built using **React 19** and **Vite**. The architecture follows a modular component pattern:
- **Core Orchestrator**: `App.tsx` manages the global state machine (Workflow status, active tab, execution state).
- **Service Layer**: Integtration with `pdf-lib` for client-side PDF manipulation and `google/genai` for LLM interaction.
- **Visual Layer**: A unified CSS system defined in `index.css` using **Tailwind CSS 4.0**, providing a custom "Sleek" class library.

### 3.2 Technical Stack
| Category | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | React 19 (Functional) | Component-based UI with Hooks |
| **Build Tool** | Vite | Ultra-fast HMR and bundling |
| **Styling** | Tailwind CSS 4.0 | Utility-first styling with modern `@theme` support |
| **Animation** | Motion (`motion/react`) | Layout transitions and "Agentic" choreography |
| **Icons** | Lucide-React | High-fidelity, semantic iconography |
| **PDF Processing** | PDF-Lib | Client-side page extraction and trimming |
| **Intelligence** | @google/genai | Integration with Gemini API |

---

## 4. Feature Specification

### 4.1 Document Ingestion & High-Fidelity OCR
The ingestion engine provides a specialized UI for handling multi-hundred-page regulatory dossiers.
- **Page-Level Selector**: Instead of processing entire documents (which can be cost-prohibitive or hit token limits), the user selects specific pages (e.g., Clinical trial results on pages 12-45).
- **Client-Side Trimming**: Uses `pdf-lib` to create a new "Trimmed PDF" in the browser, ensuring data privacy and reducing server load.
- **OCR State Machine**: Progress is tracked from `pending` to `complete`, with content stored for downstream LLM analysis.

### 4.2 Pipeline Intelligence (510(k) Engine)
The core workspace (Intelligence Tab) is split into a **Source Pane** and an **Intelligence Pane**.
- **Source Pane**: A markdown-enabled text area where extracted text is "grounded." It supports "Magic" actions like local translation and summarization.
- **Intelligence Pane**: A vertical step-tree that displays the pipeline progress. Each step (Ingestion, Analysis, Synthesis, Optimization) is an interactive object that can be expanded to view raw LLM outputs.

### 4.3 Skill Creator Agent
A meta-feature allowing regulatory leads to "program" the agent without code.
- **System Prompting**: Direct access to the orchestrator's behavioral instructions.
- **Feature Toggling**: Users can enable/disable specialized logic gates like the "SE Argument Generator" or "Timeline Predictor."
- **Exportable Skill.md**: Generates a standardized YAML/Markdown definition of the agent's capabilities for portability.

### 4.4 Audit Logging & Observability
Regulatory environments require transparency. The app implements a dual-log strategy:
1. **System Log**: Low-level technical events (Vite init, file load).
2. **Agent/LLM Log**: Human-readable explanations of what the AI is "thinking" or "doing" (e.g., "MAGIC: Analyzing 21 CFR 870...").

---

## 5. UI/UX Design System: "The Sleek Philosophy"

### 5.1 Design Language
The design avoids the "corporate blue" cliches, instead opting for a **Laboratory Aesthetic**: clean whites, subtle gray boundaries (`gray-50/50`), and high-contrast typography.

- **Typography**: 
  - Sans: **Inter** (for UI controls, readable at small sizes).
  - Mono: **JetBrains Mono** (for extracted medical data and logs, conveying technical precision).
- **Color Palette**:
  - Primary: `blue-600` (Symbolizing trust and FDA authority).
  - Background: `white` with `gray-50` sidebars to reduce eye strain during 8-hour review sessions.
  - Success: `emerald-500`.
  - Warning/Execution: `orange-500`.

### 5.2 Component Breakdown
- **Sleek Sidebar**: A fixed-width navigation and action center. It uses high-density spacing to pack document upload, config, and region selector into a narrow column.
- **Glassmorphic Header**: Uses `backdrop-blur-md` and `sticky` positioning to provide context (Version number, ground status) always at the top.
- **Interaction Feedback (The WOW Factor)**:
  - **Success Pop-ups**: When a review phase completes, a centered `wow-success-card` appears with scale-pop animations and confetti particles.
  - **Magic Buttons**: Buttons prefixed with "🪄" use subtle hover effects to indicate AI-driven power features.

---

## 6. Functional State Management

The application state is managed via React Hooks (`useState`, `useRef`, `useEffect`).

### 6.1 Data Types
```typescript
interface StepResult {
  id: string;      // Unique identifier (e.g., 'analysis')
  name: string;    // Human readable step name
  content: string; // The LLM synthesized output
  status: 'pending' | 'complete' | 'error';
  timestamp?: string;
}

interface LLMConfig {
  model: string;            // The preferred Gemini model (Flash vs Pro)
  prompt: string;           // The system instructions
  temperature: number;      // Creativity vs Precision control
  workflowModel: string;    // The orchestrator's dedicated model
}
```

### 6.2 The Execution Loop
When a "Magic" action or "OCR" begins:
1. `isExecuting` state is set to `true`.
2. A `setTimeout` simulates the latency of the Agentic chain.
3. `addLog` is called multiple times to provide "Agentic thought" updates to the user.
4. Upon completion, `triggerWow()` initiates the success animation, and `StepResult` is updated in the state.

---

## 7. Security & Compliance Strategy

- **Local-First Processing**: By using `pdf-lib` for trimming, PII (Personally Identifiable Information) can be removed locally before being sent to the AI Inference engine.
- **Environment Isolation**: API keys are injected via `process.env.GEMINI_API_KEY` through the Vite config, never exposed in the front-end source code repository.
- **Auditability**: Every change to the model interpretation or prompt is logged in the "Audit Log" tab, providing a paper trail for regulatory quality management systems (QMS).

---

## 8. Implementation Roadmap

### Phase 1: Ingestion Hardening (Completed)
- [x] Multi-page PDF selector.
- [x] Browser-side PDF trimming.
- [x] Basic extraction log system.

### Phase 2: Agentic Orchestration (Current)
- [x] Step-by-step pipeline UI.
- [x] Model configuration modals.
- [x] "Magic" action integration.

### Phase 3: Real-World Integration (Backlog)
- [ ] Direct Firebase storage for large review history.
- [ ] Real Gemini API connection for live OCR.
- [ ] Export to Word/PDF for actual FDA filing.

---

## 9. 20 Comprehensive Follow-up Questions

### Technical Implementation
1. How does the `pdf-lib` integration handle encrypted or password-protected medical dossiers?
2. Could the `StepResult` state be moved to an `IndexedDB` implementation to prevent data loss on page refresh for multi-hour reviews?
3. In a production environment, how would the `google/genai` SDK handle rate-limiting for high-density document batches?
4. What is the maximum PDF size that `pdf-lib` can process comfortably within the browser's memory limits before crashing the tab?
5. How can we implement "streaming" text results for the "Regulatory Analysis" step so users see the agent's work in real-time?
6. The "Sleek" system uses `@tailwindcss/vite`. How would we customize the theme variables dynamically based on a "Dark Mode" preference?
7. Is the `motion` (Motion for React) choreography optimized for accessibility (e.g., `prefers-reduced-motion` settings)?
8. How would we implement a "Diff" view in the Source Pane to show changes made by the "Translate" or "Summarize" magic buttons?

### Product & Regulatory
9. How do we ensure "Grounding" to FDA guidance? Is there a vision for a Vector Database (RAG) holding all 21 CFR regulations?
10. Can the "Skill Creator" be expanded to support TFDA-specific regulatory "flavors" automatically based on the user's region?
11. What is the mechanism for "Human-in-the-loop" verification if the AI identifies an 'error' status in the pipeline?
12. Could we integrate a "Substantial Equivalence" database search directly into the "Regulatory Analysis" step?
13. How does the "Risk Level" stat card (Moderate/High/Low) derive its value from the textual analysis of the PDF?
14. Is there a plan for "Multi-Agent Collaboration," where one agent acts as a "Reviewer" and another as a "Devil's Advocate" to find gaps?
15. How do we handle tabular data extraction (e.g., clinical trial tables) which traditional OCR often fails to structure correctly?

### Security & Scaling
16. How are the regional TFDA/FDA logic gates enforced? Are they separate system prompts or distinct model instances?
17. Since the GEMINI_API_KEY is in the environment, what server-side proxying is needed to ensure the key isn't exposed in browser network traces?
18. Can the system export the final Review Memo directly into the FDA's eSTAR electronic submission format?
19. How would the application handle collaborative reviews where multiple users annotate the same extraction source?
20. What is the longevity plan for the "Skill.md" format—is it compatible with other agentive frameworks like LangChain or Autogen?

---
**End of Specification**
