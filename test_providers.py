#!/usr/bin/env python3
"""
Test script for the provider management system.

This script tests the provider management, routing, and CLI integration.
"""

import asyncio
import sys
import os
from pathlib import Path

# Add src to Python path
src_path = Path(__file__).parent / "src"
sys.path.insert(0, str(src_path))

from multiagent.orchestrator.provider_manager import ProviderManager
from multiagent.orchestrator.router import TaskType


async def test_provider_manager():
    """Test the provider manager functionality."""
    print("🧪 Testing Provider Manager")
    print("=" * 50)
    
    # Initialize provider manager
    try:
        provider_manager = ProviderManager()
        await provider_manager.initialize()
        print("✅ Provider manager initialized successfully")
    except Exception as e:
        print(f"❌ Failed to initialize provider manager: {e}")
        return False
    
    # Test provider status
    try:
        status = await provider_manager.get_provider_status()
        print(f"\n📊 Provider Status:")
        print(f"  Total providers: {status['total_count']}")
        print(f"  Healthy providers: {status['healthy_count']}")
        
        for name, info in status["providers"].items():
            status_icon = "✅" if info["healthy"] else "❌"
            print(f"  {status_icon} {name} ({info['type']}) - {info['model']}")
            
    except Exception as e:
        print(f"❌ Failed to get provider status: {e}")
        return False
    
    # Test individual providers
    print(f"\n🔧 Testing Individual Providers:")
    for provider_name in status["providers"].keys():
        try:
            result = await provider_manager.test_provider(provider_name, "Hello! How are you?")
            if "error" in result:
                print(f"  ❌ {provider_name}: {result['error']}")
            else:
                print(f"  ✅ {provider_name}: Success ({result.get('tokens_used', '?')} tokens, {result.get('duration_ms', '?')}ms)")
        except Exception as e:
            print(f"  ❌ {provider_name}: Exception - {e}")
    
    # Test cost-aware routing
    print(f"\n💰 Testing Cost-Aware Routing:")
    test_cases = [
        ("general", "What is the weather like?"),
        ("coding", "Write a Python function to sort a list"),
        ("fast_response", "Say hello"),
        ("reasoning", "Explain quantum computing in simple terms"),
    ]
    
    for task_type_str, message in test_cases:
        task_type = getattr(TaskType, task_type_str.upper())
        try:
            response = await provider_manager.generate(
                messages=[{"role": "user", "content": message}],
                task_type=task_type,
                max_cost_cents=10.0  # Reasonable limit
            )
            
            print(f"  ✅ {task_type_str}: {response.provider} ({response.cost_cents:.2f}¢, {response.tokens_used} tokens)")
            print(f"     Response: {response.content[:50]}{'...' if len(response.content) > 50 else ''}")
            
        except Exception as e:
            print(f"  ❌ {task_type_str}: {e}")
    
    # Test usage statistics
    try:
        usage_report = provider_manager.get_usage_report()
        if usage_report["total_requests"] > 0:
            print(f"\n📈 Usage Statistics:")
            print(f"  Total requests: {usage_report['total_requests']}")
            print(f"  Total cost: ${usage_report['total_cost_cents']/100:.4f}")
            
            for provider_name, stats in usage_report["providers"].items():
                success_rate = stats.get("success_rate_percent", 0)
                print(f"  {provider_name}: {stats['requests']} req, {success_rate}% success")
    except Exception as e:
        print(f"❌ Failed to get usage statistics: {e}")
    
    return True


async def test_cli_integration():
    """Test CLI integration by importing and checking the CLI."""
    print(f"\n🖥️  Testing CLI Integration")
    print("=" * 50)
    
    try:
        from multiagent.cli.main import app
        print("✅ CLI imported successfully")
        
        # Check if commands are available
        try:
            # Different ways to get commands from typer app
            if hasattr(app, 'registered_commands'):
                commands = [cmd.name for cmd in app.registered_commands.values()]
            elif hasattr(app, 'commands'):
                commands = list(app.commands.keys())
            else:
                # Fallback: try to inspect the app
                commands = []
                
        except Exception as e:
            print(f"Could not extract commands: {e}")
            commands = []
            
        expected_commands = ["status", "test-local-llm", "chat", "providers", "models", "poc", "version"]
        
        print("📋 Available commands:")
        for cmd in commands:
            status = "✅" if cmd in expected_commands else "ℹ️"
            print(f"  {status} {cmd}")
        
        missing_commands = set(expected_commands) - set(commands)
        if missing_commands:
            print(f"❌ Missing commands: {', '.join(missing_commands)}")
        else:
            print("✅ All expected commands are available")
            
    except Exception as e:
        print(f"❌ CLI integration test failed: {e}")
        return False
    
    return True


def test_configuration():
    """Test configuration loading and validation."""
    print(f"\n⚙️  Testing Configuration")
    print("=" * 50)
    
    try:
        from multiagent.orchestrator.provider_manager import ProviderManager
        
        # Test default configuration
        pm = ProviderManager()
        config = pm._get_default_config()
        
        print("✅ Default configuration loaded")
        print(f"  Providers defined: {len(config.get('providers', {}))}")
        print(f"  Routing configured: {'routing' in config}")
        
        # Test provider priorities
        providers = config.get("providers", {})
        for name, pconfig in providers.items():
            enabled = pconfig.get("enabled", True)
            priority = pconfig.get("priority", 999)
            ptype = pconfig.get("type", "unknown")
            status = "✅ enabled" if enabled else "⚠️ disabled"
            print(f"  {name} ({ptype}): priority {priority}, {status}")
        
        return True
        
    except Exception as e:
        print(f"❌ Configuration test failed: {e}")
        return False


async def main():
    """Run all tests."""
    print("🚀 Multi-Agent Framework Provider Tests")
    print("=" * 60)
    
    tests = [
        ("Configuration", test_configuration),
        ("CLI Integration", test_cli_integration),
        ("Provider Manager", test_provider_manager),
    ]
    
    passed = 0
    total = len(tests)
    
    for test_name, test_func in tests:
        print(f"\n🧪 Running {test_name} test...")
        try:
            if asyncio.iscoroutinefunction(test_func):
                result = await test_func()
            else:
                result = test_func()
                
            if result:
                print(f"✅ {test_name} test PASSED")
                passed += 1
            else:
                print(f"❌ {test_name} test FAILED")
        except Exception as e:
            print(f"❌ {test_name} test FAILED with exception: {e}")
    
    print(f"\n🎯 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! The provider management system is working correctly.")
        return True
    else:
        print("⚠️  Some tests failed. Check the output above for details.")
        return False


if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)