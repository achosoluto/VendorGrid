<!--
Sync Impact Report:
- Version change: undefined → 1.0.0
- Modified principles: 5 principles added (Convention over Configuration, Structure Preservation, Context-Aware Translation, Agent Specialization, Pragmatic Architecture)
- Added sections: Quality Assurance, Development Workflow
- Removed sections: None
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md: Constitution Check section aligned with new principles
  - ✅ .specify/templates/spec-template.md: No direct updates needed
  - ✅ .specify/templates/tasks-template.md: No direct updates needed
- Follow-up TODOs: None
-->

# The Translation Studio Constitution

## What We Value

- **Pragmatism over purity** - Ship working software over endless planning
- **Simplicity over cleverness** - Linear pipelines, clear inputs and outputs
- **Convention over configuration** - Sensible defaults, only configure what deviates
- **Craft over cargo-cult** - Question hype, choose tools that make developers happy

## Core Principles

### Convention over Configuration
Prioritize sensible defaults and standard project structures; Require configuration only when deviating from established patterns; Focus on reducing decision fatigue for developers

### Structure Preservation
Maintain original document structure (HTML tags, formatting) during translation; Ensure all tags remain balanced and valid after processing; Preserve file organization and naming conventions

### Context-Aware Translation (NON-NEGOTIABLE)
Translation agents must maintain context across chapters/documents; Glossary of technical terms must be consistently applied; Narrative flow must be preserved throughout the translated content

### Agent Specialization
Each agent has a clearly defined role (Librarian, Terminologist, Polyglot, Editor); Agents operate in a pipeline with well-defined inputs and outputs; Specialized agents outperform general-purpose solutions

### Pragmatic Architecture
Favor simple, linear pipelines over complex graph architectures; Choose tools and technologies that prioritize developer happiness and maintainability; Optimize for outcomes over complexity

## Quality Assurance

All translated content must pass HTML validity checks; Glossary terms must be consistently applied as verified by automated checks; Translation quality is validated through bilingual comparison and readability assessment

## Development Workflow

Feature development follows the spec-plan-tasks workflow using the Speckit framework; Each user story must be independently testable and deliver value; Code reviews verify compliance with all constitutional principles

## Governance

All PRs must verify compliance with constitutional principles; New features must align with established architectural patterns; Complexity must be justified with clear value propositions

**Version**: 1.0.0 | **Ratified**: 2025-01-01 | **Last Amended**: 2025-12-22
