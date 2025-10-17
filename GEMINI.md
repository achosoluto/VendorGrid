# Multi-Agent Framework - Gemini CLI Context

This document provides an overview of the `multi-agent-framework` project, its core components, and instructions for building and running it, specifically tailored for interaction via the Gemini CLI.

## Project Overview

The `multi-agent-framework` is a Python-based system designed for orchestrating multi-agent workflows. Its key features include:

*   **Cost-Aware LLM Routing:** Intelligently routes requests to various Large Language Model (LLM) providers (e.g., local Ollama, Gemini CLI, OpenAI) based on cost, performance, and task type.
*   **Multi-Agent Orchestration:** Manages communication, handoffs, and task distribution between different agents (e.g., Coordinator, Researcher, Executor, Reviewer).
*   **Local LLM Support:** Prioritizes local LLM instances for cost-effective and private processing.
*   **WARP Terminal Integration:** Designed to integrate with WARP terminal workflows.
*   **Extensible Agent System:** Provides a `BaseAgent` class and an `AgentRegistry` for easily defining and managing custom agents.
*   **Memory Management:** Includes `MemoryManager` for tracking task and agent-specific memories, threads, and artifacts.
*   **MCP Server Integration:** Supports integration with MCP (Multi-Agent Communication Protocol) servers for tool execution.

The framework aims to provide a flexible and efficient way to build complex AI workflows by leveraging multiple LLMs and agents.

## Core Components

*   **`MultiAgentOrchestrator`**: The central component responsible for managing the lifecycle of multi-agent workflows, including starting, executing, and tracking their status.
*   **`ProviderManager`**: Handles the configuration, health checking, and routing of requests to various LLM providers. It uses a sophisticated routing mechanism based on cost, task type, and provider capabilities.
*   **`BaseAgent` and `AgentRegistry`**: `BaseAgent` is the abstract foundation for all agents in the system, defining their core behaviors. The `AgentRegistry` manages the creation and lifecycle of agent instances.
*   **`MemoryManager`**: Provides mechanisms for agents and the orchestrator to store and retrieve conversational history, task-specific data, and artifacts.
*   **`MCP Integration`**: Facilitates communication with external MCP servers for executing specialized tools.

## Technologies Used

*   **Python 3.11+**: The primary programming language.
*   **Typer**: For building the command-line interface.
*   **Rich**: For rich terminal output.
*   **Pydantic**: For data validation and settings management.
*   **PyYAML**: For configuration file parsing.
*   **Aiohttp/Requests**: For asynchronous and synchronous HTTP requests to LLM providers.
*   **Tiktoken**: For token counting.
*   **OpenTelemetry**: For observability and tracing.
*   **Ruff**: Linter and formatter for code quality.
*   **MyPy**: Static type checker.
*   **Pytest**: Testing framework.

## Building and Running

### Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/multi-agent-framework.git
    cd multi-agent-framework
    ```
2.  **Create and activate a virtual environment:**
    ```bash
    python3.11 -m venv .venv
    source .venv/bin/activate
    ```
3.  **Install dependencies:**
    ```bash
    pip install -e .[dev]
    ```
4.  **Configure Environment Variables:**
    Copy `.env.example` to `.env` and fill in your API keys and local LLM URLs.
    ```bash
    cp .env.example .env
    # Edit .env with your preferred editor
    ```
    Key environment variables to configure:
    *   `LOCAL_LLM_URL`: URL for your local Ollama instance (e.g., `http://172.16.0.100:11434`).
    *   `GEMINI_CLI_BIN`: Path to your Gemini CLI executable (e.g., `/opt/homebrew/bin/gemini`).
    *   `OPENAI_API_KEY`: Your OpenAI API key (if using OpenAI models).

### Running Commands

The framework provides a CLI tool named `multiagent`.

*   **Show status of the framework and providers:**
    ```bash
    multiagent status
    ```
*   **Test a local LLM provider:**
    ```bash
    multiagent test-local-llm --provider local_ollama --prompt "Hello, how are you?"
    ```
*   **Run a multi-agent workflow:**
    ```bash
    multiagent run "Analyze the provided sales data and identify key trends." --files demo_sales.csv --agent coordinator
    ```
*   **Chat with an LLM using cost-aware routing:**
    ```bash
    multiagent chat "Summarize the last meeting notes." --task-type general --max-cost 0.05
    ```
*   **List available LLM providers:**
    ```bash
    multiagent providers --detailed
    ```
*   **Manage agents:**
    ```bash
    multiagent agents list
    multiagent agents create --name my_researcher --type researcher
    ```
*   **Manage MCP servers (if configured):**
    ```bash
    multiagent mcp status
    ```

### Testing

To run the comprehensive test suite:

```bash
pytest
# or
python test_multiagent_system.py
```

### Code Quality

*   **Linting and Formatting (Ruff):**
    ```bash
    ruff check .
    ruff format .
    ```
*   **Type Checking (MyPy):**
    ```bash
    mypy src
    ```

## Development Conventions

*   **Python 3.11+**: Ensure your development environment uses Python 3.11 or newer.
*   **Asynchronous Programming**: The framework heavily uses `asyncio` for non-blocking operations, especially for LLM interactions.
*   **Configuration**: LLM provider configurations and routing rules are defined in `configs/prices.yaml` and can be overridden via environment variables.
*   **Agent-Centric Design**: New functionalities are typically implemented as agents or tools that agents can utilize.
*   **Testing**: Comprehensive unit and integration tests are encouraged, following the patterns in `test_multiagent_system.py`.
*   **Observability**: OpenTelemetry is integrated for tracing and monitoring.
