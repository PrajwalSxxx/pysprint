/* PySprint Isolated Pyodide Web Worker
 * Executes user Python code and real sys.settrace snapshots off the main thread.
 */

let pyodide = null;
let pyodideReady = null;
let currentCdn = "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/";

function post(msg) {
  self.postMessage(msg);
}

async function ensurePyodide(cdnUrl) {
  if (cdnUrl && cdnUrl !== currentCdn && !pyodide) {
    currentCdn = cdnUrl.endsWith("/") ? cdnUrl : cdnUrl + "/";
  }
  if (pyodide) return pyodide;
  if (pyodideReady) return pyodideReady;

  pyodideReady = (async () => {
    post({ type: "status", status: "loading", message: "Loading Python runtime (Pyodide)..." });
    importScripts(currentCdn + "pyodide.js");
    pyodide = await loadPyodide({ indexURL: currentCdn });
    post({ type: "status", status: "ready", message: "Python 3.12 runtime ready" });
    return pyodide;
  })();

  try {
    return await pyodideReady;
  } catch (err) {
    pyodideReady = null;
    throw err;
  }
}

const RUNNER_PY = `
import sys
import io
import json
import time
import traceback

MAX_OUTPUT = 100_000

class _LimitedIO(io.StringIO):
    def __init__(self, limit=MAX_OUTPUT):
        super().__init__()
        self.limit = limit
        self.truncated = False
        self.count = 0

    def write(self, s):
        if self.count >= self.limit:
            self.truncated = True
            return 0
        rem = self.limit - self.count
        if len(s) > rem:
            s = s[:rem]
            self.truncated = True
        self.count += len(s)
        return super().write(s)

def _run_user_code(code, stdin_text=""):
    out_buf = _LimitedIO()
    err_buf = _LimitedIO()
    stdin_lines = stdin_text.splitlines()
    stdin_idx = [0]

    def _custom_input(prompt=""):
        if prompt:
            out_buf.write(str(prompt))
        if stdin_idx[0] < len(stdin_lines):
            val = stdin_lines[stdin_idx[0]]
            stdin_idx[0] += 1
            return val
        raise EOFError("EOF when reading a line (provide more input in Custom Input)")

    ns = {"__name__": "__main__", "input": _custom_input}
    old_out, old_err, old_in = sys.stdout, sys.stderr, sys.stdin
    sys.stdout = out_buf
    sys.stderr = err_buf
    sys.stdin = io.StringIO(stdin_text)

    error_type = None
    error_message = None
    error_line = None
    start = time.perf_counter()

    try:
        compiled = compile(code, "<pysprint>", "exec")
        exec(compiled, ns, ns)
    except SyntaxError as e:
        error_type = type(e).__name__
        error_message = e.msg or str(e)
        error_line = e.lineno
        err_buf.write(f"{error_type} (line {error_line}): {error_message}\\n")
    except Exception as e:
        error_type = type(e).__name__
        error_message = str(e)
        tb = traceback.extract_tb(e.__traceback__)
        user_frames = [f for f in tb if f.filename == "<pysprint>"]
        if user_frames:
            error_line = user_frames[-1].lineno
        lines = []
        for f in user_frames[-4:]:
            lines.append(f'  Line {f.lineno} in {f.name}')
        err_buf.write(f"Traceback:\\n" + "\\n".join(lines) + f"\\n{error_type}: {error_message}\\n")
    finally:
        runtime_ms = int((time.perf_counter() - start) * 1000)
        sys.stdout = old_out
        sys.stderr = old_err
        sys.stdin = old_in

    return json.dumps({
        "stdout": out_buf.getvalue(),
        "stderr": err_buf.getvalue(),
        "errorType": error_type,
        "errorMessage": error_message,
        "errorLine": error_line,
        "runtimeMs": runtime_ms,
        "timedOut": False,
        "truncated": out_buf.truncated or err_buf.truncated,
    })

def _safe_repr(val, max_len=120):
    try:
        r = repr(val)
    except Exception:
        r = f"<{type(val).__name__}>"
    return r if len(r) <= max_len else r[:max_len-3] + "..."

def _serialize_val(val, depth=0):
    if depth > 2:
        return {"type": "other", "className": type(val).__name__, "repr": _safe_repr(val)}
    if val is None or isinstance(val, (bool, int, float)):
        return {"type": type(val).__name__, "repr": repr(val), "value": val}
    if isinstance(val, str):
        return {"type": "str", "repr": _safe_repr(val), "value": val[:120]}
    if isinstance(val, list):
        return {"type": "list", "repr": _safe_repr(val), "items": [_safe_repr(x, 40) for x in val[:24]]}
    if isinstance(val, tuple):
        return {"type": "tuple", "repr": _safe_repr(val), "items": [_safe_repr(x, 40) for x in val[:24]]}
    if isinstance(val, set):
        return {"type": "set", "repr": _safe_repr(val), "items": [_safe_repr(x, 40) for x in list(val)[:24]]}
    if isinstance(val, dict):
        entries = []
        for k, v in list(val.items())[:20]:
            entries.append({"key": _safe_repr(k, 30), "value": _safe_repr(v, 50)})
        return {"type": "dict", "repr": _safe_repr(val), "entries": entries}
    if isinstance(val, type):
        class_attrs = {}
        for k, v in val.__dict__.items():
            if not k.startswith("__") and not callable(v) and not isinstance(v, (classmethod, staticmethod, property)):
                class_attrs[k] = _safe_repr(v, 40)
        bases = [b.__name__ for b in val.__bases__ if b is not object]
        return {
            "type": "class",
            "className": val.__name__,
            "repr": f"<class {val.__name__}>",
            "classAttrs": class_attrs,
            "bases": bases,
        }
    if hasattr(val, "__dict__") and not callable(val):
        attrs = {}
        for k, v in list(val.__dict__.items())[:16]:
            if not k.startswith("__"):
                attrs[k] = _safe_repr(v, 40)
        cls = type(val)
        class_attrs = {}
        for k, v in cls.__dict__.items():
            if not k.startswith("__") and not callable(v) and not isinstance(v, (classmethod, staticmethod, property)):
                class_attrs[k] = _safe_repr(v, 40)
        bases = [b.__name__ for b in cls.__bases__ if b is not object]
        return {
            "type": "object",
            "className": cls.__name__,
            "id": hex(id(val))[-4:],
            "repr": f"<{cls.__name__} object>",
            "attrs": attrs,
            "classAttrs": class_attrs,
            "bases": bases,
        }
    return {"type": "other", "className": type(val).__name__, "repr": _safe_repr(val)}

_IGNORED_KEYS = {"__name__", "__doc__", "__package__", "__loader__", "__spec__", "__builtins__", "__file__", "__cached__", "input"}

def _filter_vars(d):
    out = {}
    for k, v in d.items():
        if k in _IGNORED_KEYS or k.startswith("__"):
            continue
        if callable(v) and not isinstance(v, type):
            continue
        out[k] = _serialize_val(v)
    return out

def _explain_line(line_text, event, func_name, exc):
    t = line_text.strip()
    if event == "exception" and exc:
        return f"Raised {exc['type']}: {exc['message']}"
    if event == "call":
        return f"Entering function {func_name}()" if func_name != "<module>" else "Starting program execution"
    if event == "return":
        return f"Returning from {func_name}()" if func_name != "<module>" else "Finished executing program"
    if t.startswith("for "):
        return f"Loop step: checking next item in {t}"
    if t.startswith("while "):
        return f"Evaluating loop condition: {t}"
    if t.startswith("if ") or t.startswith("elif "):
        return f"Checking condition: {t}"
    if t.startswith("else:"):
        return "Condition was False, entering else branch"
    if t.startswith("def "):
        return f"Defining function: {t.split('(')[0].replace('def ', '')}()"
    if t.startswith("class "):
        return f"Defining class blueprint: {t.replace('class ', '').rstrip(':')}"
    if t.startswith("print("):
        return f"Printing output: {t}"
    if t.startswith("return"):
        return f"Preparing to return: {t}"
    if "=" in t and "==" not in t:
        lhs = t.split("=")[0].strip()
        return f"Evaluating and updating {lhs}"
    return f"Executing: {t}" if t else "Continuing execution"

def _trace_user_code(code, stdin_text="", max_steps=250):
    source_lines = code.splitlines()
    out_buf = _LimitedIO()
    err_buf = _LimitedIO()
    stdin_lines = stdin_text.splitlines()
    stdin_idx = [0]

    def _custom_input(prompt=""):
        if prompt:
            out_buf.write(str(prompt))
        if stdin_idx[0] < len(stdin_lines):
            val = stdin_lines[stdin_idx[0]]
            stdin_idx[0] += 1
            return val
        raise EOFError("EOF when reading a line (provide input in Custom Input)")

    ns = {"__name__": "__main__", "input": _custom_input}
    frames_out = []
    trace_truncated = [False]
    step_num = [0]

    def _build_stack(frame):
        stack = []
        curr = frame
        while curr is not None:
            if curr.f_code.co_filename == "<pysprint>":
                arg_vals = {}
                for k, v in list(curr.f_locals.items())[:8]:
                    if not k.startswith("__") and not callable(v):
                        arg_vals[k] = _serialize_val(v)
                stack.append({"func": curr.f_code.co_name, "line": curr.f_lineno, "args": arg_vals})
            curr = curr.f_back
        stack.reverse()
        return stack

    def _tracer(frame, event, arg):
        if frame.f_code.co_filename != "<pysprint>":
            return _tracer
        if step_num[0] >= max_steps:
            trace_truncated[0] = True
            return None
        if event not in ("line", "call", "return", "exception"):
            return _tracer

        line_no = frame.f_lineno
        line_text = source_lines[line_no - 1] if 1 <= line_no <= len(source_lines) else ""
        exc_info = None
        if event == "exception" and arg:
            exc_info = {"type": arg[0].__name__, "message": str(arg[1])}

        # Skip module call/return noise if blank
        if event == "call" and frame.f_code.co_name == "<module>":
            return _tracer

        step_num[0] += 1
        globals_snap = _filter_vars(frame.f_globals)
        locals_snap = _filter_vars(frame.f_locals) if frame.f_code.co_name != "<module>" else {}
        frames_out.append({
            "step": step_num[0],
            "line": line_no,
            "event": event,
            "funcName": frame.f_code.co_name,
            "locals": locals_snap,
            "globals": globals_snap,
            "callStack": _build_stack(frame),
            "stdout": out_buf.getvalue(),
            "explanation": _explain_line(line_text, event, frame.f_code.co_name, exc_info),
            "exception": exc_info,
        })
        return _tracer

    old_out, old_err, old_in = sys.stdout, sys.stderr, sys.stdin
    sys.stdout = out_buf
    sys.stderr = err_buf
    sys.stdin = io.StringIO(stdin_text)

    error_type = None
    error_message = None
    error_line = None
    start = time.perf_counter()

    try:
        compiled = compile(code, "<pysprint>", "exec")
        sys.settrace(_tracer)
        exec(compiled, ns, ns)
    except SyntaxError as e:
        error_type = type(e).__name__
        error_message = e.msg or str(e)
        error_line = e.lineno
        err_buf.write(f"{error_type} (line {error_line}): {error_message}\\n")
    except Exception as e:
        error_type = type(e).__name__
        error_message = str(e)
        tb = traceback.extract_tb(e.__traceback__)
        user_frames = [f for f in tb if f.filename == "<pysprint>"]
        if user_frames:
            error_line = user_frames[-1].lineno
        err_buf.write(f"{error_type}: {error_message}\\n")
    finally:
        sys.settrace(None)
        runtime_ms = int((time.perf_counter() - start) * 1000)
        sys.stdout = old_out
        sys.stderr = old_err
        sys.stdin = old_in

    return json.dumps({
        "stdout": out_buf.getvalue(),
        "stderr": err_buf.getvalue(),
        "errorType": error_type,
        "errorMessage": error_message,
        "errorLine": error_line,
        "runtimeMs": runtime_ms,
        "timedOut": False,
        "truncated": out_buf.truncated or err_buf.truncated,
        "frames": frames_out,
        "traceTruncated": trace_truncated[0],
        "unsupportedReason": None,
    })

def _run_tests(code, tests_json):
    tests = json.loads(tests_json)
    results = []
    for i, tc in enumerate(tests):
        inp = tc.get("input", "")
        expected = tc.get("expected", "")
        res = json.loads(_run_user_code(code, inp))
        actual_norm = "\\n".join([l.rstrip() for l in res["stdout"].replace("\\r\\n", "\\n").splitlines()]).strip()
        exp_norm = "\\n".join([l.rstrip() for l in expected.replace("\\r\\n", "\\n").splitlines()]).strip()
        passed = (res["errorType"] is None) and (actual_norm == exp_norm)
        results.append({
            "index": i + 1,
            "input": inp,
            "expected": expected,
            "actual": res["stdout"].strip(),
            "passed": passed,
            "hidden": bool(tc.get("hidden", False)),
            "error": res["stderr"].strip() if res["errorType"] else None,
            "runtimeMs": res["runtimeMs"],
        })
    return json.dumps(results)
`;

let runnerInstalled = false;

async function installRunner(py) {
  if (!runnerInstalled) {
    await py.runPythonAsync(RUNNER_PY);
    runnerInstalled = true;
  }
}

self.onmessage = async (event) => {
  const { id, type, code, stdin, tests, maxSteps, cdnUrl } = event.data || {};
  try {
    const py = await ensurePyodide(cdnUrl);
    await installRunner(py);

    if (type === "init") {
      post({ id, ok: true, status: "ready" });
      return;
    }

    py.globals.set("__ps_code", code || "");
    py.globals.set("__ps_stdin", stdin || "");

    if (type === "run") {
      const raw = await py.runPythonAsync("_run_user_code(__ps_code, __ps_stdin)");
      post({ id, ok: true, result: JSON.parse(raw) });
    } else if (type === "trace") {
      py.globals.set("__ps_max_steps", maxSteps || 250);
      const raw = await py.runPythonAsync("_trace_user_code(__ps_code, __ps_stdin, __ps_max_steps)");
      post({ id, ok: true, result: JSON.parse(raw) });
    } else if (type === "test") {
      py.globals.set("__ps_tests", JSON.stringify(tests || []));
      const raw = await py.runPythonAsync("_run_tests(__ps_code, __ps_tests)");
      post({ id, ok: true, results: JSON.parse(raw) });
    }
  } catch (err) {
    post({
      id,
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
};
