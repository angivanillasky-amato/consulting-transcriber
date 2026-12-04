import { describe, expect, it } from "vitest";
import { AI_MODELS, AUDIO_LIMITS, USAGE_LIMITS } from "./ai";

describe("AI_MODELS", () => {
  it("uses only EU-hosted models (GDPR: fiscal client data)", () => {
    for (const model of Object.values(AI_MODELS)) {
      expect(model.region).toBe("EU");
    }
  });

  it("has a non-empty gateway id for every model", () => {
    for (const model of Object.values(AI_MODELS)) {
      expect(model.gatewayId.trim()).not.toBe("");
    }
  });

  it("prices transcription per audio second", () => {
    expect(AI_MODELS.transcription.pricing.kind).toBe("per_audio_second");
  });

  it("prices speaker labeling per token", () => {
    expect(AI_MODELS.speakerLabeling.pricing.kind).toBe("per_token");
  });

  it("has positive prices", () => {
    for (const model of Object.values(AI_MODELS)) {
      const prices =
        model.pricing.kind === "per_audio_second"
          ? [model.pricing.usdPerAudioSecond]
          : [model.pricing.usdPerMillionInputTokens, model.pricing.usdPerMillionOutputTokens];
      for (const price of prices) {
        expect(price).toBeGreaterThan(0);
      }
    }
  });
});

describe("USAGE_LIMITS", () => {
  it("has a positive monthly budget that blocks calls when exceeded", () => {
    expect(USAGE_LIMITS.monthlyBudgetUsd).toBeGreaterThan(0);
    expect(USAGE_LIMITS.blockWhenBudgetExceeded).toBe(true);
  });

  it("warns strictly before the budget is reached", () => {
    expect(USAGE_LIMITS.budgetWarningRatio).toBeGreaterThan(0);
    expect(USAGE_LIMITS.budgetWarningRatio).toBeLessThan(1);
  });

  it("allows a positive whole number of transcriptions per day", () => {
    expect(Number.isInteger(USAGE_LIMITS.maxTranscriptionsPerUserPerDay)).toBe(true);
    expect(USAGE_LIMITS.maxTranscriptionsPerUserPerDay).toBeGreaterThan(0);
  });
});

describe("AUDIO_LIMITS", () => {
  it("accepts recordings up to 60 minutes", () => {
    expect(AUDIO_LIMITS.maxDurationSeconds).toBe(3600);
  });

  it("has a positive upload chunk size for the gateway", () => {
    expect(Number.isInteger(AUDIO_LIMITS.maxGatewayUploadBytes)).toBe(true);
    expect(AUDIO_LIMITS.maxGatewayUploadBytes).toBeGreaterThan(0);
  });
});
