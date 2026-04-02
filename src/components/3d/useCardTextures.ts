'use client';

import { useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { CreatureType } from '@/game/types';

let backTextureCache: THREE.CanvasTexture | null = null;

function createBackTexture(): THREE.CanvasTexture {
  if (backTextureCache) return backTextureCache;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f3460';
  ctx.beginPath();
  ctx.roundRect(0, 0, 256, 360, 12);
  ctx.fill();

  ctx.strokeStyle = '#1a4a80';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(10, 10, 236, 340, 10);
  ctx.stroke();

  ctx.fillStyle = '#1a4a80';
  ctx.font = 'bold 80px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 128, 180);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  backTextureCache = tex;
  return tex;
}

export function useCardTexture(creature: CreatureType): THREE.Texture {
  const tex = useLoader(THREE.TextureLoader, `/cards/${creature}.png`);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function useBackTexture(): THREE.Texture {
  return useMemo(() => createBackTexture(), []);
}
