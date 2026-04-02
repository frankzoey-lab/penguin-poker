export interface SeatPosition {
  position: [number, number, number];
  rotation: number; // Y-axis rotation to face table center
}

/**
 * 타원형 테이블 주위에 좌석 배치.
 * myIndex를 하단 중앙(카메라 앞)에 고정하고 나머지를 시계 방향으로 배치.
 */
export function getSeatPositions(
  playerCount: number,
  myIndex: number,
): SeatPosition[] {
  const rx = 3.0; // 타원 X 반지름
  const rz = 2.0; // 타원 Z 반지름
  const seats: SeatPosition[] = [];

  for (let i = 0; i < playerCount; i++) {
    // myIndex를 카메라 가까운 쪽(양의 Z, 90도)에 놓고, 상대를 건너편에 배치
    const adjustedIndex = (i - myIndex + playerCount) % playerCount;
    const angle =
      Math.PI * 0.5 + (adjustedIndex / playerCount) * Math.PI * 2;

    const x = Math.cos(angle) * rx;
    const z = Math.sin(angle) * rz;

    // 테이블 중심을 바라보는 Y축 회전
    const rotation = Math.atan2(-x, -z);

    seats.push({
      position: [x, 0.05, z],
      rotation,
    });
  }

  return seats;
}
