'use client'

import { useRef, useMemo, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { useRoom } from '@/context/RoomContext'
import { useMusic } from '@/context/MusicContext'

// Lamp with pulsing light
function Lamp({ position }: { position: [number, number, number] }) {
  const lightRef = useRef<THREE.PointLight>(null)
  const { roomState } = useRoom()
  const { playerState } = useMusic()

  useFrame((state) => {
    if (lightRef.current) {
      const baseIntensity = roomState.dayNight === 'night' ? 1.5 : 0.3
      if (playerState.isPlaying) {
        const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.1 + 0.9
        lightRef.current.intensity = baseIntensity * pulse
      } else {
        lightRef.current.intensity = roomState.dayNight === 'night' ? 1.0 : 0.2
      }
    }
  })

  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 0.04, 16]} />
        <meshStandardMaterial color="#3D3225" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.35, 8]} />
        <meshStandardMaterial color="#9C8B7A" metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.04, 0.12, 0.15, 16, 1, true]} />
        <meshStandardMaterial color="#E8DCC4" roughness={0.9} side={THREE.DoubleSide} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshStandardMaterial color="#FFD699" emissive="#FFD699" emissiveIntensity={2} />
      </mesh>
      <pointLight ref={lightRef} position={[0, 0.35, 0]} color="#FFD699" intensity={1.0} distance={3} decay={2} />
    </group>
  )
}

// Steam particles
function Steam({ position }: { position: [number, number, number] }) {
  const pointsRef = useRef<THREE.Points>(null)
  const count = 20
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.1
      pos[i * 3 + 1] = Math.random() * 0.3
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.1
    }
    return pos
  }, [])

  useFrame(() => {
    if (pointsRef.current) {
      const pos = pointsRef.current.geometry.attributes.position.array as Float32Array
      for (let i = 0; i < count; i++) {
        pos[i * 3 + 1] += 0.005
        if (pos[i * 3 + 1] > 0.4) pos[i * 3 + 1] = 0
      }
      pointsRef.current.geometry.attributes.position.needsUpdate = true
    }
  })

  return (
    <points ref={pointsRef} position={position}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.015} color="#E8DCC4" transparent opacity={0.4} sizeAttenuation />
    </points>
  )
}

// Turntable
function Turntable({ position }: { position: [number, number, number] }) {
  const platterRef = useRef<THREE.Group>(null)
  const { playerState } = useMusic()

  useFrame(() => {
    if (platterRef.current && playerState.isPlaying) {
      platterRef.current.rotation.y += 0.02
    }
  })

  return (
    <group position={position}>
      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[0.35, 0.05, 0.28]} />
        <meshStandardMaterial color="#2A2420" roughness={0.8} />
      </mesh>
      <group ref={platterRef} position={[0, 0.05, 0]}>
        <mesh>
          <cylinderGeometry args={[0.12, 0.12, 0.02, 32]} />
          <meshStandardMaterial color="#1A1612" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.01, 32]} />
          <meshStandardMaterial color="#1A1612" metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.021, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.005, 32]} />
          <meshStandardMaterial color="#8B6914" />
        </mesh>
      </group>
      <mesh position={[-0.1, 0.075, 0.08]} rotation={[0, 0, Math.PI / 6]}>
        <boxGeometry args={[0.01, 0.01, 0.12]} />
        <meshStandardMaterial color="#9C8B7A" metalness={0.7} />
      </mesh>
    </group>
  )
}

// Plant
function Plant({ position }: { position: [number, number, number] }) {
  const leavesRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (leavesRef.current) {
      leavesRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.05
    }
  })

  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.05, 0.04, 0.1, 16]} />
        <meshStandardMaterial color="#8B6914" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.02, 16]} />
        <meshStandardMaterial color="#3D2517" roughness={1} />
      </mesh>
      <group ref={leavesRef} position={[0, 0.12, 0]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.sin(i * 1.2) * 0.04, 0.1 + i * 0.03, Math.cos(i * 1.2) * 0.04]} rotation={[0.3, i * 1.2, 0.2]}>
            <planeGeometry args={[0.04, 0.1]} />
            <meshStandardMaterial color="#4A7C4E" roughness={0.8} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

// Dust particles
function DustParticles() {
  const pointsRef = useRef<THREE.Points>(null)
  const { roomState } = useRoom()
  const count = 50

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 3
      pos[i * 3 + 1] = Math.random() * 2
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3
    }
    return pos
  }, [])

  useFrame(() => {
    if (pointsRef.current) pointsRef.current.rotation.y += 0.0005
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.01}
        color={roomState.dayNight === 'night' ? '#FFD699' : '#FFF8E7'}
        transparent
        opacity={roomState.dayNight === 'night' ? 0.4 : 0.2}
        sizeAttenuation
      />
    </points>
  )
}

// Interactive object click handler
function InteractiveGroup({ position, type, children }: { position: [number, number, number]; type: string; children: React.ReactNode }) {
  const { setPlayerExpanded, setSearchOpen, setLibraryOpen } = useRoom()
  const { playTrack, queue } = useMusic()

  const handleClick = () => {
    switch (type) {
      case 'coffee':
        if (typeof window !== 'undefined' && (window as any).showRoomMessage) {
          (window as any).showRoomMessage('☕ Fresh brew. Take your time.')
        }
        break
      case 'headphones':
        setPlayerExpanded(true)
        break
      case 'laptop':
        setSearchOpen(true)
        break
      case 'turntable':
        setLibraryOpen(true)
        setPlayerExpanded(true)
        break
      case 'plant':
        if (typeof window !== 'undefined' && (window as any).showRoomMessage) {
          (window as any).showRoomMessage('🪴 Still growing. So are you.')
        }
        break
      case 'books':
        if (typeof window !== 'undefined' && (window as any).showRoomMessage) {
          (window as any).showRoomMessage('📚 "The quieter you become, the more you can hear."')
        }
        break
    }
  }

  return (
    <group position={position} onClick={handleClick}>
      {children}
    </group>
  )
}

// Main Room
function Room() {
  const { roomState } = useRoom()
  const { playTrack, queue } = useMusic()
  const [message, setMessage] = useState<string | null>(null)

  // Expose message function
  if (typeof window !== 'undefined') {
    (window as any).showRoomMessage = (text: string) => {
      setMessage(text)
      setTimeout(() => setMessage(null), 3000)
    }
  }

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={roomState.dayNight === 'day' ? 0.6 : 0.2} color="#E8DCC4" />
      {roomState.dayNight === 'day' ? (
        <directionalLight position={[2, 3, 1]} intensity={0.8} color="#FFF8E7" />
      ) : (
        <>
          <pointLight position={[0, 1.5, 0]} intensity={0.5} color="#FFD699" distance={4} />
          <pointLight position={[-1.5, 1, -1]} intensity={0.2} color="#6688AA" distance={3} />
        </>
      )}

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[5, 5]} />
        <meshStandardMaterial color="#3D3225" roughness={0.9} />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 1.25, -1.5]}>
        <planeGeometry args={[5, 2.5]} />
        <meshStandardMaterial color="#4A3F35" roughness={0.95} />
      </mesh>

      {/* Left wall */}
      <mesh position={[-1.5, 1.25, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3, 2.5]} />
        <meshStandardMaterial color="#3D3530" roughness={0.95} />
      </mesh>

      {/* Right wall */}
      <mesh position={[1.5, 1.25, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[3, 2.5]} />
        <meshStandardMaterial color="#3D3530" roughness={0.95} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 2.25, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3, 3]} />
        <meshStandardMaterial color="#2A2420" roughness={0.95} />
      </mesh>

      {/* Chair */}
      <group position={[0, 0, 0.3]}>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[0.25, 0.05, 0.25]} />
          <meshStandardMaterial color="#6B5344" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.4, -0.1]}>
          <boxGeometry args={[0.25, 0.35, 0.05]} />
          <meshStandardMaterial color="#6B5344" roughness={0.9} />
        </mesh>
        {[[-0.1, 0.1, -0.1], [0.1, 0.1, -0.1], [-0.1, 0.1, 0.1], [0.1, 0.1, 0.1]].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]}>
            <cylinderGeometry args={[0.015, 0.015, 0.4, 8]} />
            <meshStandardMaterial color="#3D3225" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Coffee Table */}
      <group position={[0, 0, -0.1]}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.03, 32]} />
          <meshStandardMaterial color="#6B5344" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 0.15, 16]} />
          <meshStandardMaterial color="#3D3225" roughness={0.8} />
        </mesh>
      </group>

      {/* Coffee Mug */}
      <InteractiveGroup position={[0, 0.21, -0.1]} type="coffee">
        <mesh>
          <cylinderGeometry args={[0.04, 0.035, 0.1, 16]} />
          <meshStandardMaterial color="#E8DCC4" roughness={0.3} />
        </mesh>
        <mesh position={[0.05, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.025, 0.008, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#E8DCC4" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.02, 16]} />
          <meshStandardMaterial color="#3D2517" roughness={0.2} />
        </mesh>
        <Steam position={[0, 0.12, 0]} />
      </InteractiveGroup>

      {/* Lamp */}
      <Lamp position={[-0.6, 0, -0.3]} />

      {/* Plant */}
      <InteractiveGroup position={[0.5, 0, -0.5]} type="plant">
        <Plant position={[0, 0, 0]} />
      </InteractiveGroup>

      {/* Bookshelf */}
      <InteractiveGroup position={[-1.2, 0.35, -0.8]} type="books">
        <mesh>
          <boxGeometry args={[0.4, 0.5, 0.15]} />
          <meshStandardMaterial color="#5C3D2E" roughness={0.9} />
        </mesh>
        {[[-0.12, 0.05, 0], [-0.06, 0.05, 0], [0, 0.05, 0], [0.06, 0.05, 0], [0.12, 0.05, 0]].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]}>
            <boxGeometry args={[0.04, 0.15 + Math.random() * 0.1, 0.1]} />
            <meshStandardMaterial color={['#8B4513', '#654321', '#8B6914', '#4A3728', '#6B5344'][i]} roughness={0.8} />
          </mesh>
        ))}
      </InteractiveGroup>

      {/* Laptop */}
      <InteractiveGroup position={[0.15, 0.2, -0.05]} type="laptop">
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[0.2, 0.015, 0.14]} />
          <meshStandardMaterial color="#2A2420" roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.1, -0.06]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[0.2, 0.14, 0.008]} />
          <meshStandardMaterial color="#1A1612" roughness={0.1} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.1, -0.055]} rotation={[-0.2, 0, 0]}>
          <planeGeometry args={[0.17, 0.12]} />
          <meshStandardMaterial color="#3D5A4A" emissive="#3D5A4A" emissiveIntensity={0.2} />
        </mesh>
      </InteractiveGroup>

      {/* Headphones */}
      <InteractiveGroup position={[-0.12, 0.32, 0.25]} type="headphones">
        <mesh>
          <torusGeometry args={[0.08, 0.01, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#2A2420" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[-0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
          <meshStandardMaterial color="#3D3225" roughness={0.7} />
        </mesh>
        <mesh position={[0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
          <meshStandardMaterial color="#3D3225" roughness={0.7} />
        </mesh>
      </InteractiveGroup>

      {/* Turntable */}
      <InteractiveGroup position={[-0.8, 0.25, -0.6]} type="turntable">
        <Turntable position={[0, 0, 0]} />
      </InteractiveGroup>

      {/* Window */}
      <group position={[0, 1, -1.48]}>
        <mesh>
          <boxGeometry args={[0.5, 0.4, 0.05]} />
          <meshStandardMaterial color="#5C3D2E" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[0.4, 0.3]} />
          <meshStandardMaterial
            color={roomState.dayNight === 'day' ? '#87CEEB' : '#1A2A3A'}
            transparent opacity={0.6}
            emissive={roomState.dayNight === 'day' ? '#87CEEB' : '#2A4A6A'}
            emissiveIntensity={roomState.dayNight === 'day' ? 0.3 : 0.1}
          />
        </mesh>
        {roomState.dayNight === 'night' && (
          <>
            <mesh position={[-0.1, 0.1, 0.02]}>
              <sphereGeometry args={[0.005, 8, 8]} />
              <meshStandardMaterial emissive="#FFFFFF" emissiveIntensity={1} />
            </mesh>
            <mesh position={[0.08, 0.05, 0.02]}>
              <sphereGeometry args={[0.003, 8, 8]} />
              <meshStandardMaterial emissive="#FFFFFF" emissiveIntensity={1} />
            </mesh>
            <mesh position={[0.05, 0.12, 0.02]}>
              <sphereGeometry args={[0.004, 8, 8]} />
              <meshStandardMaterial emissive="#FFFFFF" emissiveIntensity={0.8} />
            </mesh>
          </>
        )}
      </group>

      {/* Curtains */}
      <mesh position={[-0.3, 1, -1.45]}>
        <planeGeometry args={[0.15, 0.5]} />
        <meshStandardMaterial color="#D4C4A8" roughness={0.9} side={THREE.DoubleSide} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0.3, 1, -1.45]}>
        <planeGeometry args={[0.15, 0.5]} />
        <meshStandardMaterial color="#D4C4A8" roughness={0.9} side={THREE.DoubleSide} transparent opacity={0.9} />
      </mesh>

      {/* Dust Particles */}
      <DustParticles />

      {/* Message Toast */}
      {message && (
        <group position={[0, 1, 0]}>
          <mesh>
            <sphereGeometry args={[0.01]} />
            <meshBasicMaterial transparent opacity={0} />
          </mesh>
        </group>
      )}
    </>
  )
}

export default function CoffeeRoom() {
  return (
    <div className="w-full h-full">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0.8, 2]} fov={60} />
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={1}
          maxDistance={4}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2}
        />
        <Room />
      </Canvas>
    </div>
  )
}
