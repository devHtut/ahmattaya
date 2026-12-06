import * as THREE from 'three'
import type { CakeRecipe, CakeTopper } from '../../../shared/models/cake.ts'
import { topperLines } from './decoration-layout.ts'
import { tierRadii } from './surface.ts'

const font = "700 51px Padauk, 'Noto Sans Myanmar', sans-serif"

export async function loadCakeTopperFont(text: string | undefined) {
  if (!text?.trim() || typeof document === 'undefined' || !document.fonts)
    return
  try {
    await document.fonts.load('700 51px Padauk', text)
  } catch {
    // The canvas can still use the device's Myanmar or sans-serif fallback.
  }
}

function topperTexture(topper: CakeTopper) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 192
  const context = canvas.getContext('2d')
  if (!context) return null
  context.fillStyle = topper.plaque
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.font = font
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillStyle = topper.color
  const lines = topperLines(topper.text)
  for (let i = 0; i < lines.length; i++)
    context.fillText(lines[i], 256, 96 + (i - (lines.length - 1) / 2) * 48, 468)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function buildTopper(topper: CakeTopper, tiers: CakeRecipe['tiers']) {
  const group = new THREE.Group()
  const radius = tierRadii[tiers - 1]
  const width = Math.min(1.17, radius * 1.43)
  group.name = 'cake-message-topper'
  group.position.set(
    radius * topper.position.x,
    tiers * 0.67,
    radius * topper.position.z,
  )
  group.scale.setScalar(topper.size)
  const plaquePaint = new THREE.MeshStandardMaterial({
    color: topper.plaque,
    roughness: 0.68,
  })
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.019, 0.23, 10),
    plaquePaint,
  )
  post.position.y = 0.11
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.34, 0.038),
    plaquePaint,
  )
  plate.position.y = 0.33
  group.add(post, plate)
  const texture = topperTexture(topper)
  if (texture) {
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 0.96, 0.32),
      new THREE.MeshStandardMaterial({ map: texture, roughness: 0.86 }),
    )
    face.position.set(0, 0.33, 0.02)
    group.add(face)
  }
  return group
}
