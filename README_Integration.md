# Multi-Agent Research Framework - Gemini-CLI & Cursor-Agent Integration

This document explains how to use the Multi-Agent Research Framework to create comprehensive document repositories that work seamlessly with both Gemini-CLI and Cursor-Agent.

## 🎯 Overview

The framework provides three main integration approaches:

1. **Gemini-CLI Integration** - Optimized for document management, search, and analysis
2. **Cursor-Agent Integration** - Optimized for code generation, analysis, and implementation
3. **Hybrid Integration** - Combines both approaches for comprehensive research workflows

## 🚀 Quick Start

### 1. Basic Setup

```python
from research_repository_manager import ResearchRepositoryManager

# Initialize the manager
manager = ResearchRepositoryManager()

# Create a Gemini-CLI repository
gemini_repo = manager.create_gemini_repository(
    repo_name="AI_Healthcare_Research",
    topics=["Artificial Intelligence in Healthcare", "Machine Learning for Medical Diagnosis"],
    research_types=["technology_trends", "academic_review"]
)

# Create a Cursor-Agent repository
cursor_repo = manager.create_cursor_agent_repository(
    repo_name="Blockchain_Supply_Chain_Research", 
    topics=["Blockchain in Supply Chain", "Smart Contracts"],
    research_types=["technology_trends", "market_research"]
)
```

### 2. Hybrid Repository

```python
# Create a hybrid repository with both integrations
hybrid_repos = manager.create_hybrid_repository(
    repo_name="Quantum_Computing_Research",
    topics=["Quantum Computing Applications", "Quantum Algorithms"],
    research_types=["technology_trends", "academic_review"]
)
```

## 🔬 Gemini-CLI Integration

### Features
- **Document Management**: Structured research documents
- **Search Capabilities**: Full-text search across research
- **Analysis Tools**: Data analysis and insights
- **Export Options**: Multiple format support

### Usage

```python
from gemini_integration import GeminiResearchRepository

# Create repository
repo = GeminiResearchRepository("My_Research")

# Conduct research
result = repo.conduct_research_and_document(
    topic="Artificial Intelligence in Healthcare",
    research_type="technology_trends"
)

# Generate Gemini commands
commands = repo.generate_gemini_commands("AI Healthcare")
```

### Generated Commands

```bash
# Initialize Gemini
cd My_Research && gemini init

# Add research documents
gemini add gemini_docs/

# Search research
gemini search "your query"

# Generate summary
gemini summarize

# Export documents
gemini export --format markdown
```

## 🤖 Cursor-Agent Integration

### Features
- **Code Generation**: Python code based on research
- **Analysis Tools**: Data analysis and visualization
- **Documentation**: Technical documentation generation
- **Testing**: Unit test generation
- **Implementation**: Ready-to-use code examples

### Usage

```python
from cursor_agent_integration import CursorAgentResearchRepository

# Create repository
repo = CursorAgentResearchRepository("My_Research")

# Conduct research with Cursor-Agent optimization
result = repo.conduct_research_with_cursor_agent(
    topic="Blockchain in Supply Chain",
    research_type="technology_trends"
)

# Generate Cursor-Agent commands
commands = repo.generate_cursor_agent_commands("Blockchain Supply Chain")
```

### Generated Commands

```bash
# Initialize Cursor-Agent
cd My_Research && cursor-agent init

# Analyze code
cursor-agent analyze code_examples/

# Generate documentation
cursor-agent docs --input research_notes/ --output reports/

# Code review
cursor-agent review code_examples/

# Generate tests
cursor-agent test --input code_examples/ --output tests/
```

## 📁 Repository Structure

### Gemini-CLI Repository
```
My_Research/
├── research_notes/          # Raw research notes
├── data_sources/           # Source data and references
├── analysis/               # Analysis results
├── reports/                # Final reports
├── references/             # Academic papers
├── gemini_docs/           # Gemini-optimized documents
└── gemini_commands.txt    # Generated commands
```

### Cursor-Agent Repository
```
My_Research/
├── research_notes/          # Raw research notes
├── data_sources/           # Source data and references
├── analysis/               # Analysis results
├── reports/                # Final reports
├── references/             # Academic papers
├── cursor_agent_docs/     # Cursor-Agent optimized documents
├── code_examples/         # Generated code examples
├── prompts/               # Cursor-Agent prompts
└── cursor_agent_commands.txt  # Generated commands
```

## 🎭 Research Workflows

### 1. Technology Trend Analysis

```python
# Analyze technology trends
result = workflows.technology_trend_analysis(
    technology="Artificial Intelligence",
    timeframe="2 years"
)
```

### 2. Market Research

```python
# Conduct market research
result = workflows.market_research_analysis(
    market="Electric Vehicles",
    region="North America"
)
```

### 3. Academic Literature Review

```python
# Review academic literature
result = workflows.academic_literature_review(
    topic="Machine Learning in Healthcare",
    years=5
)
```

### 4. Competitive Intelligence

```python
# Gather competitive intelligence
result = workflows.competitive_intelligence(
    company="Tesla",
    industry="Electric Vehicles"
)
```

## 🔧 Advanced Usage

### Custom Research Pipeline

```python
# Define research pipeline
topics = [
    "Sustainable Energy Technologies",
    "Electric Vehicle Market Trends", 
    "Renewable Energy Storage"
]

research_types = [
    "technology_trends",
    "market_research",
    "academic_review"
]

# Create pipeline
gemini_repo = manager.create_gemini_repository(
    "Sustainable_Energy_Pipeline",
    topics,
    research_types
)
```

### Specialized Domains

```python
# Financial Technology Research
fintech_repo = manager.create_cursor_agent_repository(
    "Fintech_Research",
    ["Cryptocurrency Regulation", "Digital Banking"],
    ["market_research", "competitive_intelligence"]
)

# Healthcare Technology Research
healthtech_repo = manager.create_gemini_repository(
    "Healthtech_Research", 
    ["AI in Medical Imaging", "Digital Health Platforms"],
    ["academic_review", "technology_trends"]
)
```

## 📊 Repository Management

### List Repositories

```python
# List all repositories
repos = manager.list_repositories()
print(f"Total: {repos['total_repositories']}")
print(f"Gemini: {repos['gemini_repositories']}")
print(f"Cursor-Agent: {repos['cursor_repositories']}")
```

### Search Repositories

```python
# Search across repositories
results = manager.search_repositories("AI")
for result in results:
    print(f"{result['repository']} ({result['type']})")
```

### Export Summary

```python
# Export repository summary
summary_file = manager.export_repository_summary()
print(f"Summary exported to: {summary_file}")
```

## 🛠️ Integration Examples

### Example 1: AI Healthcare Research

```python
# Create AI Healthcare research repository
repo = GeminiResearchRepository("AI_Healthcare_Research")

# Research topics
topics = [
    "Artificial Intelligence in Healthcare",
    "Machine Learning for Medical Diagnosis",
    "Telemedicine and Remote Patient Monitoring"
]

# Conduct research
for topic in topics:
    result = repo.conduct_research_and_document(topic, "technology_trends")
    print(f"Completed: {topic}")

# Generate Gemini commands
commands = repo.generate_gemini_commands("AI Healthcare")
```

### Example 2: Blockchain Supply Chain

```python
# Create Blockchain research repository
repo = CursorAgentResearchRepository("Blockchain_Supply_Chain_Research")

# Research topics
topics = [
    "Blockchain in Supply Chain Management",
    "Smart Contracts for Supply Chain",
    "Cryptocurrency in International Trade"
]

# Conduct research
for topic in topics:
    result = repo.conduct_research_with_cursor_agent(topic, "technology_trends")
    print(f"Completed: {topic}")

# Generate Cursor-Agent commands
commands = repo.generate_cursor_agent_commands("Blockchain Supply Chain")
```

### Example 3: Hybrid Quantum Computing Research

```python
# Create hybrid repository
hybrid_repos = manager.create_hybrid_repository(
    "Quantum_Computing_Research",
    ["Quantum Computing Applications", "Quantum Algorithms"],
    ["technology_trends", "academic_review"]
)

# Access both repositories
gemini_repo = hybrid_repos["gemini_repo"]
cursor_repo = hybrid_repos["cursor_repo"]
```

## 🎯 Best Practices

### 1. Repository Organization
- Use descriptive repository names
- Group related topics together
- Maintain consistent naming conventions

### 2. Research Types
- Choose appropriate research types for your topics
- Use `technology_trends` for emerging technologies
- Use `academic_review` for literature reviews
- Use `market_research` for business analysis

### 3. Integration Workflow
- Use Gemini-CLI for document management and search
- Use Cursor-Agent for code generation and analysis
- Cross-reference findings between both approaches

### 4. Quality Assurance
- Review generated content before use
- Validate research findings
- Update repositories regularly

## 🚨 Troubleshooting

### Common Issues

1. **API Key Not Found**
   - Ensure OPENAI_API_KEY is set in .env file
   - Check environment variable loading

2. **Repository Creation Fails**
   - Check file permissions
   - Ensure sufficient disk space

3. **Research Timeouts**
   - Reduce scope or complexity
   - Check API rate limits

### Debug Mode

```python
# Enable verbose logging
repo = GeminiResearchRepository("Debug_Repo")
repo.research_crew.agents['researcher'].verbose = True
```

## 📞 Support

For questions or issues:
1. Check the troubleshooting section
2. Review the examples
3. Open an issue on GitHub

---

**Happy Researching! 🔬📊🤖**