'use client';

export default function Lights() {
  return (
    <>
      <ambientLight intensity={1.0} />
      <hemisphereLight
        args={['#ffeedd', '#203040', 0.6]}
        position={[0, 10, 0]}
      />
      <directionalLight
        position={[5, 10, 5]}
        intensity={1.5}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-5, 8, -3]} intensity={0.5} />
      <pointLight position={[0, 6, 0]} intensity={0.8} color="#fff5e0" />
    </>
  );
}
