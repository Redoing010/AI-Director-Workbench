import { createHash } from 'node:crypto';
import { MockProvider, type ProviderInput } from './model-provider';

export function hashText(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export async function generateShotPackage(input: ProviderInput) {
  const provider = new MockProvider();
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

  return {
    providerOutput: output,
    package: {
      packageId: `pkg_${input.shot.shotId}`,
      shotId: input.shot.shotId,
      sections: Object.fromEntries(
        Object.entries(output.content).map(([key, content]) => [
          key,
          {
            content,
            status: 'generated',
            sourceRefs,
            createdFromRunId: null,
            updatedBy: null,
            updatedAt: now
          }
        ])
      ),
      blenderPrevizId: null,
      promptPackageId: null,
      qaReportId: null,
      completenessScore: 86,
      status: 'generated',
      createdFromRunId: null,
      updatedFromRunId: null
    },
    inputHash: hashText(JSON.stringify(input)),
    outputHash: hashText(JSON.stringify(output.content))
  };
}
