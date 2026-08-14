import { Suspense, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid } from "@react-three/drei";

/**
 * 统一的 3D 场景容器：相机、轨道控制、光照、网格地面、坐标轴。
 * 大学阶段的 3D 可视化都基于它，保证操作手感一致。
 */
export function Scene3D({
  children,
  camera = [4, 3, 5],
  height = 420,
  grid = true,
  axes = true,
}: {
  children: ReactNode;
  camera?: [number, number, number];
  height?: number;
  grid?: boolean;
  axes?: boolean;
}) {
  return (
    <div style={{ height }} className="w-full touch-none">
      <Canvas camera={{ position: camera, fov: 45 }} dpr={[1, 2]}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[5, 8, 5]} intensity={1.2} />
          {grid && (
            <Grid
              args={[20, 20]}
              sectionColor="#52525b"
              cellColor="#3f3f46"
              fadeDistance={25}
              position={[0, -0.001, 0]}
            />
          )}
          {axes && <Axes />}
          {children}
          <OrbitControls makeDefault enableDamping dampingFactor={0.1} />
        </Suspense>
      </Canvas>
    </div>
  );
}

/** x 红 / y 绿 / z 蓝 坐标轴（数学惯例：y 向上）。 */
function Axes({ len = 3 }: { len?: number }) {
  return (
    <group>
      <AxisLine dir={[len, 0, 0]} color="#ef4444" />
      <AxisLine dir={[0, len, 0]} color="#22c55e" />
      <AxisLine dir={[0, 0, len]} color="#3b82f6" />
    </group>
  );
}

function AxisLine({
  dir,
  color,
}: {
  dir: [number, number, number];
  color: string;
}) {
  const points = new Float32Array([0, 0, 0, ...dir]);
  return (
    <line>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[points, 3]}
        />
      </bufferGeometry>
      <lineBasicMaterial color={color} />
    </line>
  );
}
