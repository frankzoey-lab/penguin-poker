'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { CreatureType, CREATURE_EMOJIS, CREATURE_LABELS } from '@/game/types';

const textureCache = new Map<string, THREE.CanvasTexture>();
let backTextureCache: THREE.CanvasTexture | null = null;

function createCardTexture(creature: CreatureType): THREE.CanvasTexture {
  const cached = textureCache.get(creature);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 180;
  const ctx = canvas.getContext('2d')!;

  // 배경
  ctx.fillStyle = '#f5f0e8';
  ctx.beginPath();
  ctx.roundRect(0, 0, 128, 180, 8);
  ctx.fill();

  // 테두리
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(1, 1, 126, 178, 8);
  ctx.stroke();

  // 이모지
  ctx.font = '52px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(CREATURE_EMOJIS[creature], 64, 75);

  // 라벨
  ctx.fillStyle = '#333';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(CREATURE_LABELS[creature], 64, 145);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(creature, tex);
  return tex;
}

function createBackTexture(): THREE.CanvasTexture {
  if (backTextureCache) return backTextureCache;

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 180;
  const ctx = canvas.getContext('2d')!;

  // 어두운 파란 배경
  ctx.fillStyle = '#0f3460';
  ctx.beginPath();
  ctx.roundRect(0, 0, 128, 180, 8);
  ctx.fill();

  // 테두리
  ctx.strokeStyle = '#1a4a80';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(6, 6, 116, 168, 6);
  ctx.stroke();

  // 물음표 패턴
  ctx.fillStyle = '#1a4a80';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 64, 90);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  backTextureCache = tex;
  return tex;
}

export function useCardTexture(creature: CreatureType): THREE.CanvasTexture {
  return useMemo(() => createCardTexture(creature), [creature]);
}

export function useBackTexture(): THREE.CanvasTexture {
  return useMemo(() => createBackTexture(), []);
}
