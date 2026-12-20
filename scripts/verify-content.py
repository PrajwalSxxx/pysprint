"""Verify all 150 PySprint problem solutions and 30 debugging fixes."""
import os
import re
import subprocess
import sys
import json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CURR = os.path.join(ROOT, "src", "lib", "curriculum")

def unescape_ts_string(s: str) -> str:
    # Handle basic TS escape sequences safely inside single/double/backtick strings
    return (
        s.replace("\\\\", "\x00BS\x00")
        .replace("\\n", "\n")
        .replace("\\t", "\t")
        .replace('\\"', '"')
        .replace("\\'", "'")
        .replace("\\`", "`")
        .replace("\x00BS\x00", "\\")
    )

def norm(text: str) -> str:
    return "\n".join(line.rstrip() for line in text.replace("\r\n", "\n").splitlines()).strip()

def run_py(code: str, stdin_text: str):
    res = subprocess.run(
        [sys.executable, "-c", code],
        input=stdin_text,
        text=True,
        capture_output=True,
        timeout=5,
        encoding="utf-8",
    )
    return res.returncode, res.stdout, res.stderr

def verify_problems():
    # Use node to dump TS data via esbuild/tsx? Or parse reliably via regex with quick node transpile!
    node_script = """
const fs = require('fs');
const ts = require('typescript');
function loadTs(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', out.outputText);
  fn((id) => {
    if (id.startsWith('./')) {
      return loadTs(require('path').join(require('path').dirname(filePath), id + '.ts'));
    }
    return require(id);
  }, mod, mod.exports);
  return mod.exports;
}
const curr = loadTs(process.argv[1]);
console.log(JSON.stringify({
  problems: curr.ALL_PROBLEMS,
  debugging: curr.DEBUGGING_CHALLENGES,
  stats: curr.CURRICULUM_STATS
}));
"""
    proc = subprocess.run(
        ["node", "-e", node_script, os.path.join(CURR, "index.ts")],
        capture_output=True,
        text=True,
        cwd=ROOT,
        encoding="utf-8",
    )
    if proc.returncode != 0:
        print("Failed to load curriculum TS:", proc.stderr)
        sys.exit(1)

    data = json.loads(proc.stdout)
    stats = data["stats"]
    print("Curriculum Stats:", json.dumps(stats, indent=2))

    failures = []
    passed_tests = 0
    total_tests = 0

    for p in data["problems"]:
        for idx, tc in enumerate(p["tests"], 1):
            total_tests += 1
            rc, out, err = run_py(p["solution"], tc["input"])
            if rc != 0 or norm(out) != norm(tc["expected"]):
                failures.append((p["slug"], f"test #{idx}", tc["input"], tc["expected"], out, err))
            else:
                passed_tests += 1

    dbg_passed = 0
    dbg_total = 0
    for d in data["debugging"]:
        dbg_total += 1
        rc, out, err = run_py(d["fixedCode"], d["stdin"])
        if rc != 0 or norm(out) != norm(d["expectedOutput"]):
            failures.append((d["slug"], "fixedCode", d["stdin"], d["expectedOutput"], out, err))
        else:
            dbg_passed += 1

    print(f"\nProblem Tests Passed: {passed_tests}/{total_tests}")
    print(f"Debugging Fixes Passed: {dbg_passed}/{dbg_total}")

    if failures:
        print(f"\nFAILURES ({len(failures)}):")
        for slug, label, inp, exp, got, err in failures:
            print(f"  [{slug}] {label}")
            print(f"    input:    {inp!r}")
            print(f"    expected: {exp!r}")
            print(f"    actual:   {got!r}")
            if err:
                print(f"    stderr:   {err.strip()!r}")
        sys.exit(1)
    else:
        print("\nALL 150 PROBLEM SOLUTIONS & 30 DEBUGGING FIXES PASSED 100%!")

if __name__ == "__main__":
    verify_problems()
