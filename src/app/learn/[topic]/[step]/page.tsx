"use client";

import React, { use } from "react";
import { useSearchParams } from "next/navigation";
import { LearningWorkspace } from "@/components/workspace/LearningWorkspace";

export default function ShareableTopicStepPage({
  params,
}: {
  params: Promise<{ topic: string; step: string }>;
}) {
  const { topic, step } = use(params);
  const searchParams = useSearchParams();
  const groupParam = searchParams.get("group");
  const stepNum = Number(step);

  return (
    <LearningWorkspace
      slugOrTopic={decodeURIComponent(topic)}
      initialStepOneBased={Number.isFinite(stepNum) && stepNum >= 1 ? stepNum : 1}
      urlMode="learn"
      presenterGroupId={groupParam}
    />
  );
}
