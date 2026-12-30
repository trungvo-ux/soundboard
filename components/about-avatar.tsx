"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import Image from "next/image"
import * as THREE from "three"

const MODEL_URL = "/models/trung-avatar.glb"

function AvatarModel({ hovered, reducedMotion, wave, onReady }: {
  hovered: boolean
  reducedMotion: boolean
  wave: number
  onReady: () => void
}) {
  const { scene } = useGLTF(MODEL_URL)
  const model = useMemo(() => scene.clone(true), [scene])
  const rightArm = useRef<THREE.Object3D | null>(null)
  const root = useRef<THREE.Group>(null)
  const waveStarted = useRef(0)

  useEffect(() => {
    onReady()
  }, [onReady])

  useEffect(() => {
    rightArm.current = model.getObjectByName("Right_arm_pivot") ?? model.getObjectByName("Right arm pivot") ?? null
  }, [model])

  useEffect(() => {
    waveStarted.current = performance.now()
  }, [wave])

  useFrame(({ pointer }, delta) => {
    if (!root.current) return
    const turn = reducedMotion ? 0 : hovered ? pointer.x * 0.11 : 0
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, turn, 4, delta)

    if (!rightArm.current) return
    const elapsed = reducedMotion ? Infinity : (performance.now() - waveStarted.current) / 1000
    let angle = 0
    if (elapsed < 0.38) {
      const t = elapsed / 0.38
      angle = 2.1 * (1 - Math.pow(1 - t, 3))
    } else if (elapsed < 1.34) {
      angle = 2.1 + Math.sin((elapsed - 0.38) * Math.PI * 5) * 0.14
    } else if (elapsed < 1.85) {
      const t = Math.min(1, (elapsed - 1.34) / 0.51)
      angle = 2.1 * Math.pow(1 - t, 2)
    }
    rightArm.current.rotation.z = THREE.MathUtils.damp(rightArm.current.rotation.z, angle, 13, delta)
  })

  return <group ref={root}><primitive object={model} /></group>
}

useGLTF.preload(MODEL_URL)

export function AboutAvatar() {
  const [loaded, setLoaded] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [wave, setWave] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)
  const onReady = useCallback(() => setLoaded(true), [])

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  const replay = () => {
    if (!reducedMotion) setWave((value) => value + 1)
  }

  return <div className="about-avatar-stage">
    <button
      type="button"
      className="about-avatar-control"
      aria-label={reducedMotion ? "Trung’s 3D character" : "Wave hello to Trung’s 3D character"}
      disabled={reducedMotion}
      onMouseEnter={() => { setHovered(true); replay() }}
      onMouseLeave={() => setHovered(false)}
      onFocus={replay}
      onClick={replay}
    >
      <Image
        src="/models/trung-avatar-poster.png"
        alt=""
        aria-hidden="true"
        width={700}
        height={1000}
        priority
        className={`about-avatar-poster${loaded ? " is-loaded" : ""}`}
      />
      <Canvas
        className="about-avatar-canvas"
        camera={{ position: [0, 1, 4], fov: 32 }}
        onCreated={({ camera }) => camera.lookAt(0, 0.92, 0)}
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.7} />
        <directionalLight position={[-2, 4, 5]} intensity={2.2} />
        <Suspense fallback={null}>
          <AvatarModel hovered={hovered} reducedMotion={reducedMotion} wave={wave} onReady={onReady} />
        </Suspense>
      </Canvas>
    </button>
  </div>
}
