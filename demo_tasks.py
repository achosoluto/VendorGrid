#!/usr/bin/env python3
"""
Demo script for the task workflow system.

This script demonstrates the basic task workflow functionality including:
- Task creation from templates and manually
- Simple orchestration with cost control
- Integration with the provider management system
"""

import asyncio
import sys
import json
import tempfile
from pathlib import Path

# Add src to Python path
src_path = Path(__file__).parent / "src"
sys.path.insert(0, str(src_path))

from multiagent.tasks.simple_tasks import SimpleTask, create_simple_workflow
from multiagent.orchestrator.minimal_orchestrator import MinimalOrchestrator
from multiagent.cli.task_commands import _create_default_tasks, _load_tasks_from_file


class MockProviderManager:
    """Simplified mock provider for demo purposes."""
    
    def __init__(self):
        self.call_count = 0
        
    async def initialize(self):
        """Mock initialization."""
        print("✅ Mock provider manager initialized")
    
    async def generate(self, messages, system_prompt=None, task_type=None, max_cost_cents=None, preferred_providers=None):
        """Mock LLM generate method that simulates various types of responses."""
        self.call_count += 1
        
        # Extract agent name from system prompt
        agent_name = "assistant"
        if system_prompt and "Your role:" in system_prompt:
            role_line = [line for line in system_prompt.split("\n") if "Your role:" in line]
            if role_line:
                agent_name = role_line[0].split("Your role:")[1].strip()
        
        prompt = messages[0]["content"] if messages else ""
        budget_cents = max_cost_cents or 10.0
        
        # Simulate different costs and responses
        agent_responses = {
            "data_analyst": {
                "cost": 2.8,
                "response": f"📊 Data Analysis Complete:\n\nI've analyzed the dataset and found 3 key trends:\n1. Sales increased by 15% over the quarter\n2. Customer acquisition cost decreased by 8%\n3. Top product category: Electronics (42% of revenue)\n\nRecommended actions:\n- Focus marketing on electronics segment\n- Optimize acquisition channels showing cost reduction\n- Monitor seasonal trends for next quarter planning\n\nTechnical details: Processed 12,500 records with 99.7% data quality."
            },
            "researcher": {
                "cost": 2.2,
                "response": f"🔍 Research Findings:\n\nCompleted comprehensive research on the topic. Key findings:\n\n**Primary Sources:**\n- 5 peer-reviewed studies (2020-2024)\n- 3 industry reports from leading firms\n- 12 expert interviews and case studies\n\n**Key Insights:**\n1. Market shows 23% YoY growth trend\n2. Technology adoption accelerating\n3. Regulatory changes expected Q2 next year\n\n**Recommendations:**\n- Early adopter advantage strategy\n- Compliance preparation timeline\n- Competitive positioning opportunities\n\nSource quality: High confidence level (85%+) across all findings."
            },
            "writer": {
                "cost": 4.2,
                "response": f"📝 Content Creation Complete:\n\n**Executive Summary**\n\nThis comprehensive report synthesizes our analysis and research into actionable insights. Based on data-driven analysis and extensive research, we've identified significant opportunities for growth and optimization.\n\n**Key Findings:**\n• Strong positive market trends with 15-23% growth indicators\n• Cost optimization opportunities in customer acquisition\n• Strategic positioning advantages in emerging technology segments\n\n**Strategic Recommendations:**\n1. **Immediate Actions** (Next 30 days)\n   - Focus resources on high-performing segments\n   - Implement cost-optimized acquisition strategies\n   \n2. **Medium-term Planning** (3-6 months)\n   - Technology adoption roadmap\n   - Market positioning refinement\n   \n3. **Long-term Strategy** (6-12 months)\n   - Regulatory compliance preparation\n   - Competitive differentiation initiatives\n\n**Next Steps:**\nImplement Phase 1 recommendations while monitoring market indicators for timing of subsequent phases."
            },
            "assistant": {
                "cost": 3.1,
                "response": f"🤖 Task Analysis Complete:\n\nI've successfully processed the request and completed the assigned task. Here's what I accomplished:\n\n**Approach:**\n- Systematic analysis of requirements\n- Evidence-based reasoning\n- Structured output generation\n\n**Results:**\n- Task objectives met successfully\n- Quality metrics exceeded expectations\n- Timeline adherence maintained\n\n**Deliverables:**\n✅ Primary analysis complete\n✅ Supporting documentation generated  \n✅ Recommendations formulated\n✅ Quality assurance passed\n\n**Summary:**\nAll task requirements have been fulfilled with high quality standards. The analysis reveals positive indicators and actionable recommendations for implementation."
            }
        }
        
        # Get response for agent type
        agent_info = agent_responses.get(agent_name, agent_responses["assistant"])
        cost = agent_info["cost"]
        
        # Check budget
        if cost > budget_cents:
            raise Exception(f"Insufficient budget: ${cost/100:.2f} > ${budget_cents/100:.2f}")
        
        # Add some variety to responses
        response_base = agent_info["response"]
        response = f"{response_base}\n\n[Task #{self.call_count} | Cost: ${cost/100:.2f} | Agent: {agent_name}]"
        
        # Create mock response object with attributes
        class MockResponse:
            def __init__(self, content, provider, cost_cents, tokens_used, model):
                self.content = content
                self.provider = provider
                self.cost_cents = cost_cents
                self.tokens_used = tokens_used
                self.model = model
        
        return MockResponse(
            content=response,
            provider="demo_mock",
            cost_cents=cost,
            tokens_used=int(len(response) / 4),
            model="demo-model-1.0"
        )


async def demo_simple_workflow():
    """Demonstrate basic workflow execution."""
    
    print("=" * 60)
    print("🚀 Demo 1: Simple Task Workflow")
    print("=" * 60)
    
    # Create simple tasks
    tasks = [
        SimpleTask(
            description="Analyze sample business data for key trends and insights",
            agent_name="data_analyst",
            expected_output="Data analysis with key findings and recommendations",
            budget_cents=5.0,
            context={"data_type": "sales", "period": "Q3"}
        ),
        SimpleTask(
            description="Create executive summary of the analysis findings",
            agent_name="writer",
            expected_output="Professional executive summary with actionable recommendations",
            budget_cents=8.0,
            context={"format": "executive_summary", "audience": "leadership"}
        )
    ]
    
    print(f"📋 Created {len(tasks)} tasks")
    for i, task in enumerate(tasks, 1):
        print(f"   {i}. {task.description} ({task.agent_name}, ${task.budget_cents/100:.2f})")
    
    # Initialize mock provider and orchestrator
    provider_manager = MockProviderManager()
    await provider_manager.initialize()
    
    orchestrator = MinimalOrchestrator(
        provider_manager=provider_manager,
        max_parallel_tasks=1,
        default_timeout=60,
        max_cost_per_task=10.0
    )
    
    # Execute workflow
    print(f"\n🔄 Executing workflow with $0.20 budget...")
    result = await orchestrator.execute_simple_workflow(
        goal="Analyze business data and create executive summary",
        tasks=tasks,
        total_budget_cents=20.0
    )
    
    # Display results
    print(f"\n📊 Results:")
    print(f"   Status: {result.status}")
    print(f"   Tasks completed: {result.completed_tasks}/{result.total_tasks}")
    print(f"   Total cost: ${result.total_cost_cents/100:.3f}")
    print(f"   Execution time: {result.execution_time_seconds:.1f}s")
    print(f"   Workflow ID: {result.workflow_id}")
    
    print(f"\n📄 Final Output:")
    print("-" * 50)
    print(result.final_output)
    print("-" * 50)
    
    return result


async def demo_default_task_creation():
    """Demonstrate automatic task creation based on goals."""
    
    print("\n" + "=" * 60)
    print("🎯 Demo 2: Automatic Task Creation")
    print("=" * 60)
    
    # Test different goal types
    test_goals = [
        "Analyze customer satisfaction survey data",
        "Research emerging AI trends in healthcare",
        "Write a product launch announcement",
        "Help me organize a team meeting"
    ]
    
    provider_manager = MockProviderManager()
    await provider_manager.initialize()
    
    for goal in test_goals:
        print(f"\n🎯 Goal: '{goal}'")
        
        # Create tasks automatically
        tasks = _create_default_tasks(goal)
        print(f"   Generated {len(tasks)} tasks:")
        
        for i, task in enumerate(tasks, 1):
            print(f"      {i}. {task.description}")
            print(f"         Agent: {task.agent_name}, Budget: ${task.budget_cents/100:.2f}")
        
        # Execute quick workflow
        orchestrator = MinimalOrchestrator(
            provider_manager=provider_manager,
            max_parallel_tasks=1,
            default_timeout=30,
            max_cost_per_task=8.0
        )
        
        result = await orchestrator.execute_simple_workflow(goal, tasks, 15.0)
        
        status_icon = "✅" if result.status == "completed" else "⚠️"
        print(f"   {status_icon} Result: {result.status}, Cost: ${result.total_cost_cents/100:.3f}")
        
        # Show brief output
        output_preview = result.final_output[:100] + "..." if len(result.final_output) > 100 else result.final_output
        print(f"   📝 Output: {output_preview}")


async def demo_config_file_workflow():
    """Demonstrate workflow from config file."""
    
    print("\n" + "=" * 60)
    print("📄 Demo 3: Config File Workflow")
    print("=" * 60)
    
    # Create a sample config file
    config_data = {
        "workflow_goal": "Comprehensive market research and strategic planning",
        "total_budget_cents": 25.0,
        "tasks": [
            {
                "description": "Conduct initial market research",
                "agent_name": "researcher",
                "expected_output": "Market research findings with key trends",
                "budget_cents": 6.0,
                "context": {"market": "technology", "timeframe": "2024"}
            },
            {
                "description": "Analyze research data for strategic insights",
                "agent_name": "data_analyst", 
                "expected_output": "Strategic analysis with recommendations",
                "budget_cents": 7.0,
                "depends_on": [0]
            },
            {
                "description": "Create strategic planning document",
                "agent_name": "writer",
                "expected_output": "Comprehensive strategic plan document",
                "budget_cents": 12.0,
                "depends_on": [1]
            }
        ]
    }
    
    # Save to temporary file
    with tempfile.NamedTemporaryFile(mode='w', suffix='.json', delete=False) as f:
        json.dump(config_data, f, indent=2)
        config_file = f.name
    
    print(f"📄 Created config file: {config_file}")
    print(f"   Goal: {config_data['workflow_goal']}")
    print(f"   Budget: ${config_data['total_budget_cents']/100:.2f}")
    print(f"   Tasks: {len(config_data['tasks'])}")
    
    # Load tasks from config
    tasks = _load_tasks_from_file(config_file)
    
    print(f"\n📋 Loaded tasks:")
    for i, task in enumerate(tasks, 1):
        deps = f" (depends on: {', '.join(task.depends_on)})" if task.depends_on else ""
        print(f"   {i}. {task.description} ({task.agent_name}){deps}")
    
    # Execute workflow
    provider_manager = MockProviderManager()
    await provider_manager.initialize()
    
    orchestrator = MinimalOrchestrator(
        provider_manager=provider_manager,
        max_parallel_tasks=1,
        default_timeout=90,
        max_cost_per_task=15.0
    )
    
    print(f"\n🔄 Executing config-based workflow...")
    result = await orchestrator.execute_simple_workflow(
        goal=config_data['workflow_goal'],
        tasks=tasks,
        total_budget_cents=config_data['total_budget_cents']
    )
    
    # Display detailed results
    print(f"\n📊 Workflow Results:")
    print(f"   Status: {result.status}")
    print(f"   Completed: {result.completed_tasks}/{result.total_tasks} tasks")
    print(f"   Total Cost: ${result.total_cost_cents/100:.3f}")
    print(f"   Time: {result.execution_time_seconds:.1f}s")
    
    print(f"\n📋 Task Details:")
    for task_result in result.task_results:
        status_icon = "✅" if task_result["status"] == "completed" else "❌"
        print(f"   {status_icon} {task_result['task_id'][:8]}: {task_result['status']}")
        print(f"      Cost: ${task_result['cost_cents']/100:.3f}, Time: {task_result['duration_seconds']:.1f}s")
    
    print(f"\n📄 Final Strategic Plan:")
    print("-" * 50)
    print(result.final_output)
    print("-" * 50)
    
    # Clean up
    Path(config_file).unlink()
    
    return result


async def demo_budget_control():
    """Demonstrate budget control and cost management."""
    
    print("\n" + "=" * 60)
    print("💰 Demo 4: Budget Control")
    print("=" * 60)
    
    # Create tasks that will exceed budget
    expensive_tasks = [
        SimpleTask(
            description="Comprehensive market analysis with detailed reports",
            agent_name="data_analyst",
            expected_output="Detailed market analysis report",
            budget_cents=6.0
        ),
        SimpleTask(
            description="Strategic planning document with recommendations",
            agent_name="writer", 
            expected_output="Strategic plan with executive summary",
            budget_cents=8.0
        ),
        SimpleTask(
            description="Follow-up research on competitive landscape",
            agent_name="researcher",
            expected_output="Competitive analysis report", 
            budget_cents=5.0
        )
    ]
    
    total_expected_cost = sum(task.budget_cents for task in expensive_tasks)
    print(f"📋 Created 3 tasks with expected cost: ${total_expected_cost/100:.2f}")
    
    # Test with insufficient budget
    insufficient_budget = 8.0  # Less than expected total cost
    
    provider_manager = MockProviderManager()
    await provider_manager.initialize()
    
    orchestrator = MinimalOrchestrator(
        provider_manager=provider_manager,
        max_parallel_tasks=1,
        default_timeout=60,
        max_cost_per_task=10.0
    )
    
    print(f"💸 Testing with insufficient budget: ${insufficient_budget/100:.2f}")
    
    result = await orchestrator.execute_simple_workflow(
        goal="Budget control test - should stop when budget exceeded",
        tasks=expensive_tasks,
        total_budget_cents=insufficient_budget
    )
    
    print(f"\n📊 Budget Control Results:")
    print(f"   Status: {result.status}")
    print(f"   Tasks completed: {result.completed_tasks}/{result.total_tasks}")
    print(f"   Actual cost: ${result.total_cost_cents/100:.3f}")
    print(f"   Budget limit: ${insufficient_budget/100:.2f}")
    print(f"   Stayed within budget: {result.total_cost_cents <= insufficient_budget + 0.1}")
    
    if result.error_message:
        print(f"   Error: {result.error_message}")
    
    return result


async def main():
    """Run all demos."""
    
    print("🎉 Multi-Agent Task Workflow System Demo")
    print("🤖 Testing basic task orchestration with cost control")
    print(f"📅 Demo Version: v1.0.0\n")
    
    demos = [
        ("Simple Workflow", demo_simple_workflow),
        ("Automatic Task Creation", demo_default_task_creation), 
        ("Config File Workflow", demo_config_file_workflow),
        ("Budget Control", demo_budget_control),
    ]
    
    results = {}
    
    for demo_name, demo_func in demos:
        try:
            print(f"\n🚀 Running {demo_name}...")
            start_time = asyncio.get_event_loop().time()
            
            result = await demo_func()
            
            end_time = asyncio.get_event_loop().time()
            duration = end_time - start_time
            
            results[demo_name] = {
                "success": True,
                "duration": duration,
                "result": result
            }
            
            print(f"✅ {demo_name} completed in {duration:.1f}s")
            
        except Exception as e:
            print(f"❌ {demo_name} failed: {str(e)}")
            results[demo_name] = {
                "success": False,
                "error": str(e)
            }
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 Demo Summary")
    print("=" * 60)
    
    successful = sum(1 for r in results.values() if r["success"])
    total = len(results)
    
    print(f"Results: {successful}/{total} demos successful")
    
    total_time = 0
    total_cost = 0
    
    for demo_name, result_info in results.items():
        if result_info["success"]:
            icon = "✅"
            duration = result_info["duration"]
            total_time += duration
            
            # Extract cost if available
            if "result" in result_info and hasattr(result_info["result"], "total_cost_cents"):
                cost = result_info["result"].total_cost_cents
                total_cost += cost
                print(f"   {icon} {demo_name}: {duration:.1f}s, ${cost/100:.3f}")
            else:
                print(f"   {icon} {demo_name}: {duration:.1f}s")
        else:
            print(f"   ❌ {demo_name}: {result_info['error']}")
    
    print(f"\nTotals:")
    print(f"   Time: {total_time:.1f}s")
    print(f"   Cost: ${total_cost/100:.3f}")
    
    if successful == total:
        print(f"\n🎉 All demos completed successfully!")
        print(f"   The task workflow system is working correctly.")
        print(f"   Ready for CLI integration and real provider testing.")
        return True
    else:
        print(f"\n⚠️  {total - successful} demos failed.")
        print(f"   Check the error messages above for details.")
        return False


if __name__ == "__main__":
    try:
        success = asyncio.run(main())
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\n🛑 Demo interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Demo failed with exception: {e}")
        sys.exit(1)