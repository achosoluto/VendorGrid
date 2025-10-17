"""
Multi-Agent Research Framework using CrewAI
Specialized agents for comprehensive research workflows
"""

from crewai import Agent, Task, Crew, Process
from crewai_tools import SerperDevTool, WebsiteSearchTool, FileReadTool
from langchain_openai import ChatOpenAI
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class ResearchAgents:
    """Factory class for creating specialized research agents"""
    
    def __init__(self, model_name="gpt-4o-mini", temperature=0.1):
        self.llm = ChatOpenAI(model=model_name, temperature=temperature)
        self.tools = self._initialize_tools()
    
    def _initialize_tools(self):
        """Initialize research tools"""
        return [
            SerperDevTool(),  # Web search
            WebsiteSearchTool(),  # Website content extraction
            FileReadTool(),  # Document reading
        ]
    
    def create_researcher_agent(self):
        """Primary research agent - gathers and synthesizes information"""
        return Agent(
            role="Senior Research Analyst",
            goal="Conduct comprehensive research on assigned topics, gathering accurate and relevant information from multiple sources",
            backstory="""You are an experienced research analyst with expertise in information gathering, 
            source verification, and data synthesis. You excel at finding reliable sources, 
            cross-referencing information, and identifying key insights from complex topics.""",
            tools=self.tools,
            verbose=True,
            allow_delegation=False,
            llm=self.llm
        )
    
    def create_analyst_agent(self):
        """Data analysis agent - processes and analyzes research data"""
        return Agent(
            role="Data Analysis Specialist",
            goal="Analyze research data, identify patterns, trends, and provide data-driven insights",
            backstory="""You are a skilled data analyst with expertise in statistical analysis, 
            trend identification, and data visualization. You excel at transforming raw research data 
            into meaningful insights and actionable recommendations.""",
            tools=self.tools,
            verbose=True,
            allow_delegation=False,
            llm=self.llm
        )
    
    def create_writer_agent(self):
        """Content creation agent - structures and writes research outputs"""
        return Agent(
            role="Technical Writer",
            goal="Create well-structured, comprehensive research reports and documentation",
            backstory="""You are a professional technical writer with expertise in creating clear, 
            comprehensive research reports. You excel at organizing complex information into 
            logical structures and presenting findings in an accessible format.""",
            tools=self.tools,
            verbose=True,
            allow_delegation=False,
            llm=self.llm
        )
    
    def create_reviewer_agent(self):
        """Quality assurance agent - reviews and validates research outputs"""
        return Agent(
            role="Research Quality Reviewer",
            goal="Review research outputs for accuracy, completeness, and quality standards",
            backstory="""You are a meticulous quality assurance specialist with expertise in 
            research methodology and fact-checking. You ensure all research outputs meet high 
            standards of accuracy, completeness, and professional quality.""",
            tools=self.tools,
            verbose=True,
            allow_delegation=False,
            llm=self.llm
        )
    
    def create_specialist_agent(self, domain):
        """Create a domain-specific research agent"""
        return Agent(
            role=f"{domain} Research Specialist",
            goal=f"Provide specialized expertise and insights in {domain} research",
            backstory=f"""You are a subject matter expert in {domain} with deep knowledge and 
            experience in this field. You provide specialized insights and ensure research 
            accuracy within your domain of expertise.""",
            tools=self.tools,
            verbose=True,
            allow_delegation=False,
            llm=self.llm
        )

class ResearchTasks:
    """Factory class for creating research tasks"""
    
    def __init__(self, agents):
        self.agents = agents
    
    def create_initial_research_task(self, topic, scope="comprehensive"):
        """Create initial research task"""
        return Task(
            description=f"""
            Conduct comprehensive research on: {topic}
            
            Research Scope: {scope}
            
            Requirements:
            1. Gather information from at least 5 different reliable sources
            2. Focus on recent developments (last 2 years)
            3. Include both quantitative and qualitative data
            4. Identify key stakeholders, trends, and challenges
            5. Note any conflicting information or gaps in data
            
            Deliverables:
            - Summary of key findings
            - Source citations
            - Identified trends and patterns
            - Areas requiring further investigation
            """,
            agent=self.agents['researcher'],
            expected_output="Comprehensive research summary with sources and key findings"
        )
    
    def create_analysis_task(self, research_data):
        """Create data analysis task"""
        return Task(
            description=f"""
            Analyze the following research data and provide insights:
            
            {research_data}
            
            Analysis Requirements:
            1. Identify key patterns and trends
            2. Perform comparative analysis where applicable
            3. Highlight significant findings
            4. Identify correlations and relationships
            5. Assess data quality and reliability
            6. Provide statistical insights where possible
            
            Deliverables:
            - Trend analysis report
            - Key insights and findings
            - Data quality assessment
            - Recommendations for further research
            """,
            agent=self.agents['analyst'],
            expected_output="Detailed analysis report with insights and recommendations"
        )
    
    def create_synthesis_task(self, research_data, analysis_data):
        """Create synthesis task"""
        return Task(
            description=f"""
            Synthesize the research and analysis into a comprehensive report:
            
            Research Data: {research_data}
            Analysis Data: {analysis_data}
            
            Synthesis Requirements:
            1. Create a logical structure for the final report
            2. Integrate research findings with analysis insights
            3. Develop clear conclusions and recommendations
            4. Ensure consistency and flow throughout
            5. Include executive summary
            6. Add appropriate citations and references
            
            Deliverables:
            - Executive summary
            - Detailed findings section
            - Analysis and insights
            - Conclusions and recommendations
            - References and citations
            """,
            agent=self.agents['writer'],
            expected_output="Comprehensive research report with executive summary and recommendations"
        )
    
    def create_review_task(self, report_content):
        """Create quality review task"""
        return Task(
            description=f"""
            Review the following research report for quality and accuracy:
            
            {report_content}
            
            Review Criteria:
            1. Accuracy of information and claims
            2. Completeness of coverage
            3. Logical flow and structure
            4. Quality of analysis and insights
            5. Proper citations and references
            6. Clarity and readability
            7. Professional presentation
            
            Deliverables:
            - Quality assessment report
            - Specific recommendations for improvement
            - Accuracy verification notes
            - Final approval or revision requirements
            """,
            agent=self.agents['reviewer'],
            expected_output="Quality review report with recommendations for improvement"
        )

class ResearchCrew:
    """Main research crew orchestrator"""
    
    def __init__(self, model_name="gpt-4o-mini", temperature=0.1):
        self.agent_factory = ResearchAgents(model_name, temperature)
        self.agents = self._create_agents()
        self.task_factory = ResearchTasks(self.agents)
    
    def _create_agents(self):
        """Create all research agents"""
        return {
            'researcher': self.agent_factory.create_researcher_agent(),
            'analyst': self.agent_factory.create_analyst_agent(),
            'writer': self.agent_factory.create_writer_agent(),
            'reviewer': self.agent_factory.create_reviewer_agent()
        }
    
    def add_domain_specialist(self, domain):
        """Add a domain-specific specialist agent"""
        specialist = self.agent_factory.create_specialist_agent(domain)
        self.agents[f'{domain.lower()}_specialist'] = specialist
        return specialist
    
    def conduct_research(self, topic, scope="comprehensive", include_review=True):
        """Conduct comprehensive research on a topic"""
        
        # Create research tasks
        tasks = [
            self.task_factory.create_initial_research_task(topic, scope),
            self.task_factory.create_analysis_task("{{1}}"),  # Reference previous task output
            self.task_factory.create_synthesis_task("{{1}}", "{{2}}"),  # Reference previous outputs
        ]
        
        # Add review task if requested
        if include_review:
            tasks.append(self.task_factory.create_review_task("{{3}}"))
        
        # Create and run crew
        crew = Crew(
            agents=list(self.agents.values()),
            tasks=tasks,
            process=Process.sequential,
            verbose=True
        )
        
        result = crew.kickoff()
        return result
    
    def conduct_specialized_research(self, topic, domain, scope="comprehensive"):
        """Conduct research with domain specialist"""
        
        # Add domain specialist if not already present
        if f'{domain.lower()}_specialist' not in self.agents:
            self.add_domain_specialist(domain)
        
        # Create specialized research task
        specialist_task = Task(
            description=f"""
            Conduct specialized research on {topic} from a {domain} perspective.
            
            Focus on:
            1. Domain-specific insights and implications
            2. Industry best practices and standards
            3. Regulatory considerations
            4. Technical requirements and constraints
            5. Market dynamics and competitive landscape
            
            Provide expert analysis and recommendations specific to {domain}.
            """,
            agent=self.agents[f'{domain.lower()}_specialist'],
            expected_output=f"Specialized {domain} research report with expert insights"
        )
        
        # Create standard tasks
        tasks = [
            self.task_factory.create_initial_research_task(topic, scope),
            specialist_task,
            self.task_factory.create_analysis_task("{{1}} and {{2}}"),
            self.task_factory.create_synthesis_task("{{1}} and {{2}}", "{{3}}"),
            self.task_factory.create_review_task("{{4}}")
        ]
        
        # Create and run crew
        crew = Crew(
            agents=list(self.agents.values()),
            tasks=tasks,
            process=Process.sequential,
            verbose=True
        )
        
        result = crew.kickoff()
        return result

# Example usage and testing
if __name__ == "__main__":
    # Initialize research crew
    research_crew = ResearchCrew()
    
    # Example research topics
    example_topics = [
        "Artificial Intelligence in Supply Chain Management",
        "Sustainable Energy Technologies",
        "Quantum Computing Applications",
        "Blockchain in Healthcare"
    ]
    
    print("Multi-Agent Research Framework Initialized!")
    print("Available agents:", list(research_crew.agents.keys()))
    print("\nExample research topics:")
    for i, topic in enumerate(example_topics, 1):
        print(f"{i}. {topic}")
    
    print("\nTo conduct research, use:")
    print("research_crew.conduct_research('your_topic_here')")
    print("research_crew.conduct_specialized_research('your_topic', 'domain')")