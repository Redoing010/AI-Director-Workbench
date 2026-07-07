type ParseInput = {
  scriptId: string;
  projectId: string;
  text: string;
};

export function parseScriptText(input: ParseInput) {
  const sceneMatches = [...input.text.matchAll(/^(INT\.|EXT\.).*$/gm)];
  const scenes = sceneMatches.map((match, index) => {
    const start = match.index ?? 0;
    const next = sceneMatches[index + 1]?.index ?? input.text.length;
    const body = input.text.slice(start, next).trim();
    const lines = body
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const actionLine = lines[1] ?? lines[0] ?? 'Unspecified action';

    return {
      sceneId: `scene_${String(index + 1).padStart(3, '0')}`,
      projectId: input.projectId,
      scriptId: input.scriptId,
      orderIndex: index,
      sceneNumber: String(index + 1),
      scriptStartOffset: start,
      scriptEndOffset: next,
      summary: lines[0] ?? `Scene ${index + 1}`,
      emotionalStateIn: 'undefined',
      emotionalStateOut: 'undefined',
      conflict: 'parsed from script',
      informationRevealed: 'pending director analysis',
      status: 'parsed',
      actionLine
    };
  });

  const beats = scenes.map((scene) => ({
    beatId: `beat_${String(scene.orderIndex + 1).padStart(3, '0')}`,
    sceneId: scene.sceneId,
    orderIndex: 0,
    scriptStartOffset: scene.scriptStartOffset,
    scriptEndOffset: scene.scriptEndOffset,
    action: scene.actionLine,
    revelation: 'pending director analysis',
    powerShift: 'neutral',
    tensionLevel: 3
  }));

  const shots = scenes.map((scene) => ({
    shotId: `shot_${String(scene.orderIndex + 1).padStart(3, '0')}`,
    sceneId: scene.sceneId,
    beatId: `beat_${String(scene.orderIndex + 1).padStart(3, '0')}`,
    orderIndex: 0,
    shotLabel: `${scene.orderIndex + 1}A`,
    shotSize: 'MS',
    shotAngle: 'eye_level',
    movementType: 'dolly',
    estimatedDurationSec: 8,
    primarySubject: scene.actionLine.split(' ')[0] ?? 'subject',
    primaryAction: scene.actionLine,
    dramaticQuestion: 'What visible change must the audience see?',
    startEmotionalState: scene.emotionalStateIn,
    endEmotionalState: scene.emotionalStateOut,
    screenDirection: 'left_to_right',
    eyelineTarget: 'scene objective',
    axisStatus: 'needs_review',
    continuityGroupId: null,
    packageStatus: 'empty',
    lockedFields: []
  }));

  return { scenes, beats, shots };
}
