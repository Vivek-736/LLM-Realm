import { notFound } from "next/navigation";
import { ThreadView } from "@/features/threads/components/thread-view";
import { ThreadData } from "@/features/threads/types";
import { prisma } from "@/lib/prisma";

interface ThreadPageProps {
  readonly params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ThreadPageProps) {
  const { id } = await params;
  const thread = await prisma.thread.findUnique({
    where: { id },
    select: { title: true },
  });

  if (!thread) {
    return { title: "Thread Not Found - LLM Realm" };
  }

  return {
    title: `${thread.title} - LLM Realm`,
    description: `Side-by-side benchmark response thread in LLM Realm.`,
  };
}

export default async function ThreadPage({ params }: ThreadPageProps) {
  const { id } = await params;

  const thread = await prisma.thread.findUnique({
    where: { id },
    include: {
      turns: {
        orderBy: { turnIndex: "asc" },
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
          },
          votes: true,
        },
      },
    },
  });

  if (!thread) {
    notFound();
  }

  const initialThread: ThreadData = {
    id: thread.id,
    title: thread.title,
    userId: thread.userId,
    turns: thread.turns.map((turn: {
      id: string;
      prompt: string;
      turnIndex: number;
      messages: {
        id: string;
        modelId: string;
        content: string;
        ttftMs: number | null;
        tokensPerSec: number | null;
        totalTokens: number | null;
        status: string;
      }[];
      votes: {
        selectedModelId: string;
      }[];
    }) => ({
      id: turn.id,
      prompt: turn.prompt,
      turnIndex: turn.turnIndex,
      messages: turn.messages.map((msg: {
        id: string;
        modelId: string;
        content: string;
        ttftMs: number | null;
        tokensPerSec: number | null;
        totalTokens: number | null;
        status: string;
      }) => ({
        id: msg.id,
        modelId: msg.modelId,
        content: msg.content,
        ttftMs: msg.ttftMs,
        tokensPerSec: msg.tokensPerSec,
        totalTokens: msg.totalTokens,
        status: msg.status,
      })),
      votes: turn.votes.map((vote: { selectedModelId: string }) => ({
        selectedModelId: vote.selectedModelId,
      })),
    })),
  };

  return <ThreadView initialThread={initialThread} />;
}