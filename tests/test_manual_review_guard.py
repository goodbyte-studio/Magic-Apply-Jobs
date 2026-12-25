"""Focused review-only safety tests. Never import historical bot/Chrome modules."""
import ast
from pathlib import Path
import subprocess
import sys
import unittest
from unittest.mock import Mock

ROOT = Path(__file__).resolve().parents[1]

def tree(file):
    return ast.parse((ROOT / file).read_text(encoding="utf-8"))

def find_function(file, name, class_name=None):
    body = tree(file).body
    if class_name:
        body = next(n.body for n in body if isinstance(n, ast.ClassDef) and n.name == class_name)
    node = next(n for n in body if isinstance(n, ast.FunctionDef) and n.name == name)
    node.decorator_list = []
    node.returns = None
    for arg in node.args.args:
        arg.annotation = None
    code = compile(ast.fix_missing_locations(ast.Module([node], type_ignores=[])), file, "exec")
    return code

class ManualGuard(unittest.TestCase):
    def test_runner_refuses_before_loading_browser(self):
        for file in ("runAiBot.py", "modules/open_chrome.py"):
            body = tree(file).body
            self.assertIsInstance(body[1], ast.ImportFrom)
            self.assertEqual(body[1].module, "manual_review_guard")
            self.assertEqual(body[2].value.func.id, "refuse_automation")
        result = subprocess.run([sys.executable, str(ROOT/"runAiBot.py")], cwd=ROOT, capture_output=True, text=True, timeout=5)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Automated browsing", result.stderr)
        self.assertNotIn("Chrome", result.stdout)

    def test_portable_bot_refuses_without_importing_browser(self):
        result = subprocess.run([sys.executable, str(ROOT/"magic_apply.py"), "--run-bot"], cwd=ROOT, capture_output=True, text=True, timeout=5)
        self.assertEqual(result.returncode, 2)
        self.assertIn("Automated browsing", result.stdout)

    def test_run_route_and_bot_command_cannot_start_process(self):
        mock_process = Mock()
        env = {"jsonify": lambda value:value, "subprocess": mock_process}
        exec(find_function("app.py","api_run"), env)
        response, status = env["api_run"]()
        self.assertEqual(status,409)
        self.assertFalse(response["running"])
        self.assertEqual(mock_process.mock_calls,[])
        exec(find_function("app.py","_bot_command"),env)
        with self.assertRaises(SystemExit): env["_bot_command"]()

    def test_external_workflow_refuses_without_driver_or_confirmation(self):
        driver = Mock()
        confirm = Mock()
        applier = Mock(driver=driver, confirm_submit=confirm)
        env={"ExternalResult":lambda *args,**kwargs:(args,kwargs), "FAILED":"failed"}
        exec(find_function("modules/external_apply.py","run","ExternalApplier"),env)
        args,kwargs=env["run"](applier)
        self.assertEqual(args[0],"failed")
        self.assertEqual(kwargs["filled"],0)
        self.assertEqual(applier.mock_calls,[])
        self.assertEqual(driver.mock_calls,[])
        confirm.assert_not_called()

    def test_launchers_only_open_local_worksheet_and_build_refuses(self):
        for file in ("start.bat","start.command","start.sh"):
            text=(ROOT/file).read_text(encoding="utf-8")
            self.assertIn("index.html", text)
            self.assertNotIn("runAiBot",text)
            self.assertNotIn("pip install",text)
        self.assertIn("exit /b 2",(ROOT/"build_exe.bat").read_text(encoding="utf-8"))
