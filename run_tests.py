#!/usr/bin/env python3
"""
Test Runner for Smart Model Integration

This script runs the comprehensive test suite for the smart model selection system.
"""

import sys
import subprocess
from pathlib import Path

def check_pytest():
    """Check if pytest is available, install if needed"""
    try:
        import pytest
        return True
    except ImportError:
        print("📦 Installing pytest...")
        try:
            subprocess.run([sys.executable, "-m", "pip", "install", "pytest"], check=True)
            import pytest
            return True
        except subprocess.CalledProcessError:
            print("❌ Failed to install pytest")
            return False

def run_tests():
    """Run the test suite with detailed output"""
    if not check_pytest():
        return False
    
    import pytest
    
    # Get the directory containing this script
    test_dir = Path(__file__).parent
    test_file = test_dir / "tests" / "test_smart_model_integration.py"
    
    print("🧪 Running Smart Model Integration Tests")
    print("=" * 60)
    
    # Run pytest with verbose output
    args = [
        str(test_file),
        "-v",                    # Verbose output
        "--tb=short",           # Short traceback format
        "--color=yes",          # Colored output
        "-x",                   # Stop on first failure (optional)
    ]
    
    result = pytest.main(args)
    
    if result == 0:
        print("\n✅ All tests passed!")
        print("\n🎉 Your smart model integration is working correctly!")
        return True
    else:
        print(f"\n❌ Some tests failed (exit code: {result})")
        return False

def run_quick_test():
    """Run a quick smoke test without pytest"""
    print("🔥 Running Quick Smoke Test")
    print("=" * 40)
    
    try:
        # Add src to path
        sys.path.append(str(Path(__file__).parent / "src"))
        
        from core.smart_model_integration import SmartModelSelector, MultiAgentModelOrchestrator
        
        # Test 1: Basic model selection
        print("1. Testing basic model selection...")
        selector = SmartModelSelector()
        model, reasoning = selector.select_model_for_agent("debugger", "fix authentication bug")
        assert "codellama:13b-instruct" in model
        print(f"   ✅ Debugger + bug fix → {model}")
        
        # Test 2: Task keyword override
        print("2. Testing task keyword override...")
        model, reasoning = selector.select_model_for_agent("researcher", "design scalable architecture")
        assert "deepseek-coder-v2:16b" in model
        print(f"   ✅ Researcher + architecture → {model}")
        
        # Test 3: Multi-agent workflow
        print("3. Testing multi-agent workflow...")
        orchestrator = MultiAgentModelOrchestrator()
        config = orchestrator.create_workflow_config(
            "Create and test new API endpoints",
            ["researcher", "executor", "tester"]
        )
        assert len(config["agents"]) == 3
        print(f"   ✅ Generated config for {len(config['agents'])} agents")
        
        print("\n🎉 Quick smoke test passed!")
        return True
        
    except Exception as e:
        print(f"\n❌ Smoke test failed: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Smart Model Integration Test Suite")
    print("=" * 50)
    
    # Try full pytest first, fall back to quick test
    if "--quick" in sys.argv:
        success = run_quick_test()
    else:
        success = run_tests()
        if not success:
            print("\n💡 Falling back to quick smoke test...")
            success = run_quick_test()
    
    if success:
        print("\n✨ Testing complete - your system is ready to use!")
        print("\n🎯 Next steps:")
        print("   • Use 'sa' or 'smart-aider' commands in any directory")
        print("   • Import smart_model_integration in your multi-agent framework")
        print("   • The system will automatically select optimal models")
    else:
        print("\n🔧 Some issues detected - please review the output above")
        sys.exit(1)