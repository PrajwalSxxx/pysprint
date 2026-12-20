"use client";

import React, { use } from "react";
import { useSearchParams } from "next/navigation";
import { LearningWorkspace } from "@/components/workspace/LearningWorkspace";

export default function LessonSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const searchParams = useSearchParams();
  const stepParam = Number(searchParams.get("step") || "1");
  const groupParam = searchParams.get("group");

  return (
    <LearningWorkspace
      slugOrTopic={slug}
      initialStepOneBased={Number.isFinite(stepParam) && stepParam >= 1 ? stepParam : 1}
      urlMode="lessons"
      presenterGroupId={groupParam}
    />
  );
}
