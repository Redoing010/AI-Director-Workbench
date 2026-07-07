import type { ModelProviderId } from '@aidir/core';
import type { ModelProfileRepository } from '../repositories/model-profiles';

export type NormalizedModelParameters = {
  effectiveParameters: Record<string, unknown>;
  passthroughParameters: Record<string, unknown>;
  modelProfile: {
    modelProfileId: string | null;
    providerId: ModelProviderId;
    modelName: string;
    matched: boolean;
    supportedParameters: string[];
    defaultParameters: Record<string, unknown>;
    effectiveParameters: Record<string, unknown>;
    passthroughParameters: Record<string, unknown>;
    droppedParameters: Record<string, unknown>;
    requestedParameters: Record<string, unknown>;
  };
};

const governanceParameterKeys = new Set(['workflow', 'sourceGenerationRunId', 'missingItems']);

export function normalizeModelParameters(
  repo: ModelProfileRepository | undefined,
  input: {
    providerId: ModelProviderId;
    modelName: string;
    taskType: string;
    parameters: Record<string, unknown>;
  }
): NormalizedModelParameters {
  const profile = repo?.find({
    providerId: input.providerId,
    modelName: input.modelName,
    taskType: input.taskType
  });

  if (!profile) {
    return {
      effectiveParameters: input.parameters,
      passthroughParameters: {},
      modelProfile: {
        modelProfileId: null,
        providerId: input.providerId,
        modelName: input.modelName,
        matched: false,
        supportedParameters: [],
        defaultParameters: {},
        effectiveParameters: input.parameters,
        passthroughParameters: {},
        droppedParameters: {},
        requestedParameters: input.parameters
      }
    };
  }

  const supportedParameters = new Set(profile.supportedParameters);
  const effectiveParameters: Record<string, unknown> = { ...profile.defaultParameters };
  const passthroughParameters: Record<string, unknown> = {};
  const droppedParameters: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(input.parameters)) {
    if (supportedParameters.has(key)) {
      effectiveParameters[key] = value;
    } else if (governanceParameterKeys.has(key)) {
      passthroughParameters[key] = value;
    } else {
      droppedParameters[key] = value;
    }
  }

  return {
    effectiveParameters,
    passthroughParameters,
    modelProfile: {
      modelProfileId: profile.modelProfileId,
      providerId: profile.providerId,
      modelName: profile.modelName,
      matched: true,
      supportedParameters: profile.supportedParameters,
      defaultParameters: profile.defaultParameters,
      effectiveParameters,
      passthroughParameters,
      droppedParameters,
      requestedParameters: input.parameters
    }
  };
}
