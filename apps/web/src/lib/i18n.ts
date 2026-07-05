export type Locale = 'zh-CN' | 'en-US';

export const dict = {
  'zh-CN': {
    script: 'Script',
    beats: 'Beats',
    shots: 'Shots',
    shotLab: 'Shot Lab',
    actor: 'Actor',
    camera: 'Camera',
    blender: 'Blender',
    prompt: 'Prompt',
    qa: 'QA',
    history: 'History',
    collab: 'Collab'
  },
  'en-US': {
    script: 'Script',
    beats: 'Beats',
    shots: 'Shots',
    shotLab: 'Shot Lab',
    actor: 'Actor',
    camera: 'Camera',
    blender: 'Blender',
    prompt: 'Prompt',
    qa: 'QA',
    history: 'History',
    collab: 'Collab'
  }
} satisfies Record<Locale, Record<string, string>>;
