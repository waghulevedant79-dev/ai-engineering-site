"use client";

import React from "react";
import { SceneProps } from "@/data/types";
import {
  SceneLLMLoop,
  SceneTokens,
  SceneContextWindow,
  SceneFewShot,
  SceneCoT,
  SceneStructured,
} from "./foundations";
import { SceneEmbeddings, SceneSemanticSearch, SceneRAGPipeline } from "./rag";
import { ScenePretrainFinetune, SceneLoRA, SceneRLHF } from "./finetuning";
import { SceneToolCalling, SceneReAct, SceneAgentMemory } from "./agents";
import { SceneEvals, SceneJudge, SceneTracing } from "./evals";
import { SceneKVCache, SceneQuantization, SceneLatencyCost } from "./serving";
import { SceneChatbot, SceneRAGSystem, SceneAgentPlatform } from "./systems";

export const SCENES: Record<string, React.ComponentType<SceneProps>> = {
  "how-llm-answers": SceneLLMLoop,
  tokens: SceneTokens,
  "context-window": SceneContextWindow,
  "few-shot": SceneFewShot,
  "chain-of-thought": SceneCoT,
  "structured-output": SceneStructured,
  embeddings: SceneEmbeddings,
  "semantic-search": SceneSemanticSearch,
  "rag-pipeline": SceneRAGPipeline,
  "pretrain-vs-finetune": ScenePretrainFinetune,
  lora: SceneLoRA,
  rlhf: SceneRLHF,
  "tool-calling": SceneToolCalling,
  "react-loop": SceneReAct,
  "agent-memory": SceneAgentMemory,
  "building-evals": SceneEvals,
  "llm-as-judge": SceneJudge,
  "tracing-drift": SceneTracing,
  "kv-cache-batching": SceneKVCache,
  quantization: SceneQuantization,
  "latency-cost": SceneLatencyCost,
  "design-chatbot": SceneChatbot,
  "design-rag": SceneRAGSystem,
  "design-agent-platform": SceneAgentPlatform,
};
