export type ProviderInput = {
  taskType: string;
  scriptExcerpt: string;
  shot: {
    shotId: string;
    primaryAction: string;
    dramaticQuestion: string;
  };
};

export type ProviderOutput = {
  tokenInput: number;
  tokenOutput: number;
  content: Record<string, string>;
};

export interface ModelProvider {
  generate(input: ProviderInput): Promise<ProviderOutput>;
}

export class MockProvider implements ModelProvider {
  async generate(input: ProviderInput): Promise<ProviderOutput> {
    return {
      tokenInput: 120,
      tokenOutput: 420,
      content: {
        directorAnalysis: `This shot exists because: ${input.shot.dramaticQuestion}`,
        actorBlocking: `Actor breathes in, pauses, and lets the body reveal the hesitation in: ${input.shot.primaryAction}`,
        staging: 'Place the actor on the left third with the objective on screen right.',
        cameraPlan: 'Medium shot, eye-level, slow dolly in, no second camera movement.',
        lightingPlan: 'Use a motivated window key and a practical spill from the hallway.',
        soundPlan: 'Sync sound only: breath, cloth, room tone, and the smallest hand movement.',
        axisPlan: 'Keep screen direction left-to-right and preserve eyeline toward the objective.'
      }
    };
  }
}
