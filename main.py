"""
Main interface for the Multi-Agent Research Framework
"""

import os
import sys
from datetime import datetime
from research_agents import ResearchCrew
from research_workflows import ResearchWorkflows
from research_tools import ResearchTools
import json

class ResearchFramework:
    """Main interface for the multi-agent research framework"""
    
    def __init__(self, model_name="gpt-4o-mini"):
        self.crew = ResearchCrew(model_name)
        self.workflows = ResearchWorkflows(model_name)
        self.tools = ResearchTools()
        
    def interactive_research(self):
        """Interactive research interface"""
        print("🔬 Multi-Agent Research Framework")
        print("=" * 50)
        
        while True:
            print("\nAvailable Options:")
            print("1. Quick Research")
            print("2. Technology Trend Analysis")
            print("3. Market Research Analysis")
            print("4. Academic Literature Review")
            print("5. Competitive Intelligence")
            print("6. Industry Analysis")
            print("7. Custom Research")
            print("8. Exit")
            
            choice = input("\nSelect an option (1-8): ").strip()
            
            if choice == '1':
                self._quick_research()
            elif choice == '2':
                self._technology_trend_analysis()
            elif choice == '3':
                self._market_research_analysis()
            elif choice == '4':
                self._academic_literature_review()
            elif choice == '5':
                self._competitive_intelligence()
            elif choice == '6':
                self._industry_analysis()
            elif choice == '7':
                self._custom_research()
            elif choice == '8':
                print("Goodbye! 👋")
                break
            else:
                print("Invalid option. Please try again.")
    
    def _quick_research(self):
        """Quick research on any topic"""
        topic = input("Enter research topic: ").strip()
        if not topic:
            print("Topic cannot be empty.")
            return
        
        print(f"\n🔍 Researching: {topic}")
        print("This may take a few minutes...")
        
        try:
            result = self.crew.conduct_research(topic)
            print("\n" + "="*50)
            print("RESEARCH RESULTS")
            print("="*50)
            print(result)
            
            # Save results
            self._save_results(topic, result)
            
        except Exception as e:
            print(f"Error during research: {e}")
    
    def _technology_trend_analysis(self):
        """Technology trend analysis workflow"""
        technology = input("Enter technology name: ").strip()
        timeframe = input("Enter timeframe (e.g., '2 years', '5 years'): ").strip() or "2 years"
        
        if not technology:
            print("Technology name cannot be empty.")
            return
        
        print(f"\n🔬 Analyzing {technology} trends over {timeframe}")
        print("This may take several minutes...")
        
        try:
            result = self.workflows.technology_trend_analysis(technology, timeframe)
            print("\n" + "="*50)
            print("TECHNOLOGY TREND ANALYSIS")
            print("="*50)
            print(result)
            
            # Save results
            self._save_results(f"{technology}_trends", result)
            
        except Exception as e:
            print(f"Error during analysis: {e}")
    
    def _market_research_analysis(self):
        """Market research analysis workflow"""
        market = input("Enter market/industry name: ").strip()
        region = input("Enter region (e.g., 'global', 'North America'): ").strip() or "global"
        
        if not market:
            print("Market name cannot be empty.")
            return
        
        print(f"\n📊 Analyzing {market} market in {region}")
        print("This may take several minutes...")
        
        try:
            result = self.workflows.market_research_analysis(market, region)
            print("\n" + "="*50)
            print("MARKET RESEARCH ANALYSIS")
            print("="*50)
            print(result)
            
            # Save results
            self._save_results(f"{market}_market_research", result)
            
        except Exception as e:
            print(f"Error during analysis: {e}")
    
    def _academic_literature_review(self):
        """Academic literature review workflow"""
        topic = input("Enter research topic: ").strip()
        years = input("Enter number of years to review (default 5): ").strip()
        years = int(years) if years.isdigit() else 5
        
        if not topic:
            print("Topic cannot be empty.")
            return
        
        print(f"\n📚 Conducting literature review on {topic} (last {years} years)")
        print("This may take several minutes...")
        
        try:
            result = self.workflows.academic_literature_review(topic, years)
            print("\n" + "="*50)
            print("ACADEMIC LITERATURE REVIEW")
            print("="*50)
            print(result)
            
            # Save results
            self._save_results(f"{topic}_literature_review", result)
            
        except Exception as e:
            print(f"Error during literature review: {e}")
    
    def _competitive_intelligence(self):
        """Competitive intelligence workflow"""
        company = input("Enter company name: ").strip()
        industry = input("Enter industry: ").strip()
        
        if not company or not industry:
            print("Company and industry names cannot be empty.")
            return
        
        print(f"\n🎯 Gathering intelligence on {company} in {industry}")
        print("This may take several minutes...")
        
        try:
            result = self.workflows.competitive_intelligence(company, industry)
            print("\n" + "="*50)
            print("COMPETITIVE INTELLIGENCE")
            print("="*50)
            print(result)
            
            # Save results
            self._save_results(f"{company}_competitive_intel", result)
            
        except Exception as e:
            print(f"Error during intelligence gathering: {e}")
    
    def _industry_analysis(self):
        """Industry analysis workflow"""
        industry = input("Enter industry name: ").strip()
        region = input("Enter region (e.g., 'global', 'North America'): ").strip() or "global"
        
        if not industry:
            print("Industry name cannot be empty.")
            return
        
        print(f"\n🏭 Analyzing {industry} industry in {region}")
        print("This may take several minutes...")
        
        try:
            result = self.workflows.industry_analysis(industry, region)
            print("\n" + "="*50)
            print("INDUSTRY ANALYSIS")
            print("="*50)
            print(result)
            
            # Save results
            self._save_results(f"{industry}_industry_analysis", result)
            
        except Exception as e:
            print(f"Error during industry analysis: {e}")
    
    def _custom_research(self):
        """Custom research with specific parameters"""
        topic = input("Enter research topic: ").strip()
        scope = input("Enter research scope (comprehensive/brief): ").strip() or "comprehensive"
        include_review = input("Include quality review? (y/n): ").strip().lower() == 'y'
        
        if not topic:
            print("Topic cannot be empty.")
            return
        
        print(f"\n🔍 Custom research: {topic}")
        print(f"Scope: {scope}, Review: {'Yes' if include_review else 'No'}")
        print("This may take several minutes...")
        
        try:
            result = self.crew.conduct_research(topic, scope, include_review)
            print("\n" + "="*50)
            print("CUSTOM RESEARCH RESULTS")
            print("="*50)
            print(result)
            
            # Save results
            self._save_results(f"custom_{topic.replace(' ', '_')}", result)
            
        except Exception as e:
            print(f"Error during custom research: {e}")
    
    def _save_results(self, topic: str, result):
        """Save research results to file"""
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"research_results_{topic}_{timestamp}.json"
        
        try:
            with open(filename, 'w', encoding='utf-8') as f:
                json.dump({
                    'topic': topic,
                    'timestamp': timestamp,
                    'result': str(result)
                }, f, indent=2, ensure_ascii=False)
            print(f"\n💾 Results saved to: {filename}")
        except Exception as e:
            print(f"Error saving results: {e}")

def main():
    """Main entry point"""
    print("Initializing Multi-Agent Research Framework...")
    
    # Check for API key
    if not os.getenv('OPENAI_API_KEY'):
        print("⚠️  Warning: OPENAI_API_KEY not found in environment variables.")
        print("Please set your OpenAI API key in the .env file or environment variables.")
        print("You can copy .env.example to .env and add your API key.")
        return
    
    try:
        framework = ResearchFramework()
        framework.interactive_research()
    except Exception as e:
        print(f"Error initializing framework: {e}")
        print("Please check your configuration and try again.")

if __name__ == "__main__":
    main()