import { createHash } from 'node:crypto';
import type { ShotProductionPackage } from '@aidir/core';
import { createModelProvider, type ProviderInput } from './model-provider';

export function hashText(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export async function generateShotPackage(input: ProviderInput) {
  const provider = createModelProvider({
    providerId: input.providerId,
    modelName: input.modelName
  });
  const output = await provider.generate(input);
  const now = new Date().toISOString();
  const sourceRefs = [
    {
      sourceType: 'script_document',
      sourceId: 'inline',
      startOffset: 0,
      endOffset: input.scriptExcerpt.length
    }
  ];

  const section = (content: string): ShotProductionPackage['sections']['directorAnalysis'] => ({
    content,
    status: 'generated',
    sourceRefs,
    createdFromRunId: null,
    updatedBy: null,
    updatedAt: now
  });
  const pkg: ShotProductionPackage = {
    packageId: `pkg_${input.shot.shotId}`,
    shotId: input.shot.shotId,
    sections: {
      directorAnalysis: section(output.content.directorAnalysis ?? 'No director analysis generated.'),
      actorBlocking: section(output.content.actorBlocking ?? 'No actor blocking generated.'),
      staging: section(output.content.staging ?? 'No staging generated.'),
      cameraPlan: section(output.content.cameraPlan ?? 'No camera plan generated.'),
      lightingPlan: section(output.content.lightingPlan ?? 'No lighting plan generated.'),
      soundPlan: section(output.content.soundPlan ?? 'No sound plan generated.'),
      axisPlan: section(output.content.axisPlan ?? 'No axis plan generated.')
    },
    blenderPrevizId: null,
    promptPackageId: null,
    qaReportId: null,
    completenessScore: 86,
    status: 'generated',
    createdFromRunId: null,
    updatedFromRunId: null
  };

  return {
    providerOutput: output,
    package: pkg,
    inputHash: hashText(JSON.stringify(input)),
    outputHash: hashText(JSON.stringify(output.content)),
    providerExecution: {
      providerId: output.providerId,
      modelName: output.modelName,
      adapterName: output.adapterName,
      adapterProtocol: output.adapterProtocol,
      executionMode: output.executionMode,
      mode: output.mode,
      status: output.status,
      errorClass: output.errorClass,
      safeMessage: output.safeMessage,
      retryable: output.retryable,
      usage: output.usage,
      cost: output.cost,
      apiKeyEnvVar: output.apiKeyEnvVar,
      endpointUrl: output.endpointUrl,
      responseId: output.responseId,
      warnings: output.warnings
    }
  };
}
