export const modelPromptFormats = ['general', 'seedance', 'runway', 'veo', 'kling', 'custom'] as const;

export type ModelPromptFormat = (typeof modelPromptFormats)[number];

export type PromptLanguage = 'zh-CN' | 'en-US';

export type ModelCapability =
  | 'text_to_video'
  | 'image_reference'
  | 'first_last_frame'
  | 'motion_control'
  | 'negative_prompt'
  | 'camera_control'
  | 'character_consistency';

export type ModelParameterSchema = Record<
  string,
  {
    type: 'string' | 'number' | 'boolean';
    min?: number;
    max?: number;
    allowedValues?: string[];
    description: string;
  }
>;

export type DirectorModelProfile = {
  modelProfileId: string;
  providerId: string;
  modelName: string;
  displayName: string;
  supportedFormats: ModelPromptFormat[];
  supportedCapabilities: ModelCapability[];
  unsupportedCapabilities: ModelCapability[];
  parameterSchema: ModelParameterSchema;
  defaultParameters: Record<string, string | number | boolean>;
  promptLimits: { maxCharacters?: number; maxTokens?: number; notes: string[] };
  referenceSupport: { supported: boolean; maxImages?: number; notes: string[] };
  firstLastFrameSupport: { supported: boolean; notes: string[] };
  motionControlSupport: { supported: boolean; notes: string[] };
  negativePromptSupport: { supported: boolean; notes: string[] };
  notes: string[];
};

export type ModelPromptPackage = {
  modelPromptPackageId: string;
  shotExecutionPackageId: string;
  targetModelId: string;
  format: ModelPromptFormat;
  promptText: string;
  negativePrompt: string | null;
  structuredFields: Record<string, string | string[]>;
  continuityConstraints: string[];
  cameraConstraints: string[];
  performanceConstraints: string[];
  modelSpecificNotes: string[];
  unsupportedFeatureWarnings: string[];
  sourceSectionRefs: string[];
  createdFromRunId: string | null;
};
