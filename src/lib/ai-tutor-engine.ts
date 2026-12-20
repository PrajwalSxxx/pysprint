import { ALL_LESSONS, ALL_PROBLEMS, INTERVIEW_QAS } from "./curriculum";

export interface TutorMessage {
  role: "user" | "assistant";
  content: string;
}

export async function generateTutorReply(
  messages: TutorMessage[],
  context?: { code?: string; error?: string; topic?: string }
): Promise<{ reply: string; provider: "openai" | "gemini" | "local" }> {
  const latest = messages[messages.length - 1]?.content || "";

  // Optional live OpenAI provider
  if (process.env.OPENAI_API_KEY) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are PySprint Tutor, a friendly Python educator teaching Indian college students in simple English. Give hints and clear mental models before revealing full solutions. Keep answers structured and concise.",
            },
            ...messages.slice(-10),
            ...(context?.code
              ? [{ role: "user", content: `Student's current code:\n\`\`\`python\n${context.code}\n\`\`\`\nError: ${context.error || "None"}` }]
              : []),
          ],
          temperature: 0.4,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) return { reply, provider: "openai" };
      }
    } catch {
      // fall through to Gemini or local tutor
    }
  }

  // Optional live Gemini provider
  if (process.env.GEMINI_API_KEY) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `You are PySprint Tutor teaching Python in simple English to Indian college students. Encourage logical thinking before full code.\n\nQuestion: ${latest}\n${context?.code ? `Code:\n${context.code}` : ""}\n${context?.error ? `Error: ${context.error}` : ""}`,
                  },
                ],
              },
            ],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) return { reply, provider: "gemini" };
      }
    } catch {
      // fall through to local tutor
    }
  }

  // Rich deterministic offline curriculum tutor (transparently labeled as Offline Guide)
  return { reply: buildLocalTutorReply(latest, context), provider: "local" };
}

function buildLocalTutorReply(
  question: string,
  context?: { code?: string; error?: string; topic?: string }
): string {
  const q = question.toLowerCase();

  // Explain common runtime errors directly
  if (context?.error || q.includes("error") || q.includes("traceback") || q.includes("exception")) {
    const errText = `${context?.error || ""} ${q}`.toLowerCase();
    if (errText.includes("indentationerror")) {
      return `**IndentationError** — Python relies on 4 spaces per block.\n\n1. Check every line right after \`:\` (\`if\`, \`for\`, \`def\`, \`class\`).\n2. Avoid mixing tabs and spaces.\n3. Make sure sibling statements line up at the exact same column.`;
    }
    if (errText.includes("syntaxerror")) {
      return `**SyntaxError** — Python couldn't parse your code before running it.\n\nQuick checklist:\n- Missing \`:\` after \`if / elif / else / for / while / def / class\`?\n- Unclosed \`(\`, \`[\`, \`{\`, or quote?\n- Used \`=\` instead of \`==\` inside a condition?`;
    }
    if (errText.includes("zerodivisionerror")) {
      return `**ZeroDivisionError** — You tried dividing or taking modulo by \`0\`.\n\nFix: Guard before dividing:\n\`\`\`python\nif b == 0:\n    print("Cannot divide by zero")\nelse:\n    print(a / b)\n\`\`\``;
    }
    if (errText.includes("indexerror")) {
      return `**IndexError** — You accessed an index outside \`0 .. len(arr) - 1\`.\n\nCommon culprits:\n- \`arr[len(arr)]\` instead of \`arr[-1]\`.\n- Bubble sort loop going to \`n\` instead of \`n - 1\`.\n- Calling \`stack.pop()\` when the list is empty.`;
    }
    if (errText.includes("keyerror")) {
      return `**KeyError** — That dictionary key doesn't exist yet.\n\nFix: Use safe access:\n\`\`\`python\ncount = freq.get(key, 0) + 1\n\`\`\``;
    }
    if (errText.includes("valueerror")) {
      return `**ValueError** — Right data type, invalid value (most often \`int("abc")\` or \`int("3.5")\`).\n\nWrap risky conversions in \`try / except ValueError:\`.`;
    }
    if (errText.includes("typeerror")) {
      return `**TypeError** — Incompatible types or wrong number of function arguments.\n\nCheck:\n- Trying to add \`str + int\`? Convert with \`int()\` or \`str()\`.\n- Missing \`self\` on a class method?\n- Trying to mutate a string or tuple?`;
    }
    if (errText.includes("recursionerror")) {
      return `**RecursionError** — Your function called itself too many times without stopping.\n\n1. Check that your **base case** exists and runs first.\n2. Confirm the argument shrinks strictly toward the base case on every call.`;
    }
  }

  // Match curriculum lessons by keyword overlap
  const words = q.split(/\W+/).filter((w) => w.length >= 3);
  let bestLesson = null;
  let bestLessonScore = 0;
  for (const lesson of ALL_LESSONS) {
    const hay = `${lesson.title} ${lesson.topic} ${lesson.explanation}`.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (lesson.title.toLowerCase().includes(w)) score += 3;
      else if (hay.includes(w)) score += 1;
    }
    if (score > bestLessonScore) {
      bestLessonScore = score;
      bestLesson = lesson;
    }
  }

  if (bestLesson && bestLessonScore >= 3) {
    return [
      `### ${bestLesson.title} *(Day ${bestLesson.day} · Offline Curriculum Guide)*`,
      bestLesson.explanation,
      `**Real-life analogy:** ${bestLesson.analogy}`,
      `**Syntax:**\n\`\`\`python\n${bestLesson.syntax}\n\`\`\``,
      `**Common mistake to watch out for:** ${bestLesson.commonMistakes[0] || "Check boundary conditions carefully."}`,
      `Open the full interactive lesson: **[/lessons/${bestLesson.slug}](/lessons/${bestLesson.slug})** or step through it live in the **Visual Learning Lab**.`,
    ].join("\n\n");
  }

  // Match interview Q&A bank
  let bestQA = null;
  let bestQAScore = 0;
  for (const qa of INTERVIEW_QAS) {
    const hay = `${qa.question} ${qa.category}`.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (hay.includes(w)) score += 2;
    }
    if (score > bestQAScore) {
      bestQAScore = score;
      bestQA = qa;
    }
  }

  if (bestQA && bestQAScore >= 4) {
    return `### ${bestQA.question} *(Offline Curriculum Guide)*\n\n${bestQA.answer}${
      bestQA.codeExample ? `\n\n\`\`\`python\n${bestQA.codeExample}\n\`\`\`` : ""
    }`;
  }

  // Match practice problem hint
  const matchedProb = ALL_PROBLEMS.find((p) =>
    q.includes(p.title.toLowerCase().slice(0, Math.min(12, p.title.length)))
  );
  if (matchedProb) {
    return `### Hint for **${matchedProb.title}**\n\n1. **Concept:** ${matchedProb.hints[0]}\n2. **Pattern:** ${matchedProb.hints[1]}\n3. **Complexity target:** Time \`${matchedProb.timeComplexity}\`, Space \`${matchedProb.spaceComplexity}\`.\n\nTry coding it in [/practice/${matchedProb.slug}](/practice/${matchedProb.slug}) before checking Hint 3!`;
  }

  return [
    `I'm running in **Offline Curriculum Guide** mode (no external LLM API key configured in \`.env\`).`,
    `Try asking me about:`,
    `- Any concept from the 5-day curriculum (e.g., *"explain recursion"*, *"difference between list and tuple"*, *"how does super() work?"*, *"what is binary search?"*)`,
    `- Any Python error (paste the error like \`IndentationError\`, \`KeyError\`, \`IndexError\`, \`TypeError\`, \`RecursionError\`)`,
    `- Any problem title from the Practice Arena for progressive hints`,
    `To connect a live LLM, set \`OPENAI_API_KEY\` or \`GEMINI_API_KEY\` in your environment.`,
  ].join("\n\n");
}
