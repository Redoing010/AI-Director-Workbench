import { directorIntelligenceLayerKeys } from '../director-intelligence/types';
import type { ShotExecutionPackage } from './types';

export function findMissingDirectorIntelligenceLayers(pkg: ShotExecutionPackage): string[] {
  return directorIntelligenceLayerKeys.filter((key) => pkg.directorIntelligence[key] === undefined);
}

export function hasConcretePerformanceDirection(pkg: ShotExecutionPackage): boolean {
  return pkg.directorIntelligence.performanceDirection.some((direction) => {
    const concreteSignals = [
      direction.eyeLine,
      direction.breath,
      direction.pause,
      direction.hands,
      direction.weightShift,
      direction.distanceToPartner,
      direction.microActions.join(' '),
      direction.bodyTension,
      direction.innerOuterGap
    ].join(' ');

    const concretePatterns = [
      /眼(神|线|神经|神态)|视线|目光|眼神|看向|回避/,
      /呼吸|吸气|屏息|呼吸音/,
      /停(顿|住|半秒)/,
      /手(指|腕|掌|握)|推拉|悬在/,
      /肩(膀)?|下颌|面部/,
      /重心|重量|体重|重移/,
      /距离|接近|靠近|退/,
      /门把手|门缝|对方|partner/i
    ];

    return concreteSignals !== '' && concretePatterns.some((pattern) => pattern.test(concreteSignals));
  });
}

export function findCameraConflictWarnings(pkg: ShotExecutionPackage): string[] {
  const movement = pkg.directorIntelligence.cameraStrategy.movementDecision;
  const moveTokens = ['推进', '慢推', '推', '拉', '环绕', '手持', '变焦', '摇', '移', '跟', '平移', '跟拍', '低角度', '高角度', '快推'];
  const englishMoveTokens = ['push', 'pull', 'zoom', 'pan', 'dolly', 'track', 'follow'];
  const normalizedMovement = movement.replace(/\s+/g, '').toLowerCase();

  const moveCount = [
    ...moveTokens.filter((token) => normalizedMovement.includes(token)),
    ...englishMoveTokens.filter((token) => normalizedMovement.includes(token))
  ].length;

  const hasMultiplePrimaryMoves = moveCount > 1;

  return hasMultiplePrimaryMoves ? ['camera movement stack contains more than one primary move'] : [];
}
