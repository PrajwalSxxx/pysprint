"use client";

import React, { use } from "react";
import { useSearchParams } from "next/navigation";
import { LearningWorkspace } from "@/components/workspace/LearningWorkspace";

export default function ShareableTopicIndexPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = use(params);
  const searchParams = useSearchParams();
  const groupParam = searchParams.get("group");

  return (
    <LearningWorkspace
      slugOrTopic={decodeURIComponent(topic)}
      initialStepOneBased={1}
      urlMode="learn"
      presenterGroupId={groupParam}
    />
  );
}
