import { UserPreferenceSchema } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { UserPreferenceRepository } from '../repositories/user-preferences';

const UserPreferenceKeySchema = z.object({
  workspaceId: z.string().min(1),
  userId: z.string().min(1)
});

const UpdateUserPreferenceSchema = UserPreferenceKeySchema.extend({
  locale: UserPreferenceSchema.shape.locale.optional(),
  defaultProviderId: UserPreferenceSchema.shape.defaultProviderId.optional(),
  defaultModelName: z.string().min(1).optional(),
  defaultPromptFormat: UserPreferenceSchema.shape.defaultPromptFormat.optional(),
  settings: z.record(z.unknown()).optional()
});

export async function userPreferenceRoutes(app: FastifyInstance, repo: UserPreferenceRepository) {
  app.get('/api/user-preferences', async (request) => {
    const query = UserPreferenceKeySchema.parse(request.query);
    return repo.get(query);
  });

  app.patch('/api/user-preferences', async (request) => {
    const input = UpdateUserPreferenceSchema.parse(request.body);
    return repo.update(input);
  });
}
