import { NextResponse } from "next/server";
import { generateTutorReply, type TutorMessage } from "@/lib/ai-tutor-engine";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    let messages: TutorMessage[] = Array.isArray(body.messages) ? body.messages : [];

    if (!messages.length && typeof body.prompt === "string" && body.prompt.trim()) {
      const codeSnippet = typeof body.code === "string" && body.code.trim() ? `\n\nCode:\n${body.code}` : "";
      messages = [{ role: "user", content: `${body.prompt.trim()}${codeSnippet}` }];
    }

    if (!messages.length) {
      return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
    }

    const context = body.context || {
      mode: body.mode,
      lessonSlug: body.lessonSlug,
    };
    const result = await generateTutorReply(messages, context);
    return NextResponse.json(result);
  } catch (err) {
    console.error("ai-tutor error", err);
    return NextResponse.json({ error: "Tutor temporarily unavailable." }, { status: 500 });
  }
}
