"""
Example usage scenarios for the Multi-Agent Research Framework
"""

from research_agents import ResearchCrew
from research_workflows import ResearchWorkflows
from research_tools import ResearchTools
import json

def example_technology_research():
    """Example: Technology trend analysis"""
    print("🔬 Example: Technology Trend Analysis")
    print("=" * 50)
    
    workflows = ResearchWorkflows()
    
    # Research AI in healthcare
    result = workflows.technology_trend_analysis(
        technology="Artificial Intelligence in Healthcare",
        timeframe="3 years"
    )
    
    print("Research completed!")
    print(f"Status: {result['status']}")
    if result['status'] == 'completed':
        print("Result preview:", str(result['result'])[:200] + "...")
    
    return result

def example_market_research():
    """Example: Market research analysis"""
    print("\n📊 Example: Market Research Analysis")
    print("=" * 50)
    
    workflows = ResearchWorkflows()
    
    # Research electric vehicle market
    result = workflows.market_research_analysis(
        market="Electric Vehicles",
        region="North America"
    )
    
    print("Market research completed!")
    print(f"Status: {result['status']}")
    if result['status'] == 'completed':
        print("Result preview:", str(result['result'])[:200] + "...")
    
    return result

def example_academic_review():
    """Example: Academic literature review"""
    print("\n📚 Example: Academic Literature Review")
    print("=" * 50)
    
    workflows = ResearchWorkflows()
    
    # Review blockchain research
    result = workflows.academic_literature_review(
        topic="Blockchain Technology in Supply Chain",
        years=5
    )
    
    print("Literature review completed!")
    print(f"Status: {result['status']}")
    if result['status'] == 'completed':
        print("Result preview:", str(result['result'])[:200] + "...")
    
    return result

def example_competitive_intelligence():
    """Example: Competitive intelligence"""
    print("\n🎯 Example: Competitive Intelligence")
    print("=" * 50)
    
    workflows = ResearchWorkflows()
    
    # Research Tesla's competitive position
    result = workflows.competitive_intelligence(
        company="Tesla",
        industry="Electric Vehicles"
    )
    
    print("Competitive intelligence completed!")
    print(f"Status: {result['status']}")
    if result['status'] == 'completed':
        print("Result preview:", str(result['result'])[:200] + "...")
    
    return result

def example_industry_analysis():
    """Example: Industry analysis"""
    print("\n🏭 Example: Industry Analysis")
    print("=" * 50)
    
    workflows = ResearchWorkflows()
    
    # Analyze renewable energy industry
    result = workflows.industry_analysis(
        industry="Renewable Energy",
        region="Global"
    )
    
    print("Industry analysis completed!")
    print(f"Status: {result['status']}")
    if result['status'] == 'completed':
        print("Result preview:", str(result['result'])[:200] + "...")
    
    return result

def example_custom_research():
    """Example: Custom research with specific parameters"""
    print("\n🔍 Example: Custom Research")
    print("=" * 50)
    
    crew = ResearchCrew()
    
    # Custom research on quantum computing
    result = crew.conduct_research(
        topic="Quantum Computing Applications in Finance",
        scope="comprehensive",
        include_review=True
    )
    
    print("Custom research completed!")
    print("Result preview:", str(result)[:200] + "...")
    
    return result

def example_research_tools():
    """Example: Using research tools directly"""
    print("\n🛠️ Example: Research Tools")
    print("=" * 50)
    
    tools = ResearchTools()
    
    # Search academic databases
    query = "machine learning supply chain optimization"
    print(f"Searching academic databases for: {query}")
    
    results = tools.search_academic_databases(query)
    print("Search results:", json.dumps(results, indent=2)[:300] + "...")
    
    # Generate summary
    summary = tools.generate_research_summary(results)
    print("\nGenerated summary:")
    print(summary[:300] + "...")
    
    return results

def run_all_examples():
    """Run all example scenarios"""
    print("🚀 Running All Example Scenarios")
    print("=" * 60)
    
    examples = [
        ("Technology Research", example_technology_research),
        ("Market Research", example_market_research),
        ("Academic Review", example_academic_review),
        ("Competitive Intelligence", example_competitive_intelligence),
        ("Industry Analysis", example_industry_analysis),
        ("Custom Research", example_custom_research),
        ("Research Tools", example_research_tools)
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

def demo_research_scenarios():
    """Demo different research scenarios"""
    print("🎭 Research Scenario Demonstrations")
    print("=" * 50)
    
    scenarios = [
        {
            "name": "Startup Market Entry",
            "description": "Research market opportunities for a new AI startup",
            "workflow": "market_research_analysis",
            "params": {"market": "AI-powered Customer Service", "region": "North America"}
        },
        {
            "name": "Technology Investment Decision",
            "description": "Analyze investment opportunities in emerging technologies",
            "workflow": "technology_trend_analysis",
            "params": {"technology": "Edge Computing", "timeframe": "2 years"}
        },
        {
            "name": "Academic Research Project",
            "description": "Conduct literature review for academic research",
            "workflow": "academic_literature_review",
            "params": {"topic": "Natural Language Processing in Healthcare", "years": 3}
        },
        {
            "name": "Competitive Analysis",
            "description": "Analyze competitor strategies and positioning",
            "workflow": "competitive_intelligence",
            "params": {"company": "OpenAI", "industry": "Artificial Intelligence"}
        },
        {
            "name": "Industry Overview",
            "description": "Get comprehensive industry insights",
            "workflow": "industry_analysis",
            "params": {"industry": "Cybersecurity", "region": "Global"}
        }
    ]
    
    print("Available Research Scenarios:")
    for i, scenario in enumerate(scenarios, 1):
        print(f"{i}. {scenario['name']}")
        print(f"   {scenario['description']}")
        print(f"   Workflow: {scenario['workflow']}")
        print()
    
    return scenarios

if __name__ == "__main__":
    print("Multi-Agent Research Framework - Examples")
    print("=" * 50)
    
    print("\nChoose an option:")
    print("1. Run all examples")
    print("2. Show research scenarios")
    print("3. Run specific example")
    
    choice = input("\nEnter choice (1-3): ").strip()
    
    if choice == '1':
        run_all_examples()
    elif choice == '2':
        demo_research_scenarios()
    elif choice == '3':
        print("\nAvailable examples:")
        print("1. Technology Research")
        print("2. Market Research")
        print("3. Academic Review")
        print("4. Competitive Intelligence")
        print("5. Industry Analysis")
        print("6. Custom Research")
        print("7. Research Tools")
        
        example_choice = input("\nEnter example number (1-7): ").strip()
        examples = [
            example_technology_research,
            example_market_research,
            example_academic_review,
            example_competitive_intelligence,
            example_industry_analysis,
            example_custom_research,
            example_research_tools
        ]
        
        if example_choice.isdigit() and 1 <= int(example_choice) <= 7:
            examples[int(example_choice) - 1]()
        else:
            print("Invalid choice.")
    else:
        print("Invalid choice.")