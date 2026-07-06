import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

describe('prisma schema', () => {
  const schemaPath = join(dirname(fileURLToPath(import.meta.url)), '../prisma/schema.prisma');
  const schema = readFileSync(schemaPath, 'utf8');
  const modelBlock = (modelName: string) => schema.match(new RegExp(`model ${modelName} \\{([\\s\\S]*?)\\n\\}`))?.[1] ?? '';

  it('contains the P0 governance entities', () => {
    expect(schema).toContain('model GenerationRun');
    expect(schema).toContain('model Job');
    expect(schema).toContain('model QaReport');
    expect(schema).toContain('model Version');
    expect(schema).toContain('model FieldLock');
  });

  it('contains skill management entities and generation metadata fields', () => {
    expect(schema).toContain('model Skill');
    expect(schema).toContain('model SkillBinding');
    expect(schema).toContain('skillIds');
    expect(schema).toContain('parameters');
    expect(schema).toContain('providerId');
    expect(schema).toContain('modelName');
  });

  it('contains model profile configuration for cloud provider adapters', () => {
    expect(schema).toContain('model ModelProfile');
    expect(schema).toContain('providerId');
    expect(schema).toContain('apiKeyEnvVar');
    expect(schema).toContain('defaultParameters');
  });

  it('contains persistent history entities for analysis results and generated prompts', () => {
    const generatedPromptModel = modelBlock('GeneratedPrompt');

    expect(schema).toContain('model AnalysisResult');
    expect(schema).toContain('inputKind');
    expect(schema).toContain('skillMatches');
    expect(schema).toContain('professionalAdvice');
    expect(schema).toContain('copyReadyPrompt');
    expect(schema).toContain('model GeneratedPrompt');
    expect(schema).toContain('promptPackageId');
    expect(schema).toContain('targetModelFamily');
    expect(schema).toContain('chinesePrompt');
    expect(schema).toContain('deliveryStatus');
    expect(generatedPromptModel).toContain('skillIds');
    expect(generatedPromptModel).toContain('versionSource');
    expect(generatedPromptModel).toContain('editedFromPromptPackageId');
    expect(generatedPromptModel).toContain('editedPromptFields');
    expect(generatedPromptModel).toContain('editSummary');
    expect(generatedPromptModel).toContain('qaReportId');
    expect(generatedPromptModel).toContain('qaSummary');
  });

  it('contains extensible MVP data models from the product objective', () => {
    expect(schema).toContain('model InputContent');
    expect(schema).toContain('contentKind');
    expect(schema).toContain('analysisStatus');
    expect(schema).toContain('model PromptTemplate');
    expect(schema).toContain('templateText');
    expect(schema).toContain('qualityCriteria');
    expect(schema).toContain('model UserPreference');
    expect(schema).toContain('defaultProviderId');
    expect(schema).toContain('defaultModelName');
  });
});
