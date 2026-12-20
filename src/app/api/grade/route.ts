import { NextResponse } from "next/server";
import { spawnSync } from "child_process";
import { getSessionUser } from "@/lib/auth";
import { getProblemBySlug } from "@/lib/curriculum";
import { normalizeOutput } from "@/lib/utils";

/**
 * Optional isolated server-side grading endpoint for hidden test cases.
 * Active only when ENABLE_SERVER_GRADER === 'true' in local/containerized environments.
 */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (process.env.ENABLE_SERVER_GRADER !== "true") {
    return NextResponse.json({ available: false, reason: "Server-side grader disabled; using isolated Pyodide Web Worker." });
  }

  const body = await req.json();
  const problem = getProblemBySlug(body.problemSlug);
  if (!problem) return NextResponse.json({ error: "Problem not found" }, { status: 404 });

  const code = String(body.code || "");
  if (code.length > 30000) {
    return NextResponse.json({ error: "Code exceeds maximum allowed size." }, { status: 400 });
  }

  const pythonBin = process.env.PYTHON_BIN || "python";
  const results = [];
  for (let i = 0; i < problem.tests.length; i++) {
    const tc = problem.tests[i];
    const start = Date.now();
    const proc = spawnSync(pythonBin, ["-I", "-c", code], {
      input: tc.input,
      encoding: "utf-8",
      timeout: 3000,
      maxBuffer: 100 * 1024,
      env: { PATH: process.env.PATH || "", PYTHONIOENCODING: "utf-8", NODE_ENV: process.env.NODE_ENV || "production" },
    });
    const runtimeMs = Date.now() - start;
    const timedOut = Boolean(proc.error && (proc.error as NodeJS.ErrnoException).code === "ETIMEDOUT");
    const actualNorm = normalizeOutput(proc.stdout || "");
    const expNorm = normalizeOutput(tc.expected);
    const passed = !timedOut && proc.status === 0 && actualNorm === expNorm;

    results.push({
      index: i + 1,
      input: tc.hidden ? "(Hidden test case)" : tc.input,
      expected: tc.hidden && passed ? "(Hidden)" : tc.expected,
      actual: (proc.stdout || "").trim(),
      passed,
      hidden: Boolean(tc.hidden),
      error: timedOut
        ? "Time Limit Exceeded (3s)"
        : proc.status !== 0
        ? (proc.stderr || "Runtime error").trim().slice(0, 600)
        : null,
      runtimeMs,
    });
  }

  return NextResponse.json({ available: true, results });
}
