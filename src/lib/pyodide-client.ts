import type { PythonRunResult, PythonTraceResult, TestCaseResult } from "./types";

type StatusListener = (status: "idle" | "loading" | "ready" | "error", message?: string) => void;

class PyodideClient {
  private worker: Worker | null = null;
  private reqId = 0;
  private pending = new Map<
    number,
    { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }
  >();
  private statusListeners = new Set<StatusListener>();
  public status: "idle" | "loading" | "ready" | "error" = "idle";
  public statusMessage = "";

  subscribe(listener: StatusListener) {
    this.statusListeners.add(listener);
    listener(this.status, this.statusMessage);
    return () => this.statusListeners.delete(listener);
  }

  private setStatus(status: "idle" | "loading" | "ready" | "error", message = "") {
    this.status = status;
    this.statusMessage = message;
    this.statusListeners.forEach((fn) => fn(status, message));
  }

  private getWorker(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker("/workers/pyodide-worker.js");
    worker.onmessage = (e) => {
      const msg = e.data;
      if (msg.type === "status") {
        this.setStatus(msg.status, msg.message);
        return;
      }
      const entry = this.pending.get(msg.id);
      if (!entry) return;
      clearTimeout(entry.timer);
      this.pending.delete(msg.id);
      if (msg.ok) {
        entry.resolve(msg);
      } else {
        entry.reject(new Error(msg.error || "Python execution error"));
      }
    };
    worker.onerror = (err) => {
      this.setStatus("error", err.message || "Worker error");
    };
    this.worker = worker;
    return worker;
  }

  terminate() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.pending.forEach((entry) => {
      clearTimeout(entry.timer);
      entry.reject(new Error("Execution stopped by user or timed out."));
    });
    this.pending.clear();
    this.setStatus("idle", "Runtime reset");
  }

  private send<T>(payload: Record<string, unknown>, timeoutMs: number): Promise<T> {
    const worker = this.getWorker();
    const id = ++this.reqId;
    const cdnUrl =
      typeof process !== "undefined"
        ? process.env.NEXT_PUBLIC_PYODIDE_CDN_URL
        : undefined;

    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        this.terminate();
        reject(new Error(`Execution timed out after ${Math.round(timeoutMs / 1000)}s (possible infinite loop). Worker was reset.`));
      }, timeoutMs);

      this.pending.set(id, {
        resolve: resolve as (v: unknown) => void,
        reject,
        timer,
      });

      worker.postMessage({ id, cdnUrl, ...payload });
    });
  }

  async runCode(code: string, stdin = "", timeoutMs = 15000): Promise<PythonRunResult> {
    try {
      const msg = await this.send<{ result: PythonRunResult }>(
        { type: "run", code, stdin },
        timeoutMs
      );
      return msg.result;
    } catch (err) {
      return {
        stdout: "",
        stderr: err instanceof Error ? err.message : String(err),
        errorType: "TimeoutOrRuntimeError",
        errorMessage: err instanceof Error ? err.message : String(err),
        errorLine: null,
        runtimeMs: timeoutMs,
        timedOut: String(err).toLowerCase().includes("timed out"),
        truncated: false,
      };
    }
  }

  async traceCode(
    code: string,
    stdin = "",
    maxSteps = 220,
    timeoutMs = 20000
  ): Promise<PythonTraceResult> {
    try {
      const msg = await this.send<{ result: PythonTraceResult }>(
        { type: "trace", code, stdin, maxSteps },
        timeoutMs
      );
      return msg.result;
    } catch (err) {
      return {
        stdout: "",
        stderr: err instanceof Error ? err.message : String(err),
        errorType: "TraceError",
        errorMessage: err instanceof Error ? err.message : String(err),
        errorLine: null,
        runtimeMs: timeoutMs,
        timedOut: String(err).toLowerCase().includes("timed out"),
        truncated: false,
        frames: [],
        traceTruncated: false,
        unsupportedReason: err instanceof Error ? err.message : String(err),
      };
    }
  }

  async runTests(
    code: string,
    tests: Array<{ input: string; expected: string; hidden?: boolean }>,
    timeoutMs = 25000
  ): Promise<TestCaseResult[]> {
    const msg = await this.send<{ results: TestCaseResult[] }>(
      { type: "test", code, tests },
      timeoutMs
    );
    return msg.results;
  }
}

export const pyodideClient = new PyodideClient();
