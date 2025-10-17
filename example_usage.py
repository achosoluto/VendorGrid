"""
Example usage scenarios for creating research document repositories
with Gemini-CLI and Cursor-Agent integration
"""

from research_repository_manager import ResearchRepositoryManager
from gemini_integration import GeminiResearchRepository
from cursor_agent_integration import CursorAgentResearchRepository

def example_gemini_repository():
    """Example: Create a Gemini-CLI research repository"""
    print("🔬 Example: Gemini-CLI Research Repository")
    print("=" * 50)
    
    # Create Gemini repository
    repo = GeminiResearchRepository("AI_Healthcare_Research")
    
    # Define research topics
    topics = [
        "Artificial Intelligence in Healthcare",
        "Machine Learning for Medical Diagnosis",
        "Telemedicine and Remote Patient Monitoring"
    ]
    
    research_types = [
        "technology_trends",
        "academic_review", 
        "market_research"
    ]
    
    # Conduct research
    for topic, research_type in zip(topics, research_types):
        print(f"\n🔄 Researching: {topic}")
        result = repo.conduct_research_and_document(topic, research_type)
        print(f"✅ Completed: {topic}")
    
    # Generate Gemini commands
    commands = repo.generate_gemini_commands("AI Healthcare")
    print(f"\n📝 Gemini-CLI commands generated!")
    
    # Show repository status
    status = repo.get_repository_status()
    print(f"\n📊 Repository Status:")
    print(f"Path: {status['repository_path']}")
    print(f"Files: {len(status['files'])}")
    print(f"Size: {status['total_size']} bytes")
    
    return repo

def example_cursor_agent_repository():
    """Example: Create a Cursor-Agent research repository"""
    print("\n🤖 Example: Cursor-Agent Research Repository")
    print("=" * 50)
    
    # Create Cursor-Agent repository
    repo = CursorAgentResearchRepository("Blockchain_Supply_Chain_Research")
    
    # Define research topics
    topics = [
        "Blockchain in Supply Chain Management",
        "Smart Contracts for Supply Chain",
        "Cryptocurrency in International Trade"
    ]
    
    research_types = [
        "technology_trends",
        "academic_review",
        "industry_analysis"
    ]
    
    # Conduct research
    for topic, research_type in zip(topics, research_types):
        print(f"\n🔄 Researching: {topic}")
        result = repo.conduct_research_with_cursor_agent(topic, research_type)
        print(f"✅ Completed: {topic}")
    
    # Generate Cursor-Agent commands
    commands = repo.generate_cursor_agent_commands("Blockchain Supply Chain")
    print(f"\n📝 Cursor-Agent commands generated!")
    
    # Show repository status
    status = repo.get_repository_status()
    print(f"\n📊 Repository Status:")
    print(f"Path: {status['repository_path']}")
    print(f"Files: {len(status['files'])}")
    print(f"Size: {status['total_size']} bytes")
    
    return repo

def example_hybrid_repository():
    """Example: Create a hybrid repository with both Gemini-CLI and Cursor-Agent"""
    print("\n🔄 Example: Hybrid Research Repository")
    print("=" * 50)
    
    # Create repository manager
    manager = ResearchRepositoryManager()
    
    # Define research topics
    topics = [
        "Quantum Computing Applications",
        "Edge Computing in IoT",
        "5G Network Infrastructure"
    ]
    
    research_types = [
        "technology_trends",
        "market_research",
        "academic_review"
    ]
    
    # Create hybrid repository
    hybrid_repos = manager.create_hybrid_repository(
        "Quantum_Edge_5G_Research",
        topics,
        research_types
    )
    
    print(f"\n📊 Hybrid Repository Created:")
    print(f"Gemini Repository: {hybrid_repos['gemini_repo'].repo_name}")
    print(f"Cursor-Agent Repository: {hybrid_repos['cursor_repo'].repo_name}")
    
    return hybrid_repos

def example_research_pipeline():
    """Example: Create a research pipeline for multiple topics"""
    print("\n🚀 Example: Research Pipeline")
    print("=" * 50)
    
    # Create repository manager
    manager = ResearchRepositoryManager()
    
    # Define research pipeline
    pipeline_topics = [
        "Sustainable Energy Technologies",
        "Electric Vehicle Market Trends",
        "Renewable Energy Storage Solutions",
        "Smart Grid Infrastructure",
        "Carbon Capture Technologies"
    ]
    
    pipeline_types = [
        "technology_trends",
        "market_research",
        "academic_review",
        "industry_analysis",
        "technology_trends"
    ]
    
    # Create Gemini repository for pipeline
    gemini_repo = manager.create_gemini_repository(
        "Sustainable_Energy_Pipeline",
        pipeline_topics,
        pipeline_types
    )
    
    # Create Cursor-Agent repository for pipeline
    cursor_repo = manager.create_cursor_agent_repository(
        "Sustainable_Energy_Code",
        pipeline_topics,
        pipeline_types
    )
    
    print(f"\n📊 Pipeline Created:")
    print(f"Gemini Repository: {gemini_repo.repo_name}")
    print(f"Cursor-Agent Repository: {cursor_repo.repo_name}")
    
    return gemini_repo, cursor_repo

def example_specialized_research():
    """Example: Create specialized research repositories for specific domains"""
    print("\n🎯 Example: Specialized Research Repositories")
    print("=" * 50)
    
    # Create repository manager
    manager = ResearchRepositoryManager()
    
    # Financial Technology Research
    fintech_topics = [
        "Cryptocurrency Regulation",
        "Digital Banking Solutions",
        "Fintech Startups Analysis",
        "Blockchain in Finance"
    ]
    
    fintech_repo = manager.create_cursor_agent_repository(
        "Fintech_Research",
        fintech_topics,
        ["market_research", "competitive_intelligence", "industry_analysis", "technology_trends"]
    )
    
    # Healthcare Technology Research
    healthtech_topics = [
        "AI in Medical Imaging",
        "Digital Health Platforms",
        "Telemedicine Market Analysis",
        "Healthcare Data Privacy"
    ]
    
    healthtech_repo = manager.create_gemini_repository(
        "Healthtech_Research",
        healthtech_topics,
        ["academic_review", "technology_trends", "market_research", "industry_analysis"]
    )
    
    print(f"\n📊 Specialized Repositories Created:")
    print(f"Fintech Repository: {fintech_repo.repo_name}")
    print(f"Healthtech Repository: {healthtech_repo.repo_name}")
    
    return fintech_repo, healthtech_repo

def example_repository_management():
    """Example: Repository management and search"""
    print("\n📚 Example: Repository Management")
    print("=" * 50)
    
    # Create repository manager
    manager = ResearchRepositoryManager()
    
    # List all repositories
    repos = manager.list_repositories()
    print(f"Total Repositories: {repos['total_repositories']}")
    print(f"Gemini Repositories: {repos['gemini_repositories']}")
    print(f"Cursor-Agent Repositories: {repos['cursor_repositories']}")
    
    # Get repository info
    if repos['gemini_repositories']:
        repo_name = repos['gemini_repositories'][0]
        info = manager.get_repository_info(repo_name)
        print(f"\nRepository Info for {repo_name}:")
        print(f"Type: {info['type']}")
        print(f"Path: {info['path']}")
        print(f"Files: {len(info['status']['files'])}")
    
    # Search repositories
    search_results = manager.search_repositories("AI")
    print(f"\nSearch Results for 'AI':")
    for result in search_results:
        print(f"- {result['repository']} ({result['type']})")
    
    # Export summary
    summary_file = manager.export_repository_summary()
    print(f"\nRepository summary exported to: {summary_file}")
    
    return manager

def example_workflow_automation():
    """Example: Automated workflow for research repository creation"""
    print("\n⚡ Example: Automated Workflow")
    print("=" * 50)
    
    # Define research domains and topics
    research_domains = {
        "AI_ML": [
            "Machine Learning Algorithms",
            "Deep Learning Applications",
            "Natural Language Processing",
            "Computer Vision"
        ],
        "Blockchain": [
            "Smart Contracts",
            "DeFi Protocols",
            "NFT Market Analysis",
            "Cryptocurrency Trends"
        ],
        "IoT": [
            "IoT Security",
            "Edge Computing",
            "Industrial IoT",
            "Smart Cities"
        ]
    }
    
    # Create repository manager
    manager = ResearchRepositoryManager()
    
    created_repos = {}
    
    # Create repositories for each domain
    for domain, topics in research_domains.items():
        print(f"\n🔄 Creating repository for {domain}...")
        
        # Create Gemini repository
        gemini_repo = manager.create_gemini_repository(
            f"{domain}_Gemini",
            topics,
            ["technology_trends"] * len(topics)
        )
        
        # Create Cursor-Agent repository
        cursor_repo = manager.create_cursor_agent_repository(
            f"{domain}_Cursor",
            topics,
            ["academic_review"] * len(topics)
        )
        
        created_repos[domain] = {
            "gemini": gemini_repo,
            "cursor": cursor_repo
        }
        
        print(f"✅ Created repositories for {domain}")
    
    # Export unified summary
    summary_file = manager.export_repository_summary()
    print(f"\n📊 All repositories created and summary exported to: {summary_file}")
    
    return created_repos

def run_all_examples():
    """Run all example scenarios"""
    print("🚀 Running All Example Scenarios")
    print("=" * 60)
    
    examples = [
        ("Gemini Repository", example_gemini_repository),
        ("Cursor-Agent Repository", example_cursor_agent_repository),
        ("Hybrid Repository", example_hybrid_repository),
        ("Research Pipeline", example_research_pipeline),
        ("Specialized Research", example_specialized_research),
        ("Repository Management", example_repository_management),
        ("Workflow Automation", example_workflow_automation)
    ]
    
    results = {}
    
    for name, example_func in examples:
        try:
            print(f"\n{'='*20} {name} {'='*20}")
            result = example_func()
            results[name] = "Success"
        except Exception as e:
            print(f"Error in {name}: {e}")
            results[name] = f"Error: {e}"
    
    print("\n" + "="*60)
    print("EXAMPLE EXECUTION SUMMARY")
    print("="*60)
    
    for name, status in results.items():
        print(f"{name}: {status}")
    
    return results

if __name__ == "__main__":
    print("Multi-Agent Research Repository Examples")
    print("=" * 50)
    
    print("\nChoose an option:")
    print("1. Run all examples")
    print("2. Gemini Repository example")
    print("3. Cursor-Agent Repository example")
    print("4. Hybrid Repository example")
    print("5. Research Pipeline example")
    print("6. Specialized Research example")
    print("7. Repository Management example")
    print("8. Workflow Automation example")
    
    choice = input("\nEnter choice (1-8): ").strip()
    
    if choice == '1':
        run_all_examples()
    elif choice == '2':
        example_gemini_repository()
    elif choice == '3':
        example_cursor_agent_repository()
    elif choice == '4':
        example_hybrid_repository()
    elif choice == '5':
        example_research_pipeline()
    elif choice == '6':
        example_specialized_research()
    elif choice == '7':
        example_repository_management()
    elif choice == '8':
        example_workflow_automation()
    else:
        print("Invalid choice.")