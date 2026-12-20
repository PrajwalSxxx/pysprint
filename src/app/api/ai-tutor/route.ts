import { NextResponse } from "next/server";
import { generateTutorReply, type TutorMessage } from "@/lib/ai-tutor-engine";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages: TutorMessage[] = Array.isArray(body.messages) ? body.messages : [];
    if (!messages.length) {
      return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
    }
    const result = await generateTutorReply(messages, body.context);
    return NextResponse.json(result);
  } catch (err) {
    console.error("ai-tutor error", err);
    return NextResponse.json({ error: "Tutor temporarily unavailable." }, { status: 500 });
  }
}
