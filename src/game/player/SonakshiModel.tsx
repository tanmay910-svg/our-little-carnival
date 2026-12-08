import type { CharacterRigRefs } from '../../systems/animation/characterAnimator'

export function SonakshiModel({
  setRef,
}: {
  setRef: <K extends keyof CharacterRigRefs>(key: K) => (el: CharacterRigRefs[K]) => void
}) {
  return (
    <group ref={setRef('rootBody')}>
      {/* Left Leg (hip at +0.11, y=0.58) */}
      <group ref={setRef('leftLeg')} position={[0.11, 0.58, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <capsuleGeometry args={[0.068, 0.16, 6, 10]} />
          <meshStandardMaterial color="#f0c7bd" roughness={0.82} />
        </mesh>
        {/* Knee / Shin */}
        <group ref={setRef('leftShin')} position={[0, -0.28, 0]}>
          <mesh position={[0, -0.13, 0]} castShadow>
            <capsuleGeometry args={[0.056, 0.14, 6, 10]} />
            <meshStandardMaterial color="#3c264e" roughness={0.75} />
          </mesh>
          {/* Ankle boot */}
          <mesh position={[0, -0.24, 0.035]} castShadow>
            <boxGeometry args={[0.125, 0.09, 0.21]} />
            <meshStandardMaterial color="#593366" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.195, 0.01]}>
            <cylinderGeometry args={[0.065, 0.068, 0.03, 10]} />
            <meshStandardMaterial color="#ffd59b" metalness={0.45} roughness={0.35} />
          </mesh>
        </group>
      </group>

      {/* Right Leg (hip at -0.11, y=0.58) */}
      <group ref={setRef('rightLeg')} position={[-0.11, 0.58, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <capsuleGeometry args={[0.068, 0.16, 6, 10]} />
          <meshStandardMaterial color="#f0c7bd" roughness={0.82} />
        </mesh>
        <group ref={setRef('rightShin')} position={[0, -0.28, 0]}>
          <mesh position={[0, -0.13, 0]} castShadow>
            <capsuleGeometry args={[0.056, 0.14, 6, 10]} />
            <meshStandardMaterial color="#3c264e" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.24, 0.035]} castShadow>
            <boxGeometry args={[0.125, 0.09, 0.21]} />
            <meshStandardMaterial color="#593366" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.195, 0.01]}>
            <cylinderGeometry args={[0.065, 0.068, 0.03, 10]} />
            <meshStandardMaterial color="#ffd59b" metalness={0.45} roughness={0.35} />
          </mesh>
        </group>
      </group>

      {/* Upper Body / Torso Pivot (pelvis at y=0.62) */}
      <group ref={setRef('torso')} position={[0, 0.62, 0]}>
        {/* Flared Skirt */}
        <group ref={setRef('skirt')} position={[0, 0.2, 0]}>
          <mesh position={[0, -0.02, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.39, 0.48, 20]} />
            <meshStandardMaterial color="#f3cce3" roughness={0.7} />
          </mesh>
          {/* Pastel lavender hem trim */}
          <mesh position={[0, -0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.385, 0.028, 8, 24]} />
            <meshStandardMaterial color="#d2aef7" roughness={0.6} />
          </mesh>
        </group>

        {/* Bodice & Collar */}
        <mesh position={[0, 0.42, 0]} castShadow>
          <capsuleGeometry args={[0.175, 0.26, 8, 16]} />
          <meshStandardMaterial color="#f7d7eb" roughness={0.7} />
        </mesh>
        {/* Lavender cardigan vest */}
        <mesh position={[0, 0.41, -0.036]} castShadow>
          <cylinderGeometry args={[0.18, 0.172, 0.32, 16]} />
          <meshStandardMaterial color="#9e74c7" roughness={0.75} />
        </mesh>
        {/* Golden sash ribbon */}
        <mesh position={[0, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.185, 0.028, 8, 22]} />
          <meshStandardMaterial
            color="#ffd59b"
            emissive="#ffb661"
            emissiveIntensity={0.25}
            roughness={0.4}
          />
        </mesh>
        {/* Neck */}
        <mesh position={[0, 0.64, 0]}>
          <cylinderGeometry args={[0.068, 0.08, 0.14, 12]} />
          <meshStandardMaterial color="#f5cfc1" roughness={0.8} />
        </mesh>

        {/* Left Arm (+X in local character space) */}
        <group ref={setRef('leftArm')} position={[0.23, 0.56, 0]}>
          {/* Puff sleeve */}
          <mesh position={[0.02, -0.03, 0]} castShadow>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color="#f7d7eb" roughness={0.72} />
          </mesh>
          <mesh position={[0.01, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.048, 0.16, 6, 10]} />
            <meshStandardMaterial color="#f5cfc1" roughness={0.8} />
          </mesh>
          <group ref={setRef('leftForearm')} position={[0.01, -0.24, 0]}>
            <mesh position={[0, -0.1, 0]} castShadow>
              <capsuleGeometry args={[0.042, 0.14, 6, 10]} />
              <meshStandardMaterial color="#f5cfc1" roughness={0.8} />
            </mesh>
            {/* Hand */}
            <mesh position={[0, -0.21, 0.01]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshStandardMaterial color="#f5cfc1" roughness={0.8} />
            </mesh>
          </group>
        </group>

        {/* Right Arm (-X in local character space) */}
        <group ref={setRef('rightArm')} position={[-0.23, 0.56, 0]}>
          <mesh position={[-0.02, -0.03, 0]} castShadow>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color="#f7d7eb" roughness={0.72} />
          </mesh>
          <mesh position={[-0.01, -0.14, 0]} castShadow>
            <capsuleGeometry args={[0.048, 0.16, 6, 10]} />
            <meshStandardMaterial color="#f5cfc1" roughness={0.8} />
          </mesh>
          <group ref={setRef('rightForearm')} position={[-0.01, -0.24, 0]}>
            <mesh position={[0, -0.1, 0]} castShadow>
              <capsuleGeometry args={[0.042, 0.14, 6, 10]} />
              <meshStandardMaterial color="#f5cfc1" roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.21, 0.01]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshStandardMaterial color="#f5cfc1" roughness={0.8} />
            </mesh>
          </group>
        </group>

        {/* Head Pivot */}
        <group ref={setRef('head')} position={[0, 0.72, 0]}>
          {/* Face */}
          <mesh position={[0, 0.18, 0]} castShadow>
            <sphereGeometry args={[0.235, 24, 22]} />
            <meshStandardMaterial color="#f5cfc1" roughness={0.8} />
          </mesh>

          {/* Hair crown & back waves */}
          <mesh position={[0, 0.24, -0.055]} castShadow>
            <sphereGeometry args={[0.248, 24, 18]} />
            <meshStandardMaterial color="#422547" roughness={0.88} />
          </mesh>
          <mesh position={[0.14, 0.24, 0.09]} rotation={[0.1, 0.2, -0.35]}>
            <capsuleGeometry args={[0.08, 0.12, 6, 10]} />
            <meshStandardMaterial color="#422547" roughness={0.88} />
          </mesh>
          <mesh position={[-0.14, 0.24, 0.09]} rotation={[0.1, -0.2, 0.35]}>
            <capsuleGeometry args={[0.08, 0.12, 6, 10]} />
            <meshStandardMaterial color="#422547" roughness={0.88} />
          </mesh>
          {/* High bun & glowing star hairclip */}
          <mesh position={[0, 0.43, -0.14]} castShadow>
            <sphereGeometry args={[0.125, 16, 14]} />
            <meshStandardMaterial color="#422547" roughness={0.88} />
          </mesh>
          <mesh position={[0.11, 0.35, -0.04]}>
            <octahedronGeometry args={[0.045]} />
            <meshStandardMaterial
              color="#ffe2a6"
              emissive="#ffbd63"
              emissiveIntensity={1.4}
            />
          </mesh>

          {/* Eyes + Highlights (blinkable group) */}
          <group ref={setRef('eyelids')} position={[0, 0.18, 0.205]}>
            <mesh position={[0.078, 0, 0]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshStandardMaterial color="#271734" roughness={0.3} />
            </mesh>
            <mesh position={[-0.078, 0, 0]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshStandardMaterial color="#271734" roughness={0.3} />
            </mesh>
            {/* Eye sparkle */}
            <mesh position={[0.088, 0.012, 0.026]}>
              <sphereGeometry args={[0.011, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.068, 0.012, 0.026]}>
              <sphereGeometry args={[0.011, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>

          {/* Rosy cheeks */}
          <mesh position={[0.135, 0.125, 0.18]}>
            <sphereGeometry args={[0.034, 10, 10]} />
            <meshStandardMaterial color="#f59ab9" roughness={0.9} />
          </mesh>
          <mesh position={[-0.135, 0.125, 0.18]}>
            <sphereGeometry args={[0.034, 10, 10]} />
            <meshStandardMaterial color="#f59ab9" roughness={0.9} />
          </mesh>
          {/* Warm smile */}
          <mesh position={[0, 0.1, 0.215]} rotation={[0.15, 0, Math.PI]}>
            <torusGeometry args={[0.036, 0.008, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#c6697e" roughness={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
