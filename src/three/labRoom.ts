import * as THREE from 'three';

export interface LabRoomOptions {
  width?: number;
  depth?: number;
  height?: number;
  maxAnisotropy: number;
  /** Keep central area clear for interactive apparatus & top-down camera */
  forInteractiveLab?: boolean;
}

export interface LabRoomInstance {
  group: THREE.Group;
  dispose: () => void;
}

function createChalkboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Classic dark slate-emerald school laboratory chalkboard
  const bgGrad = ctx.createLinearGradient(0, 0, 1280, 512);
  bgGrad.addColorStop(0, '#13383b');
  bgGrad.addColorStop(0.5, '#174245');
  bgGrad.addColorStop(1, '#113336');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle chalk smudge patches for realism
  ctx.fillStyle = 'rgba(226, 232, 240, 0.035)';
  for (let i = 0; i < 48; i++) {
    ctx.fillRect((i * 97) % 1180, (i * 53) % 460, 110, 32);
  }

  // Wooden chalkboard frame
  ctx.strokeStyle = '#7c5333';
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, canvas.width - 22, canvas.height - 22);
  ctx.strokeStyle = '#5c3b22';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);

  // Header
  ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
  ctx.font = '700 32px "IBM Plex Mono", monospace';
  ctx.fillText('LABORATORIUM FISIKA · DINAMIKA GERAK (FASE F)', 64, 78);

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 96);
  ctx.lineTo(940, 96);
  ctx.stroke();

  // Equations
  ctx.font = '600 27px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(125, 211, 252, 0.9)';
  ctx.fillText('Hukum II Newton :  ΣF = m · a', 64, 152);

  ctx.fillStyle = 'rgba(253, 224, 71, 0.88)';
  ctx.fillText('Gaya Gesek      :  fs,maks = μs · N  |  fk = μk · N', 64, 204);

  ctx.fillStyle = 'rgba(110, 231, 183, 0.88)';
  ctx.fillText('Bidang Miring   :  wx = m·g·sin θ    N = m·g·cos θ', 64, 256);

  ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
  ctx.font = '500 23px "IBM Plex Mono", monospace';
  ctx.fillText('Mesin Atwood    :  a = (m₂ - m₁)·g / (m₁ + m₂)    g = 9,8 m/s²', 64, 308);

  // Free body diagram sketch on left-bottom
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
  ctx.lineWidth = 3;
  ctx.strokeRect(140, 368, 86, 56);
  // Arrow F
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.beginPath();
  ctx.moveTo(226, 396);
  ctx.lineTo(310, 396);
  ctx.lineTo(298, 388);
  ctx.moveTo(310, 396);
  ctx.lineTo(298, 404);
  ctx.stroke();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.9)';
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.fillText('F', 318, 402);

  // Incline chalk diagram on right
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(860, 420);
  ctx.lineTo(1180, 420);
  ctx.lineTo(1180, 230);
  ctx.closePath();
  ctx.stroke();

  ctx.save();
  ctx.translate(1030, 320);
  ctx.rotate(-Math.atan2(190, 320));
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
  ctx.strokeRect(-36, -30, 72, 30);
  ctx.restore();

  ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
  ctx.fillText('θ', 918, 406);

  // Atwood sketch in middle-bottom
  ctx.strokeStyle = 'rgba(110, 231, 183, 0.78)';
  ctx.beginPath();
  ctx.arc(610, 360, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(582, 360);
  ctx.lineTo(582, 435);
  ctx.moveTo(638, 360);
  ctx.lineTo(638, 448);
  ctx.stroke();
  ctx.strokeRect(568, 435, 28, 28);
  ctx.strokeRect(624, 448, 28, 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createPosterTexture(
  kind: 'newton' | 'safety',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#183763';
  ctx.fillRect(0, 0, 512, 680);

  // Outer border
  ctx.strokeStyle = kind === 'newton' ? '#38bdf8' : '#34d399';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 476, 644);

  // Header band
  ctx.fillStyle = kind === 'newton' ? '#0ea5e9' : '#10b981';
  ctx.fillRect(34, 34, 444, 86);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    kind === 'newton' ? '3 HUKUM NEWTON' : 'TATA TERTIB LAB',
    256,
    88
  );

  ctx.textAlign = 'left';
  if (kind === 'newton') {
    const items = [
      { title: 'Hukum I (Inersia)', desc: 'ΣF = 0 → diam atau GLB', col: '#7dd3fc' },
      { title: 'Hukum II (Dinamika)', desc: 'ΣF = m · a (searah gaya)', col: '#fde047' },
      { title: 'Hukum III (Aksi-Reaksi)', desc: 'F_aksi = -F_reaksi', col: '#6ee7b7' },
    ];
    items.forEach((it, idx) => {
      const y = 175 + idx * 155;
      ctx.fillStyle = '#132c52';
      ctx.fillRect(46, y, 420, 125);
      ctx.strokeStyle = it.col;
      ctx.lineWidth = 3;
      ctx.strokeRect(46, y, 420, 125);

      ctx.fillStyle = it.col;
      ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(it.title, 68, y + 46);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 22px "IBM Plex Mono", monospace';
      ctx.fillText(it.desc, 68, y + 92);
    });
  } else {
    const rules = [
      '1. Periksa massa & gaya',
      '   sebelum memulai gerak',
      '2. Kalibrasi permukaan',
      '   lintasan & sudut θ',
      '3. Amati vektor gaya 3D',
      '   W, N, fg, dan T',
      '4. Catat data ke tabel',
      '   & lengkapi LKPD siswa',
    ];
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    rules.forEach((line, i) => {
      ctx.fillText(line, 56, 185 + i * 54);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createWallClockTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1e3a5f';
  ctx.lineWidth = 10;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI) / 6;
    const x1 = 128 + Math.cos(ang) * 92;
    const y1 = 128 + Math.sin(ang) * 92;
    const x2 = 128 + Math.cos(ang) * 106;
    const y2 = 128 + Math.sin(ang) * 106;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Hands at 09:20
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(80, 92);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(188, 165);
  ctx.stroke();

  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(128, 128, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createWindowViewTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Soft natural daytime sky gradient visible through frosted lab windows
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(0.55, '#7dd3fc');
  sky.addColorStop(0.82, '#bae6fd');
  sky.addColorStop(1, '#34d399');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle distant campus tree silhouettes
  ctx.fillStyle = 'rgba(16, 110, 82, 0.35)';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(36 + i * 68, 430 + (i % 2) * 14, 52, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft horizontal Venetian blinds hint
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  for (let y = 0; y < 512; y += 22) {
    ctx.fillRect(0, y, 512, 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCeramicFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b3b66';
  ctx.fillRect(0, 0, 512, 512);

  // Alternating subtle ceramic tile tone
  ctx.fillStyle = '#1f4474';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillRect(256, 256, 256, 256);

  // Clean grout joints
  ctx.strokeStyle = 'rgba(148, 197, 233, 0.22)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function buildLabRoom(options: LabRoomOptions): LabRoomInstance {
  const {
    width = 28,
    depth = 25,
    height = 12.6,
    maxAnisotropy,
    forInteractiveLab = true,
  } = options;

  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  const halfW = width / 2;
  const backZ = forInteractiveLab ? -11.5 : -9.0;
  const frontZ = backZ + depth;
  const centerZ = (backZ + frontZ) / 2;

  // Materials
  const wallMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e3f6e,
      roughness: 0.85,
      metalness: 0.05,
    })
  );
  const dadoMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x264e82,
      roughness: 0.62,
      metalness: 0.14,
    })
  );
  const woodMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x8f623d,
      roughness: 0.58,
      metalness: 0.06,
    })
  );
  const darkBenchTopMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x152f52,
      roughness: 0.42,
      metalness: 0.25,
    })
  );
  const chromeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdbe4ef,
      roughness: 0.24,
      metalness: 0.85,
    })
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.24,
      metalness: 0.85,
    })
  );
  const emeraldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.35,
      metalness: 0.35,
    })
  );
  const cyanMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.32,
      metalness: 0.4,
    })
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    })
  );
  const ceilingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x18345c,
      roughness: 0.9,
    })
  );

  // -------------------------------------------------------------------------
  // 1. FLOOR & WALLS & CEILING
  // -------------------------------------------------------------------------
  if (!forInteractiveLab) {
    const floorTex = track(createCeramicFloorTexture(maxAnisotropy));
    const floor = new THREE.Mesh(
      track(new THREE.PlaneGeometry(width + 2, depth + 2)),
      track(
        new THREE.MeshStandardMaterial({
          map: floorTex,
          roughness: 0.72,
          metalness: 0.1,
        })
      )
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, centerZ);
    floor.receiveShadow = true;
    group.add(floor);
  }

  // Back wall
  const backWall = new THREE.Mesh(
    track(new THREE.PlaneGeometry(width, height)),
    wallMat
  );
  backWall.position.set(0, height / 2, backZ);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Front wall (behind camera; visible if user orbits 180° in lab)
  const frontWall = new THREE.Mesh(
    track(new THREE.PlaneGeometry(width, height)),
    wallMat
  );
  frontWall.rotation.y = Math.PI;
  frontWall.position.set(0, height / 2, frontZ);
  group.add(frontWall);

  // Double exit door on front wall
  const doorFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.2, 3.8, 0.14)),
    woodMat
  );
  doorFrame.position.set(0, 1.9, frontZ - 0.07);
  const doorLeft = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.42, 3.6, 0.16)),
    dadoMat
  );
  doorLeft.position.set(-0.74, 1.82, frontZ - 0.08);
  const doorRight = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.42, 3.6, 0.16)),
    dadoMat
  );
  doorRight.position.set(0.74, 1.82, frontZ - 0.08);
  group.add(doorFrame, doorLeft, doorRight);

  // Left & Right walls
  const leftWall = new THREE.Mesh(
    track(new THREE.PlaneGeometry(depth, height)),
    wallMat
  );
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-halfW, height / 2, centerZ);
  group.add(leftWall);

  const rightWall = new THREE.Mesh(
    track(new THREE.PlaneGeometry(depth, height)),
    wallMat
  );
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(halfW, height / 2, centerZ);
  group.add(rightWall);

  // Dado / Wainscoting + Wood Chair Rail along perimeter walls
  const dadoHeight = 1.6;
  const backDado = new THREE.Mesh(
    track(new THREE.BoxGeometry(width, dadoHeight, 0.08)),
    dadoMat
  );
  backDado.position.set(0, dadoHeight / 2, backZ + 0.04);
  const backRail = new THREE.Mesh(
    track(new THREE.BoxGeometry(width, 0.12, 0.14)),
    woodMat
  );
  backRail.position.set(0, dadoHeight, backZ + 0.06);

  const leftDado = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.08, dadoHeight, depth)),
    dadoMat
  );
  leftDado.position.set(-halfW + 0.04, dadoHeight / 2, centerZ);
  const leftRail = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.14, 0.12, depth)),
    woodMat
  );
  leftRail.position.set(-halfW + 0.06, dadoHeight, centerZ);

  const rightDado = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.08, dadoHeight, depth)),
    dadoMat
  );
  rightDado.position.set(halfW - 0.04, dadoHeight / 2, centerZ);
  const rightRail = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.14, 0.12, depth)),
    woodMat
  );
  rightRail.position.set(halfW - 0.06, dadoHeight, centerZ);

  group.add(backDado, backRail, leftDado, leftRail, rightDado, rightRail);

  // Ceiling & Lab Ceiling Light Fixtures
  const ceiling = new THREE.Mesh(
    track(new THREE.PlaneGeometry(width, depth)),
    ceilingMat
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, height, centerZ);
  group.add(ceiling);

  const lightFixtureMat = track(
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  for (const lz of [backZ + 4.5, backZ + 11.5, backZ + 18.5]) {
    for (const lx of [-halfW * 0.45, halfW * 0.45]) {
      const housing = new THREE.Mesh(
        track(new THREE.BoxGeometry(3.2, 0.12, 0.9)),
        chromeMat
      );
      housing.position.set(lx, height - 0.06, lz);
      const diffuser = new THREE.Mesh(
        track(new THREE.BoxGeometry(2.95, 0.04, 0.72)),
        lightFixtureMat
      );
      diffuser.position.set(lx, height - 0.13, lz);
      group.add(housing, diffuser);
    }
  }

  // -------------------------------------------------------------------------
  // 2. SUNLIT LABORATORY WINDOWS ON LEFT WALL
  // -------------------------------------------------------------------------
  const winTex = track(createWindowViewTexture(maxAnisotropy));
  const winGlassMat = track(
    new THREE.MeshBasicMaterial({ map: winTex })
  );
  const windowZPositions = [backZ + 5.2, backZ + 12.0, backZ + 18.8];
  for (const wz of windowZPositions) {
    const winGroup = new THREE.Group();
    winGroup.position.set(-halfW + 0.06, 4.3, wz);
    winGroup.rotation.y = Math.PI / 2;

    const frame = new THREE.Mesh(
      track(new THREE.BoxGeometry(4.4, 3.4, 0.16)),
      chromeMat
    );
    const pane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(4.0, 3.0)),
      winGlassMat
    );
    pane.position.z = 0.09;

    // Cross mullions
    const mullionV = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.1, 3.1, 0.18)),
      chromeMat
    );
    const mullionH = new THREE.Mesh(
      track(new THREE.BoxGeometry(4.1, 0.1, 0.18)),
      chromeMat
    );
    // Window sill
    const sill = new THREE.Mesh(
      track(new THREE.BoxGeometry(4.7, 0.12, 0.42)),
      woodMat
    );
    sill.position.set(0, -1.72, 0.18);

    winGroup.add(frame, pane, mullionV, mullionH, sill);
    group.add(winGroup);
  }

  // -------------------------------------------------------------------------
  // 3. BACK WALL: CHALKBOARD, CLOCK, POSTERS & GLASS CABINETS
  // -------------------------------------------------------------------------
  const boardW = forInteractiveLab ? 9.6 : 8.4;
  const boardH = 3.5;
  const boardY = 4.2;

  const boardTex = track(createChalkboardTexture(maxAnisotropy));
  const chalkboard = new THREE.Mesh(
    track(new THREE.BoxGeometry(boardW, boardH, 0.12)),
    track(new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.72 }))
  );
  chalkboard.position.set(0, boardY, backZ + 0.08);
  group.add(chalkboard);

  // Chalkboard bottom tray + chalks & eraser
  const chalkTray = new THREE.Mesh(
    track(new THREE.BoxGeometry(boardW, 0.1, 0.24)),
    woodMat
  );
  chalkTray.position.set(0, boardY - boardH / 2 - 0.02, backZ + 0.18);
  const eraser = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 0.08, 0.12)),
    darkBenchTopMat
  );
  eraser.position.set(-1.5, boardY - boardH / 2 + 0.07, backZ + 0.2);
  group.add(chalkTray, eraser);

  // Analog Wall Clock above chalkboard
  const clockTex = track(createWallClockTexture(maxAnisotropy));
  const clockBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 28)),
    chromeMat
  );
  clockBody.rotation.x = Math.PI / 2;
  clockBody.position.set(0, boardY + boardH / 2 + 1.05, backZ + 0.08);
  const clockFace = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.54, 28)),
    track(new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.4 }))
  );
  clockFace.position.set(0, boardY + boardH / 2 + 1.05, backZ + 0.14);
  group.add(clockBody, clockFace);

  // Physics Wall Posters flanking chalkboard
  const newtonTex = track(createPosterTexture('newton', maxAnisotropy));
  const safetyTex = track(createPosterTexture('safety', maxAnisotropy));

  const posterOffsetX = boardW / 2 + 1.75;
  const posterSpecs: Array<{ x: number; tex: THREE.CanvasTexture }> = [
    { x: -posterOffsetX, tex: newtonTex },
    { x: posterOffsetX, tex: safetyTex },
  ];
  for (const ps of posterSpecs) {
    const pFrame = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.9, 2.5, 0.06)),
      woodMat
    );
    pFrame.position.set(ps.x, boardY + 0.15, backZ + 0.05);
    const pCanvas = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.74, 2.34)),
      track(new THREE.MeshStandardMaterial({ map: ps.tex, roughness: 0.55 }))
    );
    pCanvas.position.set(ps.x, boardY + 0.15, backZ + 0.09);
    group.add(pFrame, pCanvas);
  }

  // Tall Glass Apparatus Cabinets in back corners
  function buildGlassCabinet(x: number, z: number, rotY = 0) {
    const cab = new THREE.Group();
    cab.position.set(x, 0, z);
    cab.rotation.y = rotY;

    const backPanel = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.6, 4.4, 0.1)),
      dadoMat
    );
    backPanel.position.set(0, 2.2, -0.45);
    const baseBox = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.6, 1.3, 1.0)),
      woodMat
    );
    baseBox.position.set(0, 0.65, 0);
    const topCap = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.7, 0.14, 1.08)),
      woodMat
    );
    topCap.position.set(0, 4.42, 0);

    const sideL = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.1, 3.05, 1.0)),
      woodMat
    );
    sideL.position.set(-1.25, 2.82, 0);
    const sideR = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.1, 3.05, 1.0)),
      woodMat
    );
    sideR.position.set(1.25, 2.82, 0);

    cab.add(backPanel, baseBox, topCap, sideL, sideR);

    // 2 inner shelves + lab equipment props
    for (let s = 0; s < 3; s++) {
      const sy = 1.35 + s * 0.96;
      const shelf = new THREE.Mesh(
        track(new THREE.BoxGeometry(2.4, 0.06, 0.9)),
        woodMat
      );
      shelf.position.set(0, sy, 0);
      cab.add(shelf);

      // Slotted weights, flasks, test blocks on each shelf
      const brassWeight = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.14, 0.18, 0.36, 16)),
        brassMat
      );
      brassWeight.position.set(-0.65 + s * 0.15, sy + 0.21, 0.05);
      const beaker = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 16)),
        s === 1 ? emeraldMat : cyanMat
      );
      beaker.position.set(0.15, sy + 0.24, 0.05);
      const boxProp = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.36, 0.24, 0.3)),
        chromeMat
      );
      boxProp.position.set(0.75, sy + 0.15, 0.05);
      cab.add(brassWeight, beaker, boxProp);
    }

    // Front glass doors
    const doorGlass = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.4, 2.95, 0.03)),
      glassMat
    );
    doorGlass.position.set(0, 2.85, 0.48);
    cab.add(doorGlass);

    group.add(cab);
  }

  const cabX = forInteractiveLab ? halfW - 2.3 : halfW - 2.6;
  buildGlassCabinet(-cabX, backZ + 0.65, 0.15);
  buildGlassCabinet(cabX, backZ + 0.65, -0.15);

  // -------------------------------------------------------------------------
  // 4. PERIMETER STUDENT WORKBENCHES, STOOLS & LAB PROPS
  // -------------------------------------------------------------------------
  function makeBenchWithStools(
    w: number,
    d: number,
    h: number,
    withStools = true
  ): THREE.Group {
    const bg = new THREE.Group();
    const top = new THREE.Mesh(
      track(new THREE.BoxGeometry(w, 0.12, d)),
      darkBenchTopMat
    );
    top.position.y = h;
    top.castShadow = true;
    top.receiveShadow = true;

    const apron = new THREE.Mesh(
      track(new THREE.BoxGeometry(w - 0.18, 0.18, d - 0.18)),
      woodMat
    );
    apron.position.y = h - 0.15;
    bg.add(top, apron);

    for (const lx of [-w / 2 + 0.18, w / 2 - 0.18]) {
      for (const lz of [-d / 2 + 0.18, d / 2 - 0.18]) {
        const leg = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.09, h - 0.06, 0.09)),
          chromeMat
        );
        leg.position.set(lx, (h - 0.06) / 2, lz);
        bg.add(leg);
      }
    }

    if (withStools) {
      for (const sx of [-w * 0.25, w * 0.25]) {
        const stool = new THREE.Group();
        stool.position.set(sx, 0, d * 0.65);
        const seat = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 18)),
          woodMat
        );
        seat.position.y = 0.85;
        const post = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.04, 0.05, 0.84, 12)),
          chromeMat
        );
        post.position.y = 0.42;
        const footRing = new THREE.Mesh(
          track(new THREE.TorusGeometry(0.2, 0.02, 8, 20)),
          chromeMat
        );
        footRing.rotation.x = Math.PI / 2;
        footRing.position.y = 0.24;
        stool.add(seat, post, footRing);
        bg.add(stool);
      }
    }
    return bg;
  }

  if (forInteractiveLab) {
    // Student practical tables safely placed along the right wall & back-left/right perimeter
    // (Never intruding on the central 12m x 9m apparatus & camera zone!)
    const rightBench1 = makeBenchWithStools(1.6, 4.2, 1.45, true);
    rightBench1.position.set(halfW - 1.3, 0, -2.6);
    group.add(rightBench1);

    // Props on rightBench1: Dynamics track + stopwatch box + weight set
    const miniRail = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.35, 0.06, 2.4)),
      chromeMat
    );
    miniRail.position.set(halfW - 1.3, 1.54, -2.6);
    const miniCart = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.26, 0.16, 0.42)),
      cyanMat
    );
    miniCart.position.set(halfW - 1.3, 1.65, -2.9);
    const miniOsc = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.45, 0.36, 0.5)),
      emeraldMat
    );
    miniOsc.position.set(halfW - 1.2, 1.69, -1.1);
    group.add(miniRail, miniCart, miniOsc);

    // Side bench on left wall under windows
    const leftBench1 = makeBenchWithStools(1.5, 4.4, 1.45, true);
    leftBench1.position.set(-halfW + 1.25, 0, -3.5);
    group.add(leftBench1);

    // Beaker & wooden block props on left bench
    const woodProp = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.48, 0.24, 0.72)),
      woodMat
    );
    woodProp.position.set(-halfW + 1.25, 1.63, -4.1);
    const brassProp = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.14, 0.14, 0.32, 16)),
      brassMat
    );
    brassProp.position.set(-halfW + 1.2, 1.67, -2.4);
    group.add(woodProp, brassProp);

    // Back-wall demonstration sideboard counter
    const backCounter = makeBenchWithStools(7.6, 1.25, 1.35, false);
    backCounter.position.set(0, 0, backZ + 0.9);
    group.add(backCounter);

    // Props on back demonstration counter (spring scale stand, tray of weights, textbook stack)
    const demoStand = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 10)),
      chromeMat
    );
    demoStand.position.set(-2.4, 1.88, backZ + 0.9);
    const demoBase = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.36, 0.05, 0.28)),
      darkBenchTopMat
    );
    demoBase.position.set(-2.4, 1.43, backZ + 0.9);
    const book1 = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.55, 0.08, 0.42)),
      cyanMat
    );
    book1.position.set(2.2, 1.45, backZ + 0.9);
    const book2 = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.5, 0.07, 0.38)),
      brassMat
    );
    book2.position.set(2.22, 1.525, backZ + 0.9);
    group.add(demoStand, demoBase, book1, book2);
  }

  function dispose() {
    disposables.forEach((d) => d.dispose());
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
  }

  return { group, dispose };
}
