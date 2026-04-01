export const PLAYER_COLORS = [
  '#60a5fa', // blue
  '#4ade80', // green
  '#fbbf24', // amber
  '#f472b6', // pink
  '#a78bfa', // violet
  '#34d399', // emerald
] as const;

export function getPlayerColor(index: number): string {
  return PLAYER_COLORS[index % PLAYER_COLORS.length];
}
