import { useMemo } from "react";
import * as THREE from "three";

/**
 * 3D 向量箭头（杆 + 锥形箭头），线性代数可视化的基础元件。
 * 注意：场景采用数学惯例的 y 轴向上；传入的 [x, y, z] 直接用作 three.js 坐标。
 */
export function VectorArrow({
  vec,
  color,
  origin = [0, 0, 0],
  thickness = 0.035,
  opacity = 1,
}: {
  vec: [number, number, number];
  color: string;
  origin?: [number, number, number];
  thickness?: number;
  opacity?: number;
}) {
  const { quaternion, length } = useMemo(() => {
    const v = new THREE.Vector3(...vec);
    const len = v.length();
    const q = new THREE.Quaternion();
    if (len > 1e-6) {
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
    }
    return { quaternion: q, length: len };
  }, [vec]);

  if (length < 1e-6) return null;

  const headLen = Math.min(0.25, length * 0.4);
  const shaftLen = length - headLen;

  return (
    <group position={origin} quaternion={quaternion}>
      <mesh position={[0, shaftLen / 2, 0]}>
        <cylinderGeometry args={[thickness, thickness, shaftLen, 12]} />
        <meshStandardMaterial color={color} transparent={opacity < 1} opacity={opacity} />
      </mesh>
      <mesh position={[0, shaftLen + headLen / 2, 0]}>
        <coneGeometry args={[thickness * 2.8, headLen, 16]} />
        <meshStandardMaterial color={color} transparent={opacity < 1} opacity={opacity} />
      </mesh>
    </group>
  );
}
