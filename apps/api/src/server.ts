import cors from '@fastify/cors';
import { sampleShotPackage } from '@aidir/core';
import Fastify from 'fastify';
import { ZodError } from 'zod';
import { FileAnalysisResultRepository, MemoryAnalysisResultRepository } from './repositories/analysis-results';
import {
  FileGeneratedPromptRepository,
  MemoryGeneratedPromptRepository,
  PrismaGeneratedPromptRepository
} from './repositories/generated-prompts';
import {
  FileGenerationRunRepository,
  MemoryGenerationRunRepository,
  PrismaGenerationRunRepository
} from './repositories/generation-runs';
import { FileInputContentRepository, MemoryInputContentRepository } from './repositories/input-contents';
import { MemoryJobRepository } from './repositories/jobs';
import {
  FileModelPromptPackageRepository,
  MemoryModelPromptPackageRepository,
  PrismaModelPromptPackageRepository
} from './repositories/model-prompt-packages';
import { MemoryModelProfileRepository } from './repositories/model-profiles';
import { FileProjectRepository, MemoryProjectRepository } from './repositories/projects';
import { MemoryPromptTemplateRepository } from './repositories/prompt-templates';
import { FileReviewResultRepository, MemoryReviewResultRepository, PrismaReviewResultRepository } from './repositories/review-results';
import { FileScriptRepository, MemoryScriptRepository } from './repositories/scripts';
import {
  FileShotExecutionPackageRepository,
  MemoryShotExecutionPackageRepository,
  PrismaShotExecutionPackageRepository
} from './repositories/shot-execution-packages';
import { FileShotPackageRepository, MemoryShotPackageRepository } from './repositories/shot-packages';
import { FileSkillRepository, MemorySkillRepository } from './repositories/skills';
import {
  FileSkillInvocationTraceRepository,
  MemorySkillInvocationTraceRepository,
  PrismaSkillInvocationTraceRepository
} from './repositories/skill-invocation-traces';
import { FileUserPreferenceRepository, MemoryUserPreferenceRepository } from './repositories/user-preferences';
import { FileVersionRepository, MemoryVersionRepository } from './repositories/versions';
import { exportRoutes } from './routes/export';
import { generatedPromptRoutes } from './routes/generated-prompts';
import { generationRunRoutes } from './routes/generation-runs';
import { healthRoutes } from './routes/health';
import { inputContentRoutes } from './routes/input-contents';
import { intakeRoutes } from './routes/intake';
import { jobRoutes } from './routes/jobs';
import { modelProfileRoutes } from './routes/model-profiles';
import { packageGovernanceRoutes } from './routes/package-governance';
import { packageRoutes } from './routes/packages';
import { phase2PersistenceRoutes } from './routes/phase2-persistence';
import { promptPackageRoutes } from './routes/prompt-package';
import { promptTemplateRoutes } from './routes/prompt-templates';
import { projectRoutes } from './routes/projects';
import { qaRoutes } from './routes/qa';
import { scriptRoutes } from './routes/scripts';
import { skillRoutes } from './routes/skills';
import { userPreferenceRoutes } from './routes/user-preferences';
import { versionRoutes } from './routes/versions';
import { analysisResultRoutes } from './routes/analysis-results';

export type ServerOptions = {
  useMemoryStore?: boolean;
  dataDir?: string;
  prisma?: Phase2PrismaRuntimeClient;
};

export type Phase2PrismaRuntimeClient = ConstructorParameters<typeof PrismaShotExecutionPackageRepository>[0] &
  ConstructorParameters<typeof PrismaModelPromptPackageRepository>[0] &
  ConstructorParameters<typeof PrismaGenerationRunRepository>[0] &
  ConstructorParameters<typeof PrismaGeneratedPromptRepository>[0] &
  ConstructorParameters<typeof PrismaReviewResultRepository>[0] &
  ConstructorParameters<typeof PrismaSkillInvocationTraceRepository>[0];

export function createServer(options: ServerOptions = {}) {
  const app = Fastify({ logger: false });
  const useFileStore = Boolean(options.dataDir) && !options.useMemoryStore;
  const projectRepo = useFileStore ? new FileProjectRepository(options.dataDir!) : new MemoryProjectRepository();
  const analysisResultRepo = useFileStore
    ? new FileAnalysisResultRepository(options.dataDir!)
    : new MemoryAnalysisResultRepository();
  const scriptRepo = useFileStore ? new FileScriptRepository(options.dataDir!) : new MemoryScriptRepository();
  const generationRunRepo = options.prisma
    ? new PrismaGenerationRunRepository(options.prisma)
    : useFileStore
      ? new FileGenerationRunRepository(options.dataDir!)
    : new MemoryGenerationRunRepository();
  const generatedPromptRepo = options.prisma
    ? new PrismaGeneratedPromptRepository(options.prisma)
    : useFileStore
      ? new FileGeneratedPromptRepository(options.dataDir!)
    : new MemoryGeneratedPromptRepository();
  const inputContentRepo = useFileStore
    ? new FileInputContentRepository(options.dataDir!)
    : new MemoryInputContentRepository();
  const jobRepo = new MemoryJobRepository();
  const modelProfileRepo = new MemoryModelProfileRepository();
  const modelPromptPackageRepo = options.prisma
    ? new PrismaModelPromptPackageRepository(options.prisma)
    : useFileStore
      ? new FileModelPromptPackageRepository(options.dataDir!)
    : new MemoryModelPromptPackageRepository();
  const promptTemplateRepo = new MemoryPromptTemplateRepository();
  const reviewResultRepo = options.prisma
    ? new PrismaReviewResultRepository(options.prisma)
    : useFileStore
      ? new FileReviewResultRepository(options.dataDir!)
    : new MemoryReviewResultRepository();
  const shotExecutionPackageRepo = options.prisma
    ? new PrismaShotExecutionPackageRepository(options.prisma)
    : useFileStore
      ? new FileShotExecutionPackageRepository(options.dataDir!)
    : new MemoryShotExecutionPackageRepository();
  const shotPackageRepo = useFileStore
    ? new FileShotPackageRepository(options.dataDir!)
    : new MemoryShotPackageRepository();
  const skillRepo = useFileStore ? new FileSkillRepository(options.dataDir!) : new MemorySkillRepository();
  const skillInvocationTraceRepo = options.prisma
    ? new PrismaSkillInvocationTraceRepository(options.prisma)
    : useFileStore
      ? new FileSkillInvocationTraceRepository(options.dataDir!)
    : new MemorySkillInvocationTraceRepository();
  const userPreferenceRepo = useFileStore
    ? new FileUserPreferenceRepository(options.dataDir!)
    : new MemoryUserPreferenceRepository();
  const versionRepo = useFileStore ? new FileVersionRepository(options.dataDir!) : new MemoryVersionRepository();

  if (versionRepo.list({ entityType: 'package', entityId: sampleShotPackage.packageId }).length === 0) {
    versionRepo.create({
      entityType: 'package',
      entityId: sampleShotPackage.packageId,
      snapshot: sampleShotPackage,
      reason: 'demo package seed',
      createdBy: 'system'
    });
  }

  app.register(cors, { origin: true });
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      return reply.code(400).send({
        error: 'invalid_request',
        issues: error.issues
      });
    }

    return reply.send(error);
  });
  app.register(healthRoutes);
  app.register(async (scoped) => {
    await projectRoutes(scoped, projectRepo, scriptRepo, shotPackageRepo);
    await analysisResultRoutes(scoped, analysisResultRepo);
    await inputContentRoutes(scoped, inputContentRepo);
    await generatedPromptRoutes(scoped, generatedPromptRepo);
    await phase2PersistenceRoutes(scoped, {
      shotExecutionPackages: shotExecutionPackageRepo,
      modelPromptPackages: modelPromptPackageRepo,
      reviewResults: reviewResultRepo,
      skillInvocationTraces: skillInvocationTraceRepo
    });
    await intakeRoutes(scoped, generationRunRepo, analysisResultRepo, skillRepo, modelProfileRepo);
    await modelProfileRoutes(scoped, modelProfileRepo);
    await promptTemplateRoutes(scoped, promptTemplateRepo);
    await skillRoutes(scoped, skillRepo);
    await userPreferenceRoutes(scoped, userPreferenceRepo);
    await scriptRoutes(scoped, scriptRepo);
    await packageRoutes(scoped, jobRepo, generationRunRepo, shotPackageRepo, skillRepo, modelProfileRepo);
    await promptPackageRoutes(
      scoped,
      jobRepo,
      generationRunRepo,
      shotPackageRepo,
      generatedPromptRepo,
      skillRepo,
      modelProfileRepo,
      {
        shotExecutionPackages: shotExecutionPackageRepo,
        modelPromptPackages: modelPromptPackageRepo,
        reviewResults: reviewResultRepo,
        skillInvocationTraces: skillInvocationTraceRepo
      }
    );
    await jobRoutes(scoped, jobRepo);
    await generationRunRoutes(scoped, generationRunRepo);
    await qaRoutes(scoped);
    await exportRoutes(scoped, shotPackageRepo);
    await packageGovernanceRoutes(scoped, shotPackageRepo, versionRepo);
    await versionRoutes(scoped, versionRepo);
  });

  return app;
}
