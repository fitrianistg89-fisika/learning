import * as THREE from 'three';
import { SurfaceId } from '../types/physics';

export function createRulerTexture(
  maxMeters: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#122d52';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#225088';
  ctx.fillRect(0, 0, canvas.width, 10);
  ctx.fillRect(0, canvas.height - 10, canvas.width, 10);

  const paddingX = 64;
  const usableW = canvas.width - paddingX * 2;
  const totalSubTicks = maxMeters * 10;

  ctx.strokeStyle = '#94a3b8';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 28px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  for (let i = 0; i <= totalSubTicks; i++) {
    const x = paddingX + (i / totalSubTicks) * usableW;
    const isMajor = i % 10 === 0;
    const isHalf = i % 5 === 0 && !isMajor;

    ctx.lineWidth = isMajor ? 4 : isHalf ? 2.5 : 1.5;
    ctx.strokeStyle = isMajor ? '#38bdf8' : isHalf ? '#facc15' : '#64748b';
    const tickH = isMajor ? 44 : isHalf ? 30 : 18;

    ctx.beginPath();
    ctx.moveTo(x, 10);
    ctx.lineTo(x, 10 + tickH);
    ctx.stroke();

    if (isMajor) {
      const m = i / 10;
      ctx.fillText(`${m}m`, x, 64);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createSurfaceTexture(
  surfaceId: SurfaceId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (surfaceId === 'ice') {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#bae6fd');
    grad.addColorStop(0.5, '#e0f2fe');
    grad.addColorStop(1, '#7dd3fc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 47) % 512, 0);
      ctx.lineTo(((i * 47 + 160) % 512), 512);
      ctx.stroke();
    }
  } else if (surfaceId === 'wood') {
    ctx.fillStyle = '#a47148';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 6) {
      const shade = Math.sin(y * 0.08) * 14;
      ctx.fillStyle = `rgb(${164 + shade}, ${113 + shade * 0.7}, ${72 + shade * 0.5})`;
      ctx.fillRect(0, y, 512, 4);
    }
    ctx.strokeStyle = 'rgba(69, 39, 19, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = i * 85 + 20;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + 12, 340, y - 10, 512, y + 4);
      ctx.stroke();
    }
  } else if (surfaceId === 'rubber') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#0f172a';
    for (let x = 0; x < 512; x += 24) {
      ctx.fillRect(x, 0, 10, 512);
    }
    ctx.fillStyle = '#334155';
    for (let y = 0; y < 512; y += 24) {
      ctx.fillRect(0, y, 512, 4);
    }
  } else {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    for (let i = 0; i < 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createLabFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#173866';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle calibration sub-grid
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Major 1m boundary line
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(11, 24, 48, 0.55)');
  grad.addColorStop(0.55, 'rgba(11, 24, 48, 0.20)');
  grad.addColorStop(1, 'rgba(11, 24, 48, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
