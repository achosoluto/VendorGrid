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

### 2. Neural Interface (Chat)
*   **Polyglot Architecture**: Powered by a **Polyglot Adapter Pattern**, Cerebro can seamlessly switch between **OpenAI** (default) and **Google Gemini** models.
*   **Persistent Context**: Conversation history is automatically synced to local storage (`localStorage`). A browser refresh does not wipe the memory of "Cerebro Prime."
*   **System-Aware Persona**: The AI is aware of the simulated hardware state and responds with an analytical, interdisciplinary personality suited for complex problem solving.
*   **Streaming Responses**: Real-time text streaming with terminal-style cursors.

### 3. Knowledge Base Constellation
*   **Semantic Graph**: A mesmerizing SVG visualization of knowledge nodes and their weighted connections.
*   **Query Semantic Connections**: A high-frequency filter that acts as a "Semantic Spotlight."
*   **Memetic Drift**: A visualization of how core concepts (e.g., "Post-Humanism") evolve in statistical weight over time.

### 4. Brain Stream
*   A continuous feed of "autonomous thoughts" and learning events.
*   Categorizes inputs from **Web**, **Local**, and **Cloud** sources with specific visual signatures for different domains.

### 5. Local Model Management
*   A stylized interface for managing local LLM processes (e.g., LM Studio, Ollama).
*   Mock controls for starting/stopping models (SIGKILL simulation) and estimating VRAM footprints.

## 🛠️ Configuration

To enable the generative chat capabilities, configure your API keys in a `.env.local` file. **Cerebro defaults to the OpenAI adapter**, making it ideal for use with LM Studio or other local OpenAI-compatible servers.

1.  **OpenAI (Default)**: Set `OPENAI_API_KEY`.
2.  **OpenAI Model**: Set `OPENAI_MODEL` (defaults to `gpt-4o`).
3.  **Google Gemini**: Set `GEMINI_API_KEY`.

### Local LLMs (LM Studio / Ollama)

Cerebro supports OpenAI-compatible local servers. To use LM Studio or Ollama:

1.  **Set Base URL**: Set `OPENAI_BASE_URL` to your local server (e.g., `http://localhost:1234/v1` for LM Studio).
2.  **Set API Key**: Set `OPENAI_API_KEY` to any string (e.g., `lm-studio`).
3.  **Set Model**: Set `OPENAI_MODEL` to the name of the model loaded in your local server. For LM Studio, this can often be any string, but it's good practice to set it to the loaded model's name to ensure compatibility.

The application dynamically selects the appropriate adapter based on the active model configuration. If the model name includes "gemini", it will switch to the Gemini adapter.

## 🏗️ Architecture: Polyglot Adapter Pattern

The application decouples the UI from specific AI providers using a polymorphic service layer:
- **`services/llm/types.ts`**: Defines the unified `LLMService` interface.
- **`services/llm/openai.ts`**: Adapter for OpenAI (Default).
- **`services/llm/gemini.ts`**: Adapter for Google Gemini.
- **`services/llm/index.ts`**: Factory for dynamic provider selection.

## 🎨 Aesthetic & Design Philosophy

Cerebro is built with a **"High-Tech, Low-Life"** philosophy, prioritizing data density and terminal-inspired aesthetics.

*   **Color Palette**: Void Black (`#050505`), Surface Gray (`#0d0d0d`), and Cyberpunk Accents (Purple `#A855F7`, Green `#00ff9d`).
*   **Typography**: `JetBrains Mono` for data/headers and `Inter` for readability.

## 🏗️ Tech Stack

*   **Frontend**: React 19, TypeScript
*   **Styling**: Tailwind CSS
*   **AI Integration**: openai, @google/genai SDKs
*   **Icons**: Lucide React

---

*System State: ONLINE // Substrate Active*
