import * as THREE from 'three';

export interface VectorArrow {
  group: THREE.Group;
  shaft: THREE.Mesh;
  head: THREE.Mesh;
  tipWorld: THREE.Vector3;
  label: string;
  color: string;
  visible: boolean;
}

export interface ScreenVectorLabel {
  id: string;
  text: string;
  color: string;
  x: number;
  y: number;
  visible: boolean;
}

const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _proj = new THREE.Vector3();

export function createVectorArrow(hexColor: number, label: string, cssColor: string): VectorArrow {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: hexColor,
    emissive: hexColor,
    emissiveIntensity: 0.25,
    roughness: 0.3,
    metalness: 0.2,
  });

  const shaftGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 14);
  shaftGeo.translate(0, 0.5, 0);
  const shaft = new THREE.Mesh(shaftGeo, mat);

  const headGeo = new THREE.ConeGeometry(0.085, 0.24, 16);
  headGeo.translate(0, 0.12, 0);
  const head = new THREE.Mesh(headGeo, mat);

  group.add(shaft);
  group.add(head);
  group.visible = false;

  return {
    group,
    shaft,
    head,
    tipWorld: new THREE.Vector3(),
    label,
    color: cssColor,
    visible: false,
  };
}

export function updateVectorArrow(
  arrow: VectorArrow,
  origin: THREE.Vector3,
  direction: THREE.Vector3,
  magnitude: number,
  scalePerUnit: number,
  show: boolean
): void {
  const absMag = Math.abs(magnitude);
  if (!show || absMag < 0.05) {
    arrow.group.visible = false;
    arrow.visible = false;
    return;
  }

  const totalLen = THREE.MathUtils.clamp(absMag * scalePerUnit, 0.35, 2.3);
  const headLen = 0.24;
  const shaftLen = Math.max(0.12, totalLen - headLen);

  _dir.copy(direction);
  if (magnitude < 0) _dir.negate();
  if (_dir.lengthSq() < 1e-8) {
    arrow.group.visible = false;
    arrow.visible = false;
    return;
  }
  _dir.normalize();

  arrow.group.position.copy(origin);
  _quat.setFromUnitVectors(_up, _dir);
  arrow.group.quaternion.copy(_quat);

  arrow.shaft.scale.set(1, shaftLen, 1);
  arrow.head.position.set(0, shaftLen, 0);

  arrow.tipWorld.copy(origin).addScaledVector(_dir, totalLen + 0.14);
  arrow.group.visible = true;
  arrow.visible = true;
}

export function projectVectorLabels(
  arrows: Record<string, VectorArrow>,
  camera: THREE.Camera,
  width: number,
  height: number
): ScreenVectorLabel[] {
  const result: ScreenVectorLabel[] = [];
  for (const [id, arrow] of Object.entries(arrows)) {
    if (!arrow.visible) continue;
    _proj.copy(arrow.tipWorld).project(camera);
    if (_proj.z > 1 || _proj.z < -1) continue;
    const x = ((_proj.x + 1) / 2) * width;
    const y = ((-_proj.y + 1) / 2) * height;
    if (x < -40 || x > width + 40 || y < -30 || y > height + 30) continue;
    result.push({
      id,
      text: arrow.label,
      color: arrow.color,
      x,
      y,
      visible: true,
    });
  }
  return result;
}
