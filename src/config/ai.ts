/**
 * Single source of truth for AI models, prices and usage limits.
 * Change models or limits here only; the rest of the code reads from this file.
 *
 * Prices come from the nexos.ai model catalog (https://docs.nexos.ai/models/readme.md),
 * read on 2026-12-04. Values are in USD.
 *
 * TODO(step 1/4): confirm the exact `gatewayId` of each EU deployment with
 * GET https://api.nexos.ai/v1/models once the nexos.ai API key is available.
 */

export type ModelRegion = "EU" | "US" | "OTHER";

export type ModelPricing =
  | { kind: "per_audio_second"; usdPerAudioSecond: number }
  | {
      kind: "per_token";
      usdPerMillionInputTokens: number;
      usdPerMillionOutputTokens: number;
    };

export interface AiModelConfig {
  /** Model identifier sent to the nexos.ai gateway. */
  gatewayId: string;
  /** Human-readable name shown in the admin dashboard. */
  displayName: string;
  region: ModelRegion;
  pricing: ModelPricing;
}

export const AI_MODELS = {
  /** Decision D1: Whisper hosted on Azure EU via nexos.ai. */
  transcription: {
    gatewayId: "Whisper",
    displayName: "Whisper 1 (Azure EU)",
    region: "EU",
    pricing: { kind: "per_audio_second", usdPerAudioSecond: 0.00012222 },
  },
  /** Decision D2: GPT-4.1 mini hosted on Azure EU labels Consultant/Client turns. */
  speakerLabeling: {
    gatewayId: "GPT 4.1 mini",
    displayName: "GPT-4.1 mini (Azure EU)",
    region: "EU",
    pricing: {
      kind: "per_token",
      usdPerMillionInputTokens: 0.44,
      usdPerMillionOutputTokens: 1.76,
    },
  },
} as const satisfies Record<string, AiModelConfig>;

export type AiOperation = keyof typeof AI_MODELS;

/**
 * Decision D5, option 1.
 * The monthly budget is a hard stop: before each AI call the app adds the call's
 * estimated cost to the month's spend and refuses the call if the total would exceed it.
 * This matters because the daily limit alone allows more (10 x 60 min ≈ 4.4 USD/day).
 */
export const USAGE_LIMITS = {
  monthlyBudgetUsd: 5,
  blockWhenBudgetExceeded: true,
  /** Show a warning in the admin dashboard above this share of the monthly budget. */
  budgetWarningRatio: 0.8,
  maxTranscriptionsPerUserPerDay: 10,
} as const;

export const AUDIO_LIMITS = {
  /** Longest accepted recording (requirement: consultations up to 60 minutes). */
  maxDurationSeconds: 3600,
  /**
   * Largest audio piece sent to the transcription endpoint in one request;
   * longer audio is split into pieces below this size.
   * TODO(step 4): verify the real nexos.ai/Whisper limit (usually 25 MB).
   */
  maxGatewayUploadBytes: 25 * 1024 * 1024,
} as const;
