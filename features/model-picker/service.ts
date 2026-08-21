import { FreeModel } from "./types";

export interface ExtendedFreeModel extends FreeModel {
  readonly isDefault?: boolean;
  readonly contextRatio: number; // 0 to 1 relative to 1M
}

export const FREE_MODELS_CATALOG: readonly ExtendedFreeModel[] = [
  {
    id: "nvidia/nemotron-3-ultra-550b-a55b:free",
    name: "Nemotron 3 Ultra",
    vendor: "NVIDIA",
    initial: "N",
    contextLength: 1000000,
    formattedContext: "1M",
    description: "NVIDIA's flagship high-throughput model with a 1M token context window.",
    pricing: { prompt: "$0.0000", completion: "$0.0000" },
    isDefault: true,
    contextRatio: 1.0,
  },
  {
    id: "google/gemma-4-26b-a4b-it:free",
    name: "Gemma 4 26B A4B",
    vendor: "Google",
    initial: "G",
    contextLength: 262144,
    formattedContext: "262K",
    description: "Google's high-efficiency lightweight architecture optimized for fast reasoning.",
    pricing: { prompt: "$0.0000", completion: "$0.0000" },
    isDefault: true,
    contextRatio: 0.262,
  },
  {
    id: "google/gemma-4-31b-it:free",
    name: "Gemma 4 31B",
    vendor: "Google",
    initial: "G",
    contextLength: 262144,
    formattedContext: "262K",
    description: "Google's 31B open foundation model for deep instruction adherence.",
    pricing: { prompt: "$0.0000", completion: "$0.0000" },
    contextRatio: 0.262,
  },
  {
    id: "poolside/laguna-s-2.1:free",
    name: "Laguna S 2.1",
    vendor: "Poolside",
    initial: "P",
    contextLength: 262144,
    formattedContext: "262K",
    description: "Specialized software development foundation model with deep context.",
    pricing: { prompt: "$0.0000", completion: "$0.0000" },
    isDefault: true,
    contextRatio: 0.262,
  },
  {
    id: "poolside/laguna-xs-2.1:free",
    name: "Laguna XS 2.1",
    vendor: "Poolside",
    initial: "P",
    contextLength: 262144,
    formattedContext: "262K",
    description: "Compact software engineering code reasoning model.",
    pricing: { prompt: "$0.0000", completion: "$0.0000" },
    contextRatio: 0.262,
  },
  {
    id: "inclusionai/ling-3.0-flash:free",
    name: "Ling-3.0-flash",
    vendor: "inclusionai",
    initial: "I",
    contextLength: 262144,
    formattedContext: "262K",
    description: "Ultra fast inference model optimized for multi-turn dialogues.",
    pricing: { prompt: "$0.0000", completion: "$0.0000" },
    contextRatio: 0.262,
  },
  {
    id: "nvidia/nemotron-3-super:free",
    name: "Nemotron 3 Super",
    vendor: "NVIDIA",
    initial: "N",
    contextLength: 262144,
    formattedContext: "262K",
    description: "NVIDIA's dense instruction model with high throughput.",
    pricing: { prompt: "$0.0000", completion: "$0.0000" },
    contextRatio: 0.262,
  },
  {
    id: "meta-llama/llama-3.3-70b-instruct:free",
    name: "Llama 3.3 70B",
    vendor: "Meta",
    initial: "M",
    contextLength: 131072,
    formattedContext: "128K",
    description: "Meta's flagship open-weights 70B parameter model.",
    pricing: { prompt: "$0.0000", completion: "$0.0000" },
    contextRatio: 0.131,
  },
  {
    id: "deepseek/deepseek-r1:free",
    name: "DeepSeek R1",
    vendor: "DeepSeek",
    initial: "D",
    contextLength: 64000,
    formattedContext: "64K",
    description: "Reinforcement-learning driven reasoning model.",
    pricing: { prompt: "$0.0000", completion: "$0.0000" },
    contextRatio: 0.064,
  },
  {
    id: "mistralai/mistral-small-24b-instruct:free",
    name: "Mistral Small 24B",
    vendor: "Mistral",
    initial: "M",
    contextLength: 32768,
    formattedContext: "32K",
    description: "Enterprise-grade multilingual reasoning model by Mistral AI.",
    pricing: { prompt: "$0.0000", completion: "$0.0000" },
    contextRatio: 0.032,
  },
  {
    id: "qwen/qwen-2.5-coder-32b-instruct:free",
    name: "Qwen 2.5 Coder 32B",
    vendor: "Qwen",
    initial: "Q",
    contextLength: 32768,
    formattedContext: "32K",
    description: "Alibaba Cloud's specialized programming code model.",
    pricing: { prompt: "$0.0000", completion: "$0.0000" },
    contextRatio: 0.032,
  },
];

export const FALLBACK_FREE_MODELS: readonly FreeModel[] = FREE_MODELS_CATALOG;

export function formatContextLength(tokens: number): string {
  if (tokens >= 1000000) {
    return `${(tokens / 1000000).toFixed(0)}M`;
  }
  if (tokens >= 1000) {
    return `${Math.round(tokens / 1024)}K`;
  }
  return `${tokens}`;
}

export async function fetchFreeModels(): Promise<readonly ExtendedFreeModel[]> {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/models", {
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return FREE_MODELS_CATALOG;
    }

    const data = await res.json();
    const rawList: any[] = data.data || [];

    const freeModels = rawList
      .filter((m) => {
        const isFreePrice =
          m.pricing?.prompt === "0" && m.pricing?.completion === "0";
        const isFreeTag = m.id.endsWith(":free");
        return isFreePrice || isFreeTag;
      })
      .map((m) => {
        const vendor = m.id.split("/")[0] || "AI";
        const cleanVendor = vendor.charAt(0).toUpperCase() + vendor.slice(1);
        const name = m.name || m.id;
        const initial = cleanVendor.charAt(0).toUpperCase();
        const contextLength = m.context_length || 32768;

        return {
          id: m.id,
          name: name.split(":")[1]?.trim() || name,
          vendor: cleanVendor,
          initial,
          contextLength,
          formattedContext: formatContextLength(contextLength),
          description:
            m.description ||
            `Free-tier high performance AI model by ${cleanVendor}.`,
          pricing: {
            prompt: "$0.0000",
            completion: "$0.0000",
          },
          contextRatio: Math.min(1.0, contextLength / 1000000),
        };
      })
      .sort((a, b) => b.contextLength - a.contextLength);

    if (freeModels.length === 0) {
      return FREE_MODELS_CATALOG;
    }

    // Merge fallback catalog
    const existingIds = new Set(freeModels.map((m) => m.id));
    const combined = [
      ...freeModels,
      ...FREE_MODELS_CATALOG.filter((fm) => !existingIds.has(fm.id)),
    ].sort((a, b) => b.contextLength - a.contextLength);

    return combined;
  } catch {
    return FREE_MODELS_CATALOG;
  }
}