export const SectionKeys = [
  'directorAnalysis',
  'actorBlocking',
  'staging',
  'cameraPlan',
  'lightingPlan',
  'soundPlan',
  'axisPlan'
] as const;

export type SectionKey = (typeof SectionKeys)[number];

export const ShotSizes = ['ECU', 'CU', 'MCU', 'MS', 'MLS', 'WS', 'EWS'] as const;
export const ShotAngles = ['eye_level', 'high', 'low', 'dutch', 'overhead'] as const;
export const MovementTypes = ['static', 'pan', 'tilt', 'dolly', 'handheld', 'crane', 'tracking'] as const;
export const AxisStatuses = ['clear', 'needs_review', 'broken'] as const;
export const PackageStatuses = ['empty', 'partial', 'generated', 'reviewed', 'approved', 'locked'] as const;
export const SectionStatuses = ['empty', 'generated', 'edited', 'approved', 'locked'] as const;
export const JobStatuses = ['queued', 'running', 'succeeded', 'failed', 'canceled'] as const;
export const QaStatuses = ['passed', 'warning', 'failed'] as const;
