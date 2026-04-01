'use client';

import { CreatureType } from '@/game/types';

interface PixelArtDef {
  grid: string[];
  palette: Record<string, string>;
}

const PIXEL_ART: Record<CreatureType, PixelArtDef> = {
  cockroach: {
    palette: { a: '#2d1001', d: '#5c2a0a', B: '#a0522d', w: '#ffffff', P: '#1a1a1a' },
    grid: [
      '....aa..aa..',
      '....aaaaaa..',
      '..dBBBBBBBd.',
      '.aBBwPwPBBa.',
      '.aBBBBBBBBa.',
      '.aBBBBBBBBa.',
      '.aBBBBBBBBa.',
      '..dBBBBBBBd.',
      '.a.dBBBBd.a.',
      '.a.d....d.a.',
      '............',
      '............',
    ],
  },
  bat: {
    palette: { W: '#2d0066', w: '#5500aa', B: '#cccccc', d: '#888888', E: '#ff3333' },
    grid: [
      'W..WW..WW..W',
      'WwWWWWWWWWwW',
      '.WwWWBBWWwW.',
      '.WWwWBBBWwW.',
      '.WWWdBBBdWW.',
      '..WWdBEEBdW.',
      '...WdBBBBdW.',
      '....WWWWWWW.',
      '....WWWWWWW.',
      '.....WWWWW..',
      '......WWWW..',
      '............',
    ],
  },
  fly: {
    palette: { w: '#c8e6ff', B: '#4a7a2d', E: '#cc0000', l: '#2d4a1c' },
    grid: [
      '..w.BBBB.w..',
      '.wwwBBBBwww.',
      '.wwwBEEBwww.',
      '..wwBBBBww..',
      '...BBBBBB...',
      '...BBBBBB...',
      '....BBBB....',
      '....BBBB....',
      '....llll....',
      '...l.ll.l...',
      '............',
      '............',
    ],
  },
  toad: {
    palette: { E: '#90ee90', e: '#ffffff', d: '#1a6b1a', B: '#2e8b57', w: '#f0fff0', l: '#0d3d0d' },
    grid: [
      '...Ee..eE...',
      '...EE..EE...',
      '..EBBBBBBE..',
      '.dBBBBBBBBd.',
      '.dBBwwBBBBd.',
      'ldBBwwBBBBdl',
      'ldBBBBBBBBdl',
      '.ldBBBBBBdl.',
      '..ll....ll..',
      '..l......l..',
      '............',
      '............',
    ],
  },
  rat: {
    palette: { R: '#ffb6c1', N: '#ff9999', B: '#aaaaaa', E: '#333333', T: '#d3d3d3', t: '#c0c0c0', l: '#888888' },
    grid: [
      '...RR.......',
      '..RRBBBB..TT',
      '.NBBBBBBBTTT',
      '.NBBEBBBBTtt',
      '.NBBBBBBBTtt',
      '..BBBBBBBTt.',
      '...BBBBBB...',
      '...BBBBB....',
      '....ll......',
      '...l..l.....',
      '............',
      '............',
    ],
  },
  scorpion: {
    palette: { C: '#ff8c00', c: '#cc6600', B: '#ffa500', l: '#cc7000', E: '#111111', T: '#ff4500', S: '#ff2200', s: '#ff0000' },
    grid: [
      'CCC......CCC',
      'cBC......BCc',
      '.cBBBBBBBBc.',
      '.lBBEEBBBBl.',
      'llBBBBBBBBll',
      'llBBBBBBBBll',
      '.llBBBBBBll.',
      '..llBBBBll..',
      '....BBBBT...',
      '....BBBTSs..',
      '....BBBTs...',
      '............',
    ],
  },
  stinkbug: {
    palette: { d: '#3d2b00', B: '#6b8e23', E: '#ff4444', l: '#2d1a00' },
    grid: [
      '..dddddddd..',
      '.dBBBBBBBBd.',
      '.dBBBBBBBBd.',
      '.dBBEEBBBBd.',
      'ldBBBBBBBBdl',
      'ldBBBBBBBBdl',
      '.ldBBBBBBdl.',
      '..ldBBBBdl..',
      '..l......l..',
      '............',
      '............',
      '............',
    ],
  },
  spider: {
    palette: { l: '#222222', d: '#111111', B: '#555555', E: '#cc0000' },
    grid: [
      'l..l....l..l',
      '.l.l....l.l.',
      '..dBBBBBBd..',
      '.dBEEBBEEBd.',
      '..dBBBBBBd..',
      '..dBBBBBBd..',
      '...dBBBBd...',
      '.l.l....l.l.',
      'l..l....l..l',
      '............',
      '............',
      '............',
    ],
  },
};

interface CreatureIconProps {
  creature: CreatureType;
  size?: number;
}

export default function CreatureIcon({ creature, size = 32 }: CreatureIconProps) {
  const art = PIXEL_ART[creature];
  const rows = art.grid;
  const gridH = rows.length;
  const gridW = rows[0].length;
  const px = size / Math.max(gridH, gridW);
  const w = gridW * px;
  const h = gridH * px;

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${gridW} ${gridH}`}
      style={{ imageRendering: 'pixelated' }}
    >
      {rows.flatMap((row, y) =>
        row.split('').map((char, x) => {
          if (char === '.') return null;
          const color = art.palette[char];
          if (!color) return null;
          return (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={color} />
          );
        })
      )}
    </svg>
  );
}
