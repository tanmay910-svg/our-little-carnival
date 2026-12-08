import type { CharacterRigRefs } from '../../systems/animation/characterAnimator'

export function TanmayModel({
  setRef,
}: {
  setRef: <K extends keyof CharacterRigRefs>(key: K) => (el: CharacterRigRefs[K]) => void
}) {
  return (
    <group ref={setRef('rootBody')}>
      {/* Left Leg (+X local) */}
      <group ref={setRef('leftLeg')} position={[0.12, 0.62, 0]}>
        <mesh position={[0, -0.15, 0]} castShadow>
          <capsuleGeometry args={[0.078, 0.18, 6, 10]} />
          <meshStandardMaterial color="#282042" roughness={0.8} />
        </mesh>
        <group ref={setRef('leftShin')} position={[0, -0.31, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.16, 6, 10]} />
            <meshStandardMaterial color="#282042" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.26, 0.04]} castShadow>
            <boxGeometry args={[0.14, 0.095, 0.23]} />
            <meshStandardMaterial color="#1a1428" roughness={0.6} />
          </mesh>
        </group>
      </group>

      {/* Right Leg (-X local) */}
      <group ref={setRef('rightLeg')} position={[-0.12, 0.62, 0]}>
        <mesh position={[0, -0.15, 0]} castShadow>
          <capsuleGeometry args={[0.078, 0.18, 6, 10]} />
          <meshStandardMaterial color="#282042" roughness={0.8} />
        </mesh>
        <group ref={setRef('rightShin')} position={[0, -0.31, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.16, 6, 10]} />
            <meshStandardMaterial color="#282042" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.26, 0.04]} castShadow>
            <boxGeometry args={[0.14, 0.095, 0.23]} />
            <meshStandardMaterial color="#1a1428" roughness={0.6} />
          </mesh>
        </group>
      </group>

      {/* Torso Pivot */}
      <group ref={setRef('torso')} position={[0, 0.66, 0]}>
        {/* Coat hem */}
        <mesh position={[0, 0.1, -0.01]} castShadow>
          <cylinderGeometry args={[0.21, 0.25, 0.34, 16]} />
          <meshStandardMaterial color="#352b58" roughness={0.76} />
        </mesh>
        {/* Jacket upper body */}
        <mesh position={[0, 0.38, 0]} castShadow>
          <capsuleGeometry args={[0.21, 0.3, 8, 16]} />
          <meshStandardMaterial color="#3c3163" roughness={0.74} />
        </mesh>
        {/* Inner cream knit sweater front */}
        <mesh position={[0, 0.4, 0.175]}>
          <boxGeometry args={[0.15, 0.34, 0.07]} />
          <meshStandardMaterial color="#f5e6ef" roughness={0.82} />
        </mesh>
        {/* Soft pink scarf */}
        <mesh position={[0, 0.6, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.175, 0.052, 8, 20]} />
          <meshStandardMaterial color="#e8a6c9" roughness={0.78} />
        </mesh>
        <mesh position={[0.08, 0.44, 0.18]} rotation={[0.15, 0, -0.18]}>
          <boxGeometry args={[0.08, 0.24, 0.04]} />
          <meshStandardMaterial color="#e8a6c9" roughness={0.78} />
        </mesh>
        {/* Neck */}
        <mesh position={[0, 0.67, 0]}>
          <cylinderGeometry args={[0.074, 0.086, 0.14, 12]} />
          <meshStandardMaterial color="#ebbfa9" roughness={0.82} />
        </mesh>

        {/* Left Arm (+X local) */}
        <group ref={setRef('leftArm')} position={[0.27, 0.57, 0]}>
          <mesh position={[0.01, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.06, 0.18, 6, 10]} />
            <meshStandardMaterial color="#3c3163" roughness={0.76} />
          </mesh>
          <group ref={setRef('leftForearm')} position={[0.01, -0.26, 0]}>
            <mesh position={[0, -0.1, 0]} castShadow>
              <capsuleGeometry args={[0.052, 0.15, 6, 10]} />
              <meshStandardMaterial color="#453970" roughness={0.76} />
            </mesh>
            <mesh position={[0, -0.22, 0.01]}>
              <sphereGeometry args={[0.052, 10, 10]} />
              <meshStandardMaterial color="#ebbfa9" roughness={0.82} />
            </mesh>
          </group>
        </group>

        {/* Right Arm (-X local - inner side when walking on Sonakshi's left) */}
        <group ref={setRef('rightArm')} position={[-0.27, 0.57, 0]}>
          <mesh position={[-0.01, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.06, 0.18, 6, 10]} />
            <meshStandardMaterial color="#3c3163" roughness={0.76} />
          </mesh>
          <group ref={setRef('rightForearm')} position={[-0.01, -0.26, 0]}>
            <mesh position={[0, -0.1, 0]} castShadow>
              <capsuleGeometry args={[0.052, 0.15, 6, 10]} />
              <meshStandardMaterial color="#453970" roughness={0.76} />
            </mesh>
            <mesh position={[0, -0.22, 0.01]}>
              <sphereGeometry args={[0.052, 10, 10]} />
              <meshStandardMaterial color="#ebbfa9" roughness={0.82} />
            </mesh>
          </group>
        </group>

        {/* Head Pivot */}
        <group ref={setRef('head')} position={[0, 0.76, 0]}>
          <mesh position={[0, 0.19, 0]} castShadow>
            <sphereGeometry args={[0.245, 24, 22]} />
            <meshStandardMaterial color="#ebbfa9" roughness={0.82} />
          </mesh>
          {/* Styled dark hair */}
          <mesh position={[0, 0.25, -0.045]} castShadow>
            <sphereGeometry args={[0.26, 24, 18]} />
            <meshStandardMaterial color="#21192e" roughness={0.9} />
          </mesh>
          <mesh position={[-0.06, 0.36, 0.12]} rotation={[0.35, -0.2, 0.25]}>
            <capsuleGeometry args={[0.08, 0.15, 6, 10]} />
            <meshStandardMaterial color="#21192e" roughness={0.9} />
          </mesh>
          <mesh position={[0.1, 0.33, 0.1]} rotation={[0.25, 0.3, -0.35]}>
            <capsuleGeometry args={[0.065, 0.12, 6, 10]} />
            <meshStandardMaterial color="#21192e" roughness={0.9} />
          </mesh>

          {/* Eyes + Highlights */}
          <group ref={setRef('eyelids')} position={[0, 0.19, 0.215]}>
            <mesh position={[0.08, 0, 0]}>
              <sphereGeometry args={[0.031, 10, 10]} />
              <meshStandardMaterial color="#22152e" roughness={0.3} />
            </mesh>
            <mesh position={[-0.08, 0, 0]}>
              <sphereGeometry args={[0.031, 10, 10]} />
              <meshStandardMaterial color="#22152e" roughness={0.3} />
            </mesh>
            <mesh position={[0.09, 0.011, 0.025]}>
              <sphereGeometry args={[0.01, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.07, 0.011, 0.025]}>
              <sphereGeometry args={[0.01, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>

          {/* Friendly smile */}
          <mesh position={[0, 0.1, 0.225]} rotation={[0.15, 0, Math.PI]}>
            <torusGeometry args={[0.036, 0.008, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#b3656f" roughness={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
