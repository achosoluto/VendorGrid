"""
Unified research repository manager for both Gemini-CLI and Cursor-Agent integration
"""

import os
import json
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Any, Optional
from gemini_integration import GeminiResearchRepository
from cursor_agent_integration import CursorAgentResearchRepository

class ResearchRepositoryManager:
    """Unified manager for research repositories with both Gemini-CLI and Cursor-Agent support"""
    
    def __init__(self, base_path: str = "./research_repos"):
        self.base_path = Path(base_path)
        self.base_path.mkdir(exist_ok=True)
        
        # Initialize repositories
        self.gemini_repos = {}
        self.cursor_repos = {}
        
        # Load existing repositories
        self._load_existing_repositories()
    
    def _load_existing_repositories(self):
        """Load existing repositories from the base path"""
        for repo_dir in self.base_path.iterdir():
            if repo_dir.is_dir():
                # Check if it's a Gemini repository
                if (repo_dir / "gemini_docs").exists():
                    self.gemini_repos[repo_dir.name] = GeminiResearchRepository(
                        repo_dir.name, str(self.base_path)
                    )
                # Check if it's a Cursor-Agent repository
                elif (repo_dir / "cursor_agent_docs").exists():
                    self.cursor_repos[repo_dir.name] = CursorAgentResearchRepository(
                        repo_dir.name, str(self.base_path)
                    )
    
    def create_gemini_repository(self, repo_name: str, topics: List[str], 
                                research_types: List[str] = None) -> GeminiResearchRepository:
        """Create a new Gemini-CLI research repository"""
        
        if research_types is None:
            research_types = ["comprehensive"] * len(topics)
        
        print(f"🔬 Creating Gemini-CLI repository: {repo_name}")
        print(f"📋 Topics: {', '.join(topics)}")
        
        # Create repository
        repo = GeminiResearchRepository(repo_name, str(self.base_path))
        
        # Conduct research for all topics
        for topic, research_type in zip(topics, research_types):
            print(f"\n🔄 Researching: {topic} ({research_type})")
            try:
                repo.conduct_research_and_document(topic, research_type)
                print(f"✅ Completed: {topic}")
            except Exception as e:
                print(f"❌ Error with {topic}: {e}")
        
        # Generate Gemini commands
        commands = repo.generate_gemini_commands(topic)
        print(f"\n📝 Gemini-CLI commands generated in: {repo.repo_path / 'gemini_commands.txt'}")
        
        # Store repository
        self.gemini_repos[repo_name] = repo
        
        return repo
    
    def create_cursor_agent_repository(self, repo_name: str, topics: List[str], 
                                     research_types: List[str] = None) -> CursorAgentResearchRepository:
        """Create a new Cursor-Agent research repository"""
        
        if research_types is None:
            research_types = ["comprehensive"] * len(topics)
        
        print(f"🤖 Creating Cursor-Agent repository: {repo_name}")
        print(f"📋 Topics: {', '.join(topics)}")
        
        # Create repository
        repo = CursorAgentResearchRepository(repo_name, str(self.base_path))
        
        # Conduct research for all topics
        for topic, research_type in zip(topics, research_types):
            print(f"\n🔄 Researching: {topic} ({research_type})")
            try:
                repo.conduct_research_with_cursor_agent(topic, research_type)
                print(f"✅ Completed: {topic}")
            except Exception as e:
                print(f"❌ Error with {topic}: {e}")
        
        # Generate Cursor-Agent commands
        commands = repo.generate_cursor_agent_commands(topic)
        print(f"\n📝 Cursor-Agent commands generated in: {repo.repo_path / 'cursor_agent_commands.txt'}")
        
        # Store repository
        self.cursor_repos[repo_name] = repo
        
        return repo
    
    def create_hybrid_repository(self, repo_name: str, topics: List[str], 
                               research_types: List[str] = None) -> Dict[str, Any]:
        """Create a hybrid repository with both Gemini-CLI and Cursor-Agent support"""
        
        if research_types is None:
            research_types = ["comprehensive"] * len(topics)
        
        print(f"🔄 Creating hybrid repository: {repo_name}")
        print(f"📋 Topics: {', '.join(topics)}")
        
        # Create both repository types
        gemini_repo = self.create_gemini_repository(f"{repo_name}_gemini", topics, research_types)
        cursor_repo = self.create_cursor_agent_repository(f"{repo_name}_cursor", topics, research_types)
        
        # Create unified documentation
        self._create_hybrid_documentation(repo_name, gemini_repo, cursor_repo, topics)
        
        return {
            "gemini_repo": gemini_repo,
            "cursor_repo": cursor_repo,
            "hybrid_name": repo_name
        }
    
    def _create_hybrid_documentation(self, repo_name: str, gemini_repo: GeminiResearchRepository, 
                                   cursor_repo: CursorAgentResearchRepository, topics: List[str]):
        """Create unified documentation for hybrid repository"""
        
        hybrid_path = self.base_path / f"{repo_name}_hybrid"
        hybrid_path.mkdir(exist_ok=True)
        
        # Create unified README
        readme_content = f"""# {repo_name} - Hybrid Research Repository

This repository contains research conducted using both Gemini-CLI and Cursor-Agent integration.

## Repository Structure

### Gemini-CLI Repository
- Path: `{gemini_repo.repo_name}/`
- Optimized for: Document management, search, and analysis
- Commands: See `{gemini_repo.repo_name}/gemini_commands.txt`

### Cursor-Agent Repository  
- Path: `{cursor_repo.repo_name}/`
- Optimized for: Code generation, analysis, and implementation
- Commands: See `{cursor_repo.repo_name}/cursor_agent_commands.txt`

## Research Topics
{chr(10).join(f"- {topic}" for topic in topics)}

## Usage

### With Gemini-CLI
```bash
cd {gemini_repo.repo_name}
gemini init
gemini add gemini_docs/
gemini search "your query"
```

### With Cursor-Agent
```bash
cd {cursor_repo.repo_name}
cursor-agent init
cursor-agent analyze code_examples/
cursor-agent docs --input research_notes/
```

## Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
"""
        
        with open(hybrid_path / "README.md", "w") as f:
            f.write(readme_content)
        
        # Create unified commands file
        unified_commands = f"""# Unified Commands for {repo_name}

## Gemini-CLI Commands
```bash
# Navigate to Gemini repository
cd {gemini_repo.repo_name}

# Initialize Gemini
gemini init

# Add research documents
gemini add gemini_docs/

# Search research
gemini search "your query"

# Generate summary
gemini summarize

# Export documents
gemini export --format markdown
```

## Cursor-Agent Commands
```bash
# Navigate to Cursor-Agent repository
cd {cursor_repo.repo_name}

# Initialize Cursor-Agent
cursor-agent init

# Analyze code
cursor-agent analyze code_examples/

# Generate documentation
cursor-agent docs --input research_notes/ --output reports/

# Code review
cursor-agent review code_examples/

# Generate tests
cursor-agent test --input code_examples/ --output tests/
```

## Hybrid Workflow
1. Use Gemini-CLI for document management and search
2. Use Cursor-Agent for code generation and analysis
3. Cross-reference findings between both repositories
4. Generate unified reports combining both approaches
"""
        
        with open(hybrid_path / "unified_commands.txt", "w") as f:
            f.write(unified_commands)
    
    def list_repositories(self) -> Dict[str, Any]:
        """List all available repositories"""
        return {
            "gemini_repositories": list(self.gemini_repos.keys()),
            "cursor_repositories": list(self.cursor_repos.keys()),
            "total_repositories": len(self.gemini_repos) + len(self.cursor_repos),
            "base_path": str(self.base_path)
        }
    
    def get_repository_info(self, repo_name: str) -> Optional[Dict[str, Any]]:
        """Get information about a specific repository"""
        
        if repo_name in self.gemini_repos:
            repo = self.gemini_repos[repo_name]
            return {
                "name": repo_name,
                "type": "gemini",
                "path": str(repo.repo_path),
                "status": repo.get_repository_status()
            }
        elif repo_name in self.cursor_repos:
            repo = self.cursor_repos[repo_name]
            return {
                "name": repo_name,
                "type": "cursor_agent",
                "path": str(repo.repo_path),
                "status": repo.get_repository_status()
            }
        else:
            return None
    
    def search_repositories(self, query: str) -> List[Dict[str, Any]]:
        """Search across all repositories for a query"""
        results = []
        
        # Search Gemini repositories
        for name, repo in self.gemini_repos.items():
            try:
                # This would need to be implemented based on actual search functionality
                results.append({
                    "repository": name,
                    "type": "gemini",
                    "path": str(repo.repo_path),
                    "match": f"Found in {name} (Gemini repository)"
                })
            except Exception as e:
                print(f"Error searching {name}: {e}")
        
        # Search Cursor-Agent repositories
        for name, repo in self.cursor_repos.items():
            try:
                # This would need to be implemented based on actual search functionality
                results.append({
                    "repository": name,
                    "type": "cursor_agent",
                    "path": str(repo.repo_path),
                    "match": f"Found in {name} (Cursor-Agent repository)"
                })
            except Exception as e:
                print(f"Error searching {name}: {e}")
        
        return results
    
    def export_repository_summary(self, output_file: str = None) -> str:
        """Export a summary of all repositories"""
        
        if output_file is None:
            output_file = self.base_path / "repository_summary.json"
        
        summary = {
            "generated": datetime.now().isoformat(),
            "total_repositories": len(self.gemini_repos) + len(self.cursor_repos),
            "gemini_repositories": {},
            "cursor_repositories": {},
            "base_path": str(self.base_path)
        }
        
        # Add Gemini repositories
        for name, repo in self.gemini_repos.items():
            summary["gemini_repositories"][name] = repo.get_repository_status()
        
        # Add Cursor-Agent repositories
        for name, repo in self.cursor_repos.items():
            summary["cursor_repositories"][name] = repo.get_repository_status()
        
        # Save summary
        with open(output_file, "w") as f:
            json.dump(summary, f, indent=2)
        
        print(f"Repository summary exported to: {output_file}")
        return str(output_file)

# Example usage and CLI interface
def main():
    """Main CLI interface for the research repository manager"""
    
    print("🔬 Multi-Agent Research Repository Manager")
    print("=" * 50)
    
    manager = ResearchRepositoryManager()
    
    while True:
        print("\nAvailable Options:")
        print("1. Create Gemini-CLI Repository")
        print("2. Create Cursor-Agent Repository")
        print("3. Create Hybrid Repository")
        print("4. List Repositories")
        print("5. Get Repository Info")
        print("6. Search Repositories")
        print("7. Export Summary")
        print("8. Exit")
        
        choice = input("\nSelect an option (1-8): ").strip()
        
        if choice == '1':
            repo_name = input("Enter repository name: ").strip()
            topics = input("Enter topics (comma-separated): ").strip().split(',')
            topics = [t.strip() for t in topics if t.strip()]
            
            if repo_name and topics:
                manager.create_gemini_repository(repo_name, topics)
            else:
                print("Repository name and topics are required.")
        
        elif choice == '2':
            repo_name = input("Enter repository name: ").strip()
            topics = input("Enter topics (comma-separated): ").strip().split(',')
            topics = [t.strip() for t in topics if t.strip()]
            
            if repo_name and topics:
                manager.create_cursor_agent_repository(repo_name, topics)
            else:
                print("Repository name and topics are required.")
        
        elif choice == '3':
            repo_name = input("Enter repository name: ").strip()
            topics = input("Enter topics (comma-separated): ").strip().split(',')
            topics = [t.strip() for t in topics if t.strip()]
            
            if repo_name and topics:
                manager.create_hybrid_repository(repo_name, topics)
            else:
                print("Repository name and topics are required.")
        
        elif choice == '4':
            repos = manager.list_repositories()
            print(f"\nTotal Repositories: {repos['total_repositories']}")
            print(f"Gemini Repositories: {repos['gemini_repositories']}")
            print(f"Cursor-Agent Repositories: {repos['cursor_repositories']}")
        
        elif choice == '5':
            repo_name = input("Enter repository name: ").strip()
            info = manager.get_repository_info(repo_name)
            if info:
                print(f"\nRepository: {info['name']}")
                print(f"Type: {info['type']}")
                print(f"Path: {info['path']}")
                print(f"Files: {len(info['status']['files'])}")
                print(f"Size: {info['status']['total_size']} bytes")
            else:
                print("Repository not found.")
        
        elif choice == '6':
            query = input("Enter search query: ").strip()
            if query:
                results = manager.search_repositories(query)
                print(f"\nSearch Results for '{query}':")
                for result in results:
                    print(f"- {result['repository']} ({result['type']}): {result['match']}")
            else:
                print("Search query is required.")
        
        elif choice == '7':
            output_file = input("Enter output file (optional): ").strip()
            if not output_file:
                output_file = None
            summary_file = manager.export_repository_summary(output_file)
            print(f"Summary exported to: {summary_file}")
        
        elif choice == '8':
            print("Goodbye! 👋")
            break
        
        else:
            print("Invalid option. Please try again.")

if __name__ == "__main__":
    main()