'use client';

export default function PokerTable() {
  return (
    <group scale={[1, 1, 0.7]}>
      {/* 테이블 표면 (초록 펠트) */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <cylinderGeometry args={[3.2, 3.2, 0.08, 64]} />
        <meshStandardMaterial color="#e8e0d0" roughness={0.8} metalness={0} />
      </mesh>

      {/* 테두리 (어두운 나무) */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[3.35, 3.35, 0.12, 64]} />
        <meshStandardMaterial color="#b8a890" roughness={0.6} metalness={0.05} />
      </mesh>
    </group>
  );
}
