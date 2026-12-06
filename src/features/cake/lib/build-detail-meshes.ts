import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type {
  CakeRecipe,
  CakeTierDetail,
  CakeTopping,
} from '../../../shared/models/cake.ts'
import {
  dripDepth,
  getBorderCount,
  getToppingPosition,
} from './decoration-layout.ts'

export function buildBorder(
  border: NonNullable<CakeTierDetail['border']>,
  radius: number,
  top: number,
) {
  const { style, size, spacing, color } = border
  const geometry = new THREE.SphereGeometry(0.065, 20, 12)
  if (style !== 'pearl') {
    const positions = geometry.attributes.position
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i),
        y = positions.getY(i),
        z = positions.getZ(i)
      const angle = Math.atan2(z, x)
      const ridge = 1 + 0.17 * Math.cos(angle * 7 + y * 44)
      positions.setXYZ(i, x * ridge, y, z * ridge)
    }
    geometry.computeVertexNormals()
    const normals = geometry.attributes.normal
    for (let i = 0; i < normals.count; i++) {
      // Unused seam vertices at the sphere poles have no adjacent faces.
      if (Math.hypot(normals.getX(i), normals.getY(i), normals.getZ(i)) === 0)
        normals.setXYZ(i, 0, Math.sign(positions.getY(i)), 0)
    }
    geometry.scale(
      style === 'shell' ? 1.42 : 1.11,
      style === 'shell' ? 0.66 : 1.03,
      0.98,
    )
  }
  geometry.scale(size, size, size)
  const count = getBorderCount(radius, size, spacing)
  const pieces = Array.from({ length: count }, (_, index) => {
    const angle = (index * Math.PI * 2) / count
    const piece = geometry.clone()
    if (style === 'shell') piece.rotateY(-angle - Math.PI / 2)
    piece.translate(
      radius * Math.cos(angle),
      top - 0.01,
      radius * Math.sin(angle),
    )
    return piece
  })
  const merged = mergeGeometries(pieces)!
  geometry.dispose()
  pieces.forEach((piece) => piece.dispose())
  const mesh = new THREE.Mesh(
    merged,
    new THREE.MeshStandardMaterial({ color, roughness: 0.46 }),
  )
  mesh.castShadow = true
  return mesh
}

export function buildFrosting(
  frosting: NonNullable<CakeTierDetail['frosting']>,
  radius: number,
  bottom: number,
  creamColor: string,
) {
  const group = new THREE.Group()
  const { style, color } = frosting
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: style === 'drip' ? 0.36 : 0.66,
  })
  const outer = radius + 0.03
  if (style === 'drip') {
    const geometry = new THREE.CylinderGeometry(
      outer + 0.004,
      outer + 0.004,
      1,
      128,
      1,
      true,
    )
    const positions = geometry.attributes.position
    for (let i = 0; i < positions.count; i++) {
      const angle = Math.atan2(positions.getX(i), positions.getZ(i))
      positions.setY(i, 0.657 - (positions.getY(i) > 0 ? 0 : dripDepth(angle)))
    }
    geometry.computeVertexNormals()
    const edge = new THREE.Mesh(geometry, material)
    const glaze = new THREE.Mesh(
      new THREE.CylinderGeometry(outer + 0.004, outer + 0.004, 0.014, 64),
      material,
    )
    glaze.position.y = 0.663
    group.add(edge, glaze)
  } else if (style === 'ombre') {
    material.dispose()
    const light = new THREE.Color(creamColor)
    const dark = new THREE.Color(color)
    const bands = 16
    for (let i = 0; i < bands; i++) {
      const shade = dark.clone().lerp(light, i / (bands - 1))
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(outer, outer, 0.55 / bands, 64, 1, true),
        new THREE.MeshStandardMaterial({ color: shade, roughness: 0.75 }),
      )
      mesh.position.y = 0.025 + ((i + 0.5) * 0.55) / bands
      group.add(mesh)
    }
  } else if (style === 'ribbed') {
    const icing = new THREE.Mesh(
      new THREE.CylinderGeometry(outer, outer, 0.53, 64, 1, true),
      material,
    )
    icing.position.y = 0.28
    group.add(icing)
    const rib = new THREE.CapsuleGeometry(0.022, 0.47, 4, 6)
    const count = Math.round(radius * 63)
    const ribs = Array.from({ length: count }, (_, i) => {
      const angle = (i * Math.PI * 2) / count
      return rib
        .clone()
        .translate(outer * Math.cos(angle), 0.28, outer * Math.sin(angle))
    })
    group.add(new THREE.Mesh(mergeGeometries(ribs)!, material))
    rib.dispose()
    ribs.forEach((piece) => piece.dispose())
  } else {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(
        outer + 0.012,
        outer + 0.012,
        0.13,
        64,
        1,
        true,
      ),
      material,
    )
    band.position.y = 0.14
    group.add(band)
    const seam = new THREE.TorusGeometry(outer + 0.013, 0.008, 6, 64)
    seam.rotateX(Math.PI / 2)
    const seamMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color).lerp(new THREE.Color('#fff4df'), 0.36),
      roughness: 0.54,
    })
    for (const height of [0.081, 0.199]) {
      const trim = new THREE.Mesh(seam, seamMaterial)
      trim.position.y = height
      group.add(trim)
    }
  }
  group.position.y = bottom
  return group
}

export function buildTopping(topping: CakeTopping, tiers: CakeRecipe['tiers']) {
  const group = new THREE.Group()
  const material = new THREE.MeshStandardMaterial({
    color: topping.color,
    roughness: 0.54,
  })
  const addMesh = (
    geometry: THREE.BufferGeometry,
    x: number,
    y: number,
    z: number,
    paint = material,
  ) => {
    const mesh = new THREE.Mesh(geometry, paint)
    mesh.position.set(x, y, z)
    mesh.castShadow = true
    group.add(mesh)
    return mesh
  }
  if (topping.style === 'strawberry') {
    const body = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.033, 0.018),
        new THREE.Vector2(0.061, 0.056),
        new THREE.Vector2(0.079, 0.102),
        new THREE.Vector2(0.07, 0.138),
        new THREE.Vector2(0.046, 0.157),
        new THREE.Vector2(0, 0.162),
      ],
      20,
    )
    body.normalizeNormals()
    addMesh(body, 0, 0, 0)
    const leaves = new THREE.MeshStandardMaterial({ color: '#4b763d' })
    const leafGeometry = new THREE.SphereGeometry(0.044, 10, 6).scale(
      1,
      0.22,
      0.39,
    )
    const leafPieces = Array.from({ length: 5 }, (_, i) =>
      leafGeometry.clone().rotateY((i * Math.PI) / 5),
    )
    addMesh(mergeGeometries(leafPieces)!, 0, 0.156, 0, leaves)
    leafGeometry.dispose()
    leafPieces.forEach((leaf) => leaf.dispose())
    const seedMaterial = new THREE.MeshStandardMaterial({ color: '#ffe2aa' })
    const seed = new THREE.SphereGeometry(0.0055, 6, 4)
    const seedPieces: THREE.BufferGeometry[] = []
    for (const [level, radius] of [
      [0.053, 0.06],
      [0.104, 0.077],
      [0.136, 0.068],
    ]) {
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 7 + level * 15
        seedPieces.push(
          seed
            .clone()
            .translate(Math.cos(a) * radius, level, Math.sin(a) * radius),
        )
      }
    }
    addMesh(mergeGeometries(seedPieces)!, 0, 0, 0, seedMaterial)
    seed.dispose()
    seedPieces.forEach((piece) => piece.dispose())
  } else if (topping.style === 'chocolate') {
    const outline = new THREE.Shape()
      .moveTo(-0.076, 0)
      .lineTo(0.075, 0)
      .lineTo(0.048, 0.137)
      .lineTo(-0.022, 0.181)
      .lineTo(-0.086, 0.1)
      .closePath()
    const shard = addMesh(
      new THREE.ExtrudeGeometry(outline, {
        depth: 0.018,
        bevelSize: 0.006,
        bevelThickness: 0.005,
        bevelSegments: 1,
      }),
      0,
      0,
      0,
    )
    shard.rotation.x = -0.24
  } else if (topping.style === 'flower') {
    const petal = new THREE.SphereGeometry(0.058, 12, 8).scale(1, 0.43, 0.54)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      const mesh = addMesh(
        petal,
        Math.cos(a) * 0.052,
        0.034,
        Math.sin(a) * 0.052,
      )
      mesh.rotation.y = -a
    }
    addMesh(
      new THREE.SphereGeometry(0.031, 12, 8),
      0,
      0.055,
      0,
      new THREE.MeshStandardMaterial({ color: '#edbb58' }),
    )
  } else {
    const loop = new THREE.TorusGeometry(0.051, 0.016, 8, 20).scale(
      1.25,
      0.72,
      1,
    )
    addMesh(loop, -0.064, 0.077, 0).rotation.z = -0.32
    addMesh(loop, 0.064, 0.077, 0).rotation.z = 0.32
    addMesh(new THREE.SphereGeometry(0.028, 12, 8), 0, 0.07, 0)
    const tail = new THREE.BoxGeometry(0.03, 0.075, 0.013)
    addMesh(tail, -0.027, 0.029, 0).rotation.z = -0.43
    addMesh(tail, 0.027, 0.029, 0).rotation.z = 0.43
  }
  const { x, y, z, scale } = getToppingPosition(topping, tiers)
  group.name = `topping:${topping.id}`
  group.position.set(x, y, z)
  group.rotation.y = (topping.rotation * Math.PI) / 180
  group.scale.setScalar(scale)
  return group
}
