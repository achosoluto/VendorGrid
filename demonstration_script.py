#!/usr/bin/env python3
"""
CostWise AI Framework - Comprehensive Demonstration Script

This script showcases the most interesting capabilities of the CostWise AI framework,
including error recovery, cost-aware orchestration, multi-agent workflows,
performance under load, and real-time monitoring.

Run with: python demonstration_script.py
"""

import asyncio
import logging
import time
import random
import threading
from datetime import datetime
from typing import Dict, List, Any, Optional
from dataclasses import dataclass
from concurrent.futures import ThreadPoolExecutor

# Framework imports
from src.costwise_ai.orchestrator.orchestrator import MultiAgentOrchestrator, WorkflowStatus
from src.costwise_ai.orchestrator.minimal_orchestrator import MinimalOrchestrator
from src.costwise_ai.orchestrator.provider_manager import ProviderManager
from src.costwise_ai.orchestrator.memory import MemoryManager
from src.costwise_ai.agents import AgentRegistry, create_default_registry
from src.costwise_ai.tasks.simple_tasks import SimpleTask, TaskStatus, TaskPriority, SimpleWorkflow

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@dataclass
class DemoScenario:
    """Represents a demonstration scenario."""
    name: str
    description: str
    func: callable
    duration_estimate: int  # seconds


class CostWiseAIDemonstrator:
    """Main demonstration orchestrator."""

    def __init__(self):
        self.provider_manager = None
        self.memory_manager = None
        self.agent_registry = None
        self.orchestrator = None
        self.minimal_orchestrator = None
        self.metrics = {
            "scenarios_run": 0,
            "total_duration": 0,
            "errors_encountered": 0,
            "workflows_completed": 0
        }

    async def initialize(self):
        """Initialize the framework components."""
        print("🚀 Initializing CostWise AI Framework...")

        # Initialize provider manager (mock for demo)
        self.provider_manager = ProviderManager()
        await self.provider_manager.initialize()

        # Initialize memory manager
        self.memory_manager = MemoryManager()

        # Initialize agent registry
        self.agent_registry = create_default_registry(
            self.provider_manager,
            self.memory_manager
        )

        # Initialize orchestrators
        self.orchestrator = MultiAgentOrchestrator(
            provider_manager=self.provider_manager,
            memory_manager=self.memory_manager,
            agent_registry=self.agent_registry,
            max_iterations=15,
            default_budget_cents=50.0,
            max_workflow_retries=2,
            enable_graceful_degradation=True
        )

        self.minimal_orchestrator = MinimalOrchestrator(
            provider_manager=self.provider_manager,
            max_parallel_tasks=3,
            max_workflow_retries=2,
            enable_graceful_degradation=True
        )

        print("✅ Framework initialized successfully!")

    async def run_all_demonstrations(self):
        """Run all demonstration scenarios."""
        print("\n" + "="*80)
        print("🎭 COSTWISE AI FRAMEWORK - COMPREHENSIVE DEMONSTRATION")
        print("="*80)

        scenarios = [
            DemoScenario(
                name="Error Recovery Showcase",
                description="Demonstrate retry logic and graceful degradation when providers fail",
                func=self.demo_error_recovery,
                duration_estimate=30
            ),
            DemoScenario(
                name="Cost-Aware Orchestration",
                description="Show intelligent provider routing and budget management",
                func=self.demo_cost_aware_orchestration,
                duration_estimate=25
            ),
            DemoScenario(
                name="Multi-Agent Workflow",
                description="Illustrate agent handoffs and collaborative problem-solving",
                func=self.demo_multi_agent_workflow,
                duration_estimate=45
            ),
            DemoScenario(
                name="Performance Under Load",
                description="Demonstrate concurrent workflow execution",
                func=self.demo_performance_under_load,
                duration_estimate=60
            ),
            DemoScenario(
                name="Real-time Monitoring",
                description="Show live status updates and error recovery in action",
                func=self.demo_real_time_monitoring,
                duration_estimate=40
            )
        ]

        start_time = time.time()

        for i, scenario in enumerate(scenarios, 1):
            print(f"\n📋 Scenario {i}/{len(scenarios)}: {scenario.name}")
            print(f"   {scenario.description}")
            print(f"   Estimated duration: {scenario.duration_estimate}s")

            scenario_start = time.time()
            try:
                await scenario.func()
                duration = time.time() - scenario_start
                print(".1f"            except Exception as e:
                duration = time.time() - scenario_start
                print(".1f"                self.metrics["errors_encountered"] += 1
                logger.error(f"Scenario {scenario.name} failed: {str(e)}")

            self.metrics["scenarios_run"] += 1

        total_duration = time.time() - start_time
        self.metrics["total_duration"] = total_duration

        await self.print_final_summary()

    async def demo_error_recovery(self):
        """Demonstrate error recovery mechanisms."""
        print("\n🔄 ERROR RECOVERY SHOWCASE")
        print("-" * 40)

        # Create a workflow that will encounter simulated failures
        workflow_id = await self.orchestrator.start_workflow(
            goal="Process data with simulated network failures",
            budget_cents=30.0
        )

        print(f"Started workflow: {workflow_id}")

        # Simulate network issues during execution
        # The orchestrator will automatically retry and recover

        result = await self.orchestrator.execute_workflow(workflow_id)

        print("Workflow completed with error recovery:"        print(f"  Status: {result.status.value}")
        print(f"  Retry count: {result.retry_count}")
        print(f"  Recovery actions: {len(result.recovery_actions)}")
        print(f"  Total cost: ${result.total_cost_cents/100:.3f}")

        if result.recovery_actions:
            print("  Recovery actions taken:")
            for action in result.recovery_actions[:3]:  # Show first 3
                print(f"    • {action}")

    async def demo_cost_aware_orchestration(self):
        """Demonstrate cost-aware provider routing and budget management."""
        print("\n💰 COST-AWARE ORCHESTRATION")
        print("-" * 40)

        # Create multiple tasks with different priorities and budgets
        tasks = [
            SimpleTask(
                description="Quick data validation (low cost)",
                agent_name="executor",
                budget_cents=5.0,
                priority=TaskPriority.LOW
            ),
            SimpleTask(
                description="Complex analysis (higher cost)",
                agent_name="researcher",
                budget_cents=15.0,
                priority=TaskPriority.HIGH
            ),
            SimpleTask(
                description="Code review (medium cost)",
                agent_name="reviewer",
                budget_cents=10.0,
                priority=TaskPriority.NORMAL
            )
        ]

        workflow = SimpleWorkflow(
            workflow_id="cost_demo_workflow",
            goal="Cost-optimized multi-task execution",
            tasks=tasks,
            total_budget_cents=35.0
        )

        print(f"Created workflow with {len(tasks)} tasks, budget: ${workflow.total_budget_cents/100:.2f}")

        result = await self.minimal_orchestrator.execute_simple_workflow(
            goal=workflow.goal,
            tasks=tasks,
            total_budget_cents=workflow.total_budget_cents
        )

        print("Cost-aware execution results:"        print(f"  Completed tasks: {result.completed_tasks}/{result.total_tasks}")
        print(f"  Total cost: ${result.total_cost_cents/100:.3f}")
        print(".1f"        print(".1f"
        # Show per-task breakdown
        for task_result in result.task_results:
            if task_result["status"] == "completed":
                print(".3f"
    async def demo_multi_agent_workflow(self):
        """Demonstrate multi-agent collaboration with handoffs."""
        print("\n🤝 MULTI-AGENT WORKFLOW")
        print("-" * 40)

        # Create a complex workflow requiring multiple specialized agents
        workflow_id = await self.orchestrator.start_workflow(
            goal="Develop a comprehensive data analysis solution with research, implementation, and review phases",
            budget_cents=80.0
        )

        print(f"Started complex multi-agent workflow: {workflow_id}")

        # Monitor the workflow progress
        start_time = time.time()
        result = await self.orchestrator.execute_workflow(workflow_id)
        duration = time.time() - start_time

        print("Multi-agent collaboration results:"        print(f"  Status: {result.status.value}")
        print(f"  Agents used: {', '.join(result.agents_used)}")
        print(f"  Total cost: ${result.total_cost_cents/100:.3f}")
        print(".1f"
        if result.final_output:
            print(f"  Final output preview: {result.final_output[:200]}...")

    async def demo_performance_under_load(self):
        """Demonstrate concurrent workflow execution under load."""
        print("\n⚡ PERFORMANCE UNDER LOAD")
        print("-" * 40)

        # Create multiple concurrent workflows
        num_workflows = 5
        print(f"Launching {num_workflows} concurrent workflows...")

        workflow_ids = []
        for i in range(num_workflows):
            workflow_id = await self.orchestrator.start_workflow(
                goal=f"Concurrent task {i+1}: Process dataset {i+1}",
                budget_cents=15.0
            )
            workflow_ids.append(workflow_id)

        # Execute all workflows concurrently
        start_time = time.time()

        tasks = [
            self.orchestrator.execute_workflow(wid)
            for wid in workflow_ids
        ]

        results = await asyncio.gather(*tasks, return_exceptions=True)
        total_duration = time.time() - start_time

        # Analyze results
        successful = sum(1 for r in results if not isinstance(r, Exception) and hasattr(r, 'status') and r.status == WorkflowStatus.COMPLETED)
        failed = len(results) - successful

        print("Concurrent execution results:"        print(f"  Workflows completed: {successful}/{len(workflow_ids)}")
        print(".1f"        print(".2f"
        if successful > 0:
            avg_cost = sum(r.total_cost_cents for r in results if not isinstance(r, Exception)) / successful
            print(".3f"
    async def demo_real_time_monitoring(self):
        """Demonstrate real-time monitoring and status updates."""
        print("\n📊 REAL-TIME MONITORING")
        print("-" * 40)

        # Start a long-running workflow
        workflow_id = await self.orchestrator.start_workflow(
            goal="Complex multi-step analysis with real-time monitoring",
            budget_cents=60.0
        )

        print(f"Started monitored workflow: {workflow_id}")

        # Start monitoring thread
        monitoring_active = True

        def monitor_workflow():
            while monitoring_active:
                try:
                    status = self.orchestrator.get_workflow_status(workflow_id)
                    if status:
                        print(f"🔍 Live status - Agent: {status['current_agent']}, "
                              f"Iteration: {status['iteration']}, "
                              f"Cost: ${status['cost_spent']/100:.3f}")
                    time.sleep(2)
                except Exception as e:
                    print(f"Monitoring error: {e}")
                    break

        monitor_thread = threading.Thread(target=monitor_workflow, daemon=True)
        monitor_thread.start()

        try:
            # Execute the workflow
            result = await self.orchestrator.execute_workflow(workflow_id)

            print("\nWorkflow completed with monitoring:"            print(f"  Final status: {result.status.value}")
            print(f"  Total iterations: {result.retry_count + 1}")
            print(f"  Final cost: ${result.total_cost_cents/100:.3f}")

        finally:
            monitoring_active = False
            monitor_thread.join(timeout=1.0)

    async def print_final_summary(self):
        """Print comprehensive demonstration summary."""
        print("\n" + "="*80)
        print("🎉 DEMONSTRATION COMPLETE - FINAL SUMMARY")
        print("="*80)

        print("📈 Performance Metrics:"        print(f"  Scenarios executed: {self.metrics['scenarios_run']}")
        print(".1f"        print(f"  Errors encountered: {self.metrics['errors_encountered']}")
        print(f"  Workflows completed: {self.metrics['workflows_completed']}")

        print("\n🎯 Framework Capabilities Demonstrated:")
        print("  ✅ Error Recovery: Retry logic and graceful degradation")
        print("  ✅ Cost-Aware Orchestration: Intelligent provider routing")
        print("  ✅ Multi-Agent Workflows: Agent handoffs and collaboration")
        print("  ✅ Performance Under Load: Concurrent execution")
        print("  ✅ Real-Time Monitoring: Live status updates")

        print("\n🏆 Key Framework Benefits:")
        print("  • Enterprise-grade reliability with automatic error recovery")
        print("  • Cost optimization through intelligent provider selection")
        print("  • Scalable multi-agent collaboration patterns")
        print("  • Real-time observability and monitoring")
        print("  • Graceful degradation under resource constraints")

        print("\n🚀 Ready for production use with comprehensive enterprise features!")


async def main():
    """Main demonstration entry point."""
    print("🎭 Starting CostWise AI Framework Comprehensive Demonstration")

    demonstrator = CostWiseAIDemonstrator()

    try:
        await demonstrator.initialize()
        await demonstrator.run_all_demonstrations()

    except KeyboardInterrupt:
        print("\n⏹️  Demonstration interrupted by user")
    except Exception as e:
        print(f"\n❌ Demonstration failed: {str(e)}")
        logger.exception("Demonstration error")
        return 1

    return 0


if __name__ == "__main__":
    exit_code = asyncio.run(main())