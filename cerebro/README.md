# 🧠 Cerebro | AI Command Center

> "Intelligence is the convergence of patterns."

**Cerebro** is a high-fidelity, cyberpunk-inspired dashboard designed to act as a unified interface for autonomous AI systems. It blends Linux system monitoring telemetry with a conceptual "neural substrate" visualization, offering a window into the mind of a synthetic intelligence.

![Status](https://img.shields.io/badge/System-ONLINE-00ff9d)
![React](https://img.shields.io/badge/React-19.0-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![GenAI](https://img.shields.io/badge/LLM-OpenAI_%26_Gemini-purple)

## 🌟 Key Features

### 1. System Telemetry & Resource Monitoring
*   **Real-time Metrics**: Tracks **VRAM Usage**, **GPU Power Draw**, and **Core Temperatures** with precise, tabular-numeral typography.
*   **Visibility-Aware Throttling**: The dashboard acts as a responsible citizen of your OS. It automatically pauses polling and high-frequency rendering (like the Brain Stream generation) when the tab is hidden or minimized to conserve CPU cycles and battery life.
*   **Optimized DOM Structure**: Flattened structure for improved performance and readability.

### 2. Neural Interface (Chat)
*   **Polymathic Reasoning**: Powered by a **Polyglot Adapter**, Cerebro synthesizes insights from a core intellectual library (Chomsky, Feynman, Hitchens, Pinker, Russell) combined with the **DHH Pragmatic Architect** and **Prompt Engineering Specialist** personas.
*   **Persistent Context**: Conversation history is automatically synced to `localStorage`. A browser refresh does not wipe the memory of "Cerebro Prime."
*   **System-Aware Persona**: The AI is aware of real-time telemetry (VRAM, GPU Power, Active Model) and adapts its reasoning accordingly.
*   **Streaming Responses**: Real-time terminal-style output with formatting for Markdown, lists, and bold highlights.
*   **Enhanced Focus Management**: Native autoFocus and scroll-into-view hooks ensure seamless interaction.
*   **Simplified UI**: Streamlined send button with icon-only design and safety-focused opacity on context purge controls.

### 3. Knowledge Base Constellation
*   **Semantic Graph**: A mesmerizing SVG visualization showing the connections between core panel members and active research nodes.
*   **Semantic Spotlight**: Instantly dims non-relevant nodes and highlights matching concepts during search.
*   **Memetic Drift**: Visualization of how core concepts evolve in statistical weight over time.
*   **Collision Avoidance**: Heuristic positioning prevents label overlap for better clarity.
*   **Entry Animations**: CSS-only animations using Tailwind for smooth visual transitions.

### 4. Brain Stream
*   A continuous feed of autonomous "thoughts" and learning events categorized from **Web**, **Local**, and **Cloud** sources.

### 5. Local Model Management
*   **Real-time Model Discovery**: Automatically scans your local LM Studio substrate to identify loaded and available models.
*   **Substrate Controls**: Load and unload models directly from the dashboard, synchronizing the active reasoning engine across the entire system.
*   **Provider Switching**: Seamlessly switch between Gemini and LM Studio providers with persistent selection via localStorage.

## 🗺️ Development Roadmap

- **Pillar 0: Interface Audit/Refinement** - ✅ COMPLETED
  - Neural Interface: Implemented focus management and UI simplifications.
  - Telemetry: Flattened DOM for performance.
  - Knowledge Base: Added collision avoidance and animations.

- **Pillar 1: Omni-Drive (Library RAG)** - ✅ COMPLETED
  - Implemented local folder mounting via File System Access API, Dexie.js for storage, and MiniSearch for indexing.
  - Supports recursive scanning of directories with full-text search for .md and .txt files.
  - Integrated UI components for substrate management and search functionality.

## 🛠️ Configuration

Configure your environment in a `.env.local` file. **Cerebro automatically routes requests** based on your model selection.

### Provider Switching
Cerebro now supports seamless switching between Gemini and LM Studio providers:

- **UI Selection**: Use the provider selector dropdown in the Model Manager interface
- **Persistent Storage**: Your selection is saved to `localStorage` and persists across sessions
- **Immediate Effect**: Changes take effect after page refresh

### LM Studio (Local Inference)
Cerebro utilizes a reverse proxy to bypass CORS restrictions for LM Studio.

1.  **Set Base URL**: `VITE_OPENAI_BASE_URL=/lmstudio-api`
2.  **Set Model**: `VITE_OPENAI_MODEL=zai-org/glm-4.6v-flash` (or your preferred identifier)
3.  **Set API Key**: `VITE_OPENAI_API_KEY=lm-studio`
4.  **Custom LM Studio URL**: `VITE_LMSTUDIO_URL=http://192.168.1.50:1234/v1` (for remote/local network access)

### Google Gemini (Cloud)
1.  **Set API Key**: `VITE_GEMINI_API_KEY=your_key_here`

The application factory selects the appropriate service (Gemini vs. LM Studio Proxy) based on the `activeModel` prefix or the configured base URL.

## 🏗️ Architecture: Polyglot Substrate

The application decouples the UI from AI providers using a tiered service layer:
- **`services/llm/types.ts`**: Unified interface for polyglot communication.
- **`services/llm/lmstudio.ts`**: Substrate adapter for local OpenAI-compatible APIs via the Vite proxy.
- **`services/llm/gemini.ts`**: Native adapter for Google GenAI.
- **`services/llm/index.ts`**: Dynamic factory for provider orchestration.

## 🎨 Aesthetic & Design Philosophy

Cerebro is built with a **"High-Tech, Low-Life"** philosophy, prioritizing data density and terminal-inspired aesthetics.

*   **Color Palette**: Void Black (`#050505`), Surface Gray (`#0d0d0d`), and Cyberpunk Accents (Purple `#A855F7`, Green `#00ff9d`).
*   **Typography**: `JetBrains Mono` for data/headers and `Inter` for readability.

## 🏗️ Tech Stack

*   **Frontend**: React 19, TypeScript
*   **Styling**: Tailwind CSS, Lucide React
*   **Inference Proxy**: Vite Proxy (routing to local substrate)
*   **AI Integration**: OpenAI SDK, @google/genai SDK

---

*System State: ONLINE // Substrate Active*
