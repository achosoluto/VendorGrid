"""
Predefined research workflows for common research scenarios
"""

from research_agents import ResearchCrew
from research_tools import ResearchTools
from typing import List, Dict, Any
import json

class ResearchWorkflows:
    """Collection of predefined research workflows"""
    
    def __init__(self, model_name="gpt-4o-mini"):
        self.crew = ResearchCrew(model_name)
        self.tools = ResearchTools()
    
    def technology_trend_analysis(self, technology: str, timeframe: str = "2 years") -> Dict[str, Any]:
        """Analyze technology trends and market adoption"""
        
        # Add technology specialist
        self.crew.add_domain_specialist("Technology")
        
        # Create specialized tasks
        tasks = [
            {
                "description": f"""
                Research the current state and trends of {technology} technology over the last {timeframe}.
                
                Focus on:
                1. Current market adoption rates
                2. Key players and companies
                3. Recent technological breakthroughs
                4. Market size and growth projections
                5. Regulatory landscape
                6. Challenges and barriers to adoption
                """,
                "agent": "technology_specialist"
            },
            {
                "description": f"""
                Analyze the competitive landscape and market dynamics for {technology}.
                
                Include:
                1. Competitive analysis of major players
                2. Market share distribution
                3. Pricing trends and models
                4. Investment and funding patterns
                5. Strategic partnerships and alliances
                """,
                "agent": "analyst"
            },
            {
                "description": f"""
                Synthesize findings into a comprehensive technology trend report for {technology}.
                
                Structure:
                1. Executive Summary
                2. Technology Overview
                3. Market Analysis
                4. Competitive Landscape
                5. Future Outlook and Predictions
                6. Strategic Recommendations
                """,
                "agent": "writer"
            }
        ]
        
        return self._execute_workflow(tasks, f"Technology Trend Analysis: {technology}")
    
    def market_research_analysis(self, market: str, region: str = "global") -> Dict[str, Any]:
        """Conduct comprehensive market research"""
        
        # Add market research specialist
        self.crew.add_domain_specialist("Market Research")
        
        tasks = [
            {
                "description": f"""
                Conduct comprehensive market research for {market} in {region}.
                
                Research Areas:
                1. Market size and growth rate
                2. Key market segments
                3. Customer demographics and behavior
                4. Market drivers and restraints
                5. Regional variations and trends
                6. Economic factors affecting the market
                """,
                "agent": "market_research_specialist"
            },
            {
                "description": f"""
                Analyze competitive dynamics and market positioning in {market}.
                
                Analysis Focus:
                1. Market leaders and their strategies
                2. Competitive advantages and differentiators
                3. Market entry barriers
                4. Pricing strategies and models
                5. Distribution channels
                6. Customer acquisition strategies
                """,
                "agent": "analyst"
            },
            {
                "description": f"""
                Create a comprehensive market research report for {market}.
                
                Report Structure:
                1. Market Overview and Executive Summary
                2. Market Size and Growth Analysis
                3. Market Segmentation
                4. Competitive Analysis
                5. Customer Analysis
                6. Market Opportunities and Threats
                7. Strategic Recommendations
                """,
                "agent": "writer"
            }
        ]
        
        return self._execute_workflow(tasks, f"Market Research: {market} in {region}")
    
    def academic_literature_review(self, topic: str, years: int = 5) -> Dict[str, Any]:
        """Conduct systematic academic literature review"""
        
        # Add academic research specialist
        self.crew.add_domain_specialist("Academic Research")
        
        tasks = [
            {
                "description": f"""
                Conduct a systematic literature review on {topic} for the last {years} years.
                
                Search Strategy:
                1. Search academic databases (arXiv, PubMed, Google Scholar)
                2. Use relevant keywords and search terms
                3. Focus on peer-reviewed publications
                4. Include recent conference papers
                5. Identify key researchers and institutions
                6. Note research gaps and limitations
                """,
                "agent": "academic_research_specialist"
            },
            {
                "description": f"""
                Analyze and synthesize the academic literature on {topic}.
                
                Analysis Focus:
                1. Identify major research themes and trends
                2. Analyze methodological approaches
                3. Compare findings across studies
                4. Identify consensus and controversies
                5. Map research evolution over time
                6. Identify future research directions
                """,
                "agent": "analyst"
            },
            {
                "description": f"""
                Create a comprehensive literature review report on {topic}.
                
                Report Structure:
                1. Introduction and Research Questions
                2. Methodology and Search Strategy
                3. Literature Analysis and Synthesis
                4. Key Findings and Themes
                5. Research Gaps and Limitations
                6. Future Research Directions
                7. Conclusions and Implications
                """,
                "agent": "writer"
            }
        ]
        
        return self._execute_workflow(tasks, f"Academic Literature Review: {topic}")
    
    def competitive_intelligence(self, company: str, industry: str) -> Dict[str, Any]:
        """Gather competitive intelligence on a company"""
        
        # Add competitive intelligence specialist
        self.crew.add_domain_specialist("Competitive Intelligence")
        
        tasks = [
            {
                "description": f"""
                Gather comprehensive intelligence on {company} in the {industry} industry.
                
                Intelligence Areas:
                1. Company overview and business model
                2. Financial performance and metrics
                3. Product and service portfolio
                4. Market position and share
                5. Key partnerships and alliances
                6. Recent news and developments
                7. Leadership and organizational structure
                """,
                "agent": "competitive_intelligence_specialist"
            },
            {
                "description": f"""
                Analyze {company}'s competitive position and strategic moves.
                
                Analysis Focus:
                1. SWOT analysis
                2. Competitive advantages and weaknesses
                3. Strategic initiatives and investments
                4. Market positioning and differentiation
                5. Threat assessment and opportunities
                6. Future outlook and predictions
                """,
                "agent": "analyst"
            },
            {
                "description": f"""
                Create a comprehensive competitive intelligence report on {company}.
                
                Report Structure:
                1. Executive Summary
                2. Company Overview
                3. Financial Analysis
                4. Competitive Position
                5. Strategic Analysis
                6. Market Assessment
                7. Recommendations and Insights
                """,
                "agent": "writer"
            }
        ]
        
        return self._execute_workflow(tasks, f"Competitive Intelligence: {company}")
    
    def industry_analysis(self, industry: str, region: str = "global") -> Dict[str, Any]:
        """Conduct comprehensive industry analysis"""
        
        # Add industry specialist
        self.crew.add_domain_specialist("Industry Analysis")
        
        tasks = [
            {
                "description": f"""
                Conduct comprehensive analysis of the {industry} industry in {region}.
                
                Analysis Areas:
                1. Industry size and growth trends
                2. Key market segments and sub-sectors
                3. Major players and market leaders
                4. Industry value chain and ecosystem
                5. Regulatory environment and policies
                6. Technology trends and innovations
                7. Economic factors and drivers
                """,
                "agent": "industry_analysis_specialist"
            },
            {
                "description": f"""
                Analyze industry dynamics and future outlook for {industry}.
                
                Focus Areas:
                1. Industry life cycle stage
                2. Competitive intensity and rivalry
                3. Threat of new entrants
                4. Supplier and buyer power
                5. Threat of substitutes
                6. Emerging trends and disruptions
                7. Future growth prospects
                """,
                "agent": "analyst"
            },
            {
                "description": f"""
                Create a comprehensive industry analysis report for {industry}.
                
                Report Structure:
                1. Industry Overview and Executive Summary
                2. Market Size and Growth Analysis
                3. Industry Structure and Value Chain
                4. Competitive Landscape
                5. Market Dynamics and Trends
                6. Regulatory and Policy Environment
                7. Future Outlook and Predictions
                8. Strategic Implications and Recommendations
                """,
                "agent": "writer"
            }
        ]
        
        return self._execute_workflow(tasks, f"Industry Analysis: {industry}")
    
    def _execute_workflow(self, tasks: List[Dict], workflow_name: str) -> Dict[str, Any]:
        """Execute a research workflow"""
        
        # Convert task descriptions to CrewAI Task objects
        crew_tasks = []
        for task in tasks:
            agent = self.crew.agents.get(task['agent'])
            if agent:
                crew_task = {
                    'description': task['description'],
                    'agent': agent,
                    'expected_output': f"Comprehensive analysis for {workflow_name}"
                }
                crew_tasks.append(crew_task)
        
        # Execute workflow
        try:
            result = self.crew.conduct_research(
                topic=workflow_name,
                scope="comprehensive",
                include_review=True
            )
            
            return {
                'workflow_name': workflow_name,
                'status': 'completed',
                'result': result,
                'timestamp': str(datetime.now())
            }
            
        except Exception as e:
            return {
                'workflow_name': workflow_name,
                'status': 'error',
                'error': str(e),
                'timestamp': str(datetime.now())
            }

# Example usage and testing
if __name__ == "__main__":
    workflows = ResearchWorkflows()
    
    print("Available Research Workflows:")
    print("1. Technology Trend Analysis")
    print("2. Market Research Analysis")
    print("3. Academic Literature Review")
    print("4. Competitive Intelligence")
    print("5. Industry Analysis")
    
    print("\nExample usage:")
    print("workflows.technology_trend_analysis('Artificial Intelligence', '3 years')")
    print("workflows.market_research_analysis('Electric Vehicles', 'North America')")
    print("workflows.academic_literature_review('Machine Learning in Healthcare', 5)")
    print("workflows.competitive_intelligence('Tesla', 'Automotive')")
    print("workflows.industry_analysis('Renewable Energy', 'Global')")