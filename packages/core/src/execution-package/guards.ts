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
  const movement = pkg.directorIntelligence.cameraStrategy.movementDecision.toLowerCase();
  const normalizedMovement = movement.replace(/\s+/g, '').replace(/[_,+，、+]/g, '');

  const movementCategories = [
    {
      category: 'push/pull',
      patterns: [/缓推|慢推|快推|推进|后推|拉回|拉远|拉近|拉|pull|push|dolly/i]
    },
    {
      category: 'pan/tilt',
      patterns: [/平移|横移|摇|摇拍|摇镜|摆|pan|tilt|俯|仰|俯视|仰视/i]
    },
    {
      category: 'track/follow',
      patterns: [/跟(?:拍|随|踪|进)?|track|follow/i]
    },
    {
      category: 'orbit',
      patterns: [/环绕|绕拍|绕行|orbit/i]
    },
    {
      category: 'handheld',
      patterns: [/手持|手摇|handheld|steadicam/i]
    },
    {
      category: 'zoom',
      patterns: [/变焦|zoom|zoom in|zoom out|变距/i]
    },
    {
      category: 'static',
      patterns: [/静止|静态|固定|static/i]
    }
  ];

  const detectedCategorySet = new Set<string>();

  for (const { category, patterns } of movementCategories) {
    if (patterns.some((pattern) => pattern.test(normalizedMovement))) {
      detectedCategorySet.add(category);
    }
  }

  const hasMultiplePrimaryMoves = detectedCategorySet.size > 1;

  return hasMultiplePrimaryMoves ? ['camera movement stack contains more than one primary move'] : [];
}
