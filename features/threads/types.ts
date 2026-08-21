export interface ThreadMessage {
  readonly id: string;
  readonly modelId: string;
  readonly content: string;
  readonly ttftMs: number | null;
  readonly tokensPerSec: number | null;
  readonly totalTokens: number | null;
  readonly status: string;
}

export interface ThreadVote {
  readonly selectedModelId: string;
}

export interface ThreadTurn {
  readonly id: string;
  readonly prompt: string;
  readonly turnIndex: number;
  readonly messages: readonly ThreadMessage[];
  readonly votes: readonly ThreadVote[];
}

export interface ThreadData {
  readonly id: string;
  readonly title: string;
  readonly userId: string | null;
  readonly turns: readonly ThreadTurn[];
}