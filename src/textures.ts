import * as THREE from 'three';
import { ConstraintDimension, ShotInfo } from './timeline';

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options?: { repeatX?: number; repeatY?: number }
): THREE.CanvasTexture {
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (options?.repeatX || options?.repeatY) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);
  }
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

function drawPaperNoise(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  alpha = 0.035
) {
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  ctx.save();
  for (let i = 0; i < 600; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.8 + rand() * 2.2;
    ctx.fillStyle = rand() > 0.5 ? `rgba(120,90,50,${alpha})` : `rgba(255,250,240,${alpha})`;
    ctx.fillRect(x, y, r, r);
  }
  ctx.restore();
}

export function getWoodTexture(): THREE.CanvasTexture {
  return makeTexture(
    'wood-desk',
    1024,
    1024,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#5a3619');
      grad.addColorStop(0.5, '#663e1d');
      grad.addColorStop(1, '#4f2e15');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      let seed = 42;
      const rand = () => {
        seed = (seed * 48271) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      // Horizontal wood grain streaks
      for (let i = 0; i < 240; i++) {
        const y = rand() * h;
        const thickness = 1 + rand() * 4.5;
        ctx.strokeStyle =
          rand() > 0.45
            ? `rgba(38, 20, 8, ${0.08 + rand() * 0.14})`
            : `rgba(130, 82, 40, ${0.06 + rand() * 0.1})`;
        ctx.lineWidth = thickness;
        ctx.beginPath();
        ctx.moveTo(0, y);
        const wave = (rand() - 0.5) * 14;
        ctx.bezierCurveTo(w * 0.33, y + wave, w * 0.66, y - wave, w, y + (rand() - 0.5) * 6);
        ctx.stroke();
      }
      drawPaperNoise(ctx, w, h, 0.03);
    },
    { repeatX: 3, repeatY: 2 }
  );
}

export function getOmniFrontTexture(): THREE.CanvasTexture {
  return makeTexture('omni-front', 768, 540, (ctx, w, h) => {
    ctx.fillStyle = '#c4beaf';
    ctx.fillRect(0, 0, w, h);

    // Subtle vertical brushed paper/metal lines
    ctx.strokeStyle = 'rgba(70, 62, 52, 0.06)';
    for (let x = 0; x < w; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    drawPaperNoise(ctx, w, h, 0.04);

    // Corner rivets
    const rivets = [
      [36, 36],
      [w - 36, 36],
      [36, h - 36],
      [w - 36, h - 36],
    ];
    for (const [rx, ry] of rivets) {
      ctx.fillStyle = '#7b7468';
      ctx.beginPath();
      ctx.arc(rx, ry, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // OMNI title
    ctx.fillStyle = '#24201c';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 138px "Courier New", "Georgia", serif';
    ctx.fillText('OMNI', w / 2, h * 0.41);

    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.fillStyle = '#403a32';
    ctx.fillText('AI VIDEO MODEL', w / 2, h * 0.59);

    // Output slot
    ctx.fillStyle = '#181410';
    ctx.fillRect(w * 0.16, h * 0.76, w * 0.68, h * 0.09);
  });
}

export function getOmniTopTexture(): THREE.CanvasTexture {
  return makeTexture('omni-top', 768, 460, (ctx, w, h) => {
    ctx.fillStyle = '#cdc8ba';
    ctx.fillRect(0, 0, w, h);
    drawPaperNoise(ctx, w, h, 0.035);

    // Input slot
    ctx.fillStyle = '#17130f';
    ctx.fillRect(w * 0.13, h * 0.34, w * 0.74, h * 0.13);

    ctx.fillStyle = '#3c352d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.fillText('PROMPT IN', w / 2, h * 0.64);
  });
}

export function getOmniSideTexture(): THREE.CanvasTexture {
  return makeTexture('omni-side', 460, 540, (ctx, w, h) => {
    ctx.fillStyle = '#b4aea0';
    ctx.fillRect(0, 0, w, h);
    drawPaperNoise(ctx, w, h, 0.04);

    // Round gauge dial
    const cx = w * 0.52;
    const cy = h * 0.3;
    const r = 74;
    ctx.fillStyle = '#efe9dc';
    ctx.strokeStyle = '#4d463c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ticks
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.strokeStyle = '#554e44';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16));
      ctx.lineTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
      ctx.stroke();
    }
    // Red needle
    ctx.strokeStyle = '#c83a28';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 42, cy - 28);
    ctx.stroke();
    ctx.fillStyle = '#2d2822';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function getPromptCardTexture(): THREE.CanvasTexture {
  return makeTexture('prompt-card', 640, 400, (ctx, w, h) => {
    ctx.fillStyle = '#f3e9d6';
    ctx.fillRect(0, 0, w, h);
    drawPaperNoise(ctx, w, h, 0.04);

    ctx.strokeStyle = '#b8ac95';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Header
    ctx.fillStyle = '#7d7262';
    ctx.font = 'bold 28px "Microsoft YaHei", "SimHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('一句话提示词', 44, 68);

    ctx.strokeStyle = '#d3c8b4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(44, 90);
    ctx.lineTo(w - 44, 90);
    ctx.stroke();

    // Handwritten style prompt
    ctx.fillStyle = '#241e18';
    ctx.textAlign = 'center';
    ctx.font = 'italic 58px "KaiTi", "STKaiti", "FangSong", "Noto Serif SC", serif';
    ctx.fillText('海边，女孩，电影感', w / 2, 224);

    // Underline
    ctx.strokeStyle = '#8b7f6e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(64, 275);
    ctx.lineTo(w - 64, 275);
    ctx.stroke();
  });
}

export function getGenericOutputCardTexture(stamped: boolean): THREE.CanvasTexture {
  return makeTexture(`generic-output-${stamped ? 'x' : 'plain'}`, 512, 340, (ctx, w, h) => {
    ctx.fillStyle = '#dedad1';
    ctx.fillRect(0, 0, w, h);
    drawPaperNoise(ctx, w, h, 0.04);

    ctx.strokeStyle = '#b5b0a6';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Dull gray placeholder video thumbnail
    ctx.fillStyle = '#b7b3aa';
    ctx.fillRect(36, 36, w - 72, 165);
    ctx.fillStyle = '#9f9b92';
    ctx.fillRect(36, 138, w - 72, 63);
    // Faint generic silhouette
    ctx.fillStyle = '#8b877f';
    ctx.beginPath();
    ctx.arc(w * 0.56, 118, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(w * 0.535, 133, 26, 46);

    // Generic lines
    ctx.fillStyle = '#a8a49c';
    ctx.fillRect(36, 226, w * 0.65, 14);
    ctx.fillRect(36, 254, w * 0.52, 14);
    ctx.fillRect(36, 282, w * 0.4, 14);

    if (stamped) {
      const cx = w * 0.7;
      const cy = h * 0.62;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.14);
      ctx.strokeStyle = '#c83424';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-28, -28);
      ctx.lineTo(28, 28);
      ctx.moveTo(28, -28);
      ctx.lineTo(-28, 28);
      ctx.stroke();
      ctx.restore();
    }
  });
}

export function getAverageBadgeTexture(): THREE.CanvasTexture {
  return makeTexture('average-badge', 512, 220, (ctx, w, h) => {
    ctx.fillStyle = '#efe6d5';
    ctx.fillRect(0, 0, w, h);
    drawPaperNoise(ctx, w, h, 0.04);

    ctx.strokeStyle = '#c9beaa';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Bullet hole
    ctx.fillStyle = '#473e34';
    ctx.beginPath();
    ctx.arc(54, h / 2, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#26211c';
    ctx.font = 'bold 88px "Noto Serif SC", "STSong", "SimSun", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('平均水平', w * 0.56, h / 2 + 4);
  });
}

export function getRoleCardTexture(role: 'me' | 'gemini'): THREE.CanvasTexture {
  return makeTexture(`role-card-${role}`, 420, 280, (ctx, w, h) => {
    ctx.fillStyle = '#f3ebd8';
    ctx.fillRect(0, 0, w, h);
    drawPaperNoise(ctx, w, h, 0.035);

    // Bottom accent stripe
    ctx.fillStyle = role === 'me' ? '#d99e26' : '#5064b8';
    ctx.fillRect(0, h - 22, w, 22);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (role === 'me') {
      ctx.fillStyle = '#221c16';
      ctx.font = 'italic 124px "KaiTi", "STKaiti", "Noto Serif SC", serif';
      ctx.fillText('我', w / 2, h * 0.46);
    } else {
      // Sparkle star
      ctx.fillStyle = '#4458b0';
      const sx = 82;
      const sy = h * 0.46;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 28);
      ctx.quadraticCurveTo(sx + 4, sy - 4, sx + 26, sy);
      ctx.quadraticCurveTo(sx + 4, sy + 4, sx, sy + 28);
      ctx.quadraticCurveTo(sx - 4, sy + 4, sx - 26, sy);
      ctx.quadraticCurveTo(sx - 4, sy - 4, sx, sy - 28);
      ctx.fill();

      ctx.fillStyle = '#23201c';
      ctx.font = 'bold 64px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('Gemini', 114, h * 0.48);
    }
  });
}

function drawIcon(
  ctx: CanvasRenderingContext2D,
  icon: ConstraintDimension['icon'],
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(3, size * 0.09);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (icon === 'globe') {
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, size * 0.22, size * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.45, cy);
    ctx.lineTo(cx + size * 0.45, cy);
    ctx.moveTo(cx - size * 0.38, cy - size * 0.22);
    ctx.lineTo(cx + size * 0.38, cy - size * 0.22);
    ctx.moveTo(cx - size * 0.38, cy + size * 0.22);
    ctx.lineTo(cx + size * 0.38, cy + size * 0.22);
    ctx.stroke();
  } else if (icon === 'hourglass') {
    const hw = size * 0.32;
    const hh = size * 0.44;
    ctx.beginPath();
    ctx.moveTo(cx - hw, cy - hh);
    ctx.lineTo(cx + hw, cy - hh);
    ctx.lineTo(cx - hw, cy + hh);
    ctx.lineTo(cx + hw, cy + hh);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - hw * 1.15, cy - hh);
    ctx.lineTo(cx + hw * 1.15, cy - hh);
    ctx.moveTo(cx - hw * 1.15, cy + hh);
    ctx.lineTo(cx + hw * 1.15, cy + hh);
    ctx.stroke();
  } else if (icon === 'calendar') {
    const hw = size * 0.42;
    const hh = size * 0.36;
    ctx.strokeRect(cx - hw, cy - hh + 4, hw * 2, hh * 2 - 4);
    ctx.beginPath();
    ctx.moveTo(cx - hw, cy - hh * 0.25);
    ctx.lineTo(cx + hw, cy - hh * 0.25);
    ctx.stroke();
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillRect(
          cx - hw * 0.62 + c * hw * 0.56,
          cy + r * hh * 0.42 - hh * 0.02,
          size * 0.08,
          size * 0.08
        );
      }
    }
  } else if (icon === 'brush') {
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.34, cy - size * 0.34);
    ctx.lineTo(cx + size * 0.22, cy + size * 0.22);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.16, cy + size * 0.16);
    ctx.quadraticCurveTo(cx + size * 0.45, cy + size * 0.22, cx + size * 0.4, cy + size * 0.42);
    ctx.quadraticCurveTo(cx + size * 0.18, cy + size * 0.46, cx + size * 0.12, cy + size * 0.22);
    ctx.fill();
  } else if (icon === 'music') {
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.16, cy + size * 0.28);
    ctx.lineTo(cx - size * 0.16, cy - size * 0.34);
    ctx.lineTo(cx + size * 0.14, cy - size * 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx - size * 0.25, cy + size * 0.3, size * 0.13, size * 0.09, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Mini wave
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.06, cy + size * 0.15);
    ctx.lineTo(cx + size * 0.16, cy + size * 0.0);
    ctx.lineTo(cx + size * 0.26, cy + size * 0.22);
    ctx.lineTo(cx + size * 0.38, cy + size * 0.06);
    ctx.stroke();
  }
  ctx.restore();
}

export function getBubbleTexture(
  dim: ConstraintDimension,
  tailSide: 'left' | 'right'
): THREE.CanvasTexture {
  return makeTexture(`bubble-${dim.id}-${tailSide}`, 384, 300, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    const drawShape = (pad: number) => {
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.44, w * 0.43 + pad, h * 0.36 + pad, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      if (tailSide === 'left') {
        ctx.moveTo(w * 0.28, h * 0.72);
        ctx.lineTo(w * 0.18 - pad * 0.5, h * 0.94 + pad * 0.5);
        ctx.lineTo(w * 0.44, h * 0.77);
      } else {
        ctx.moveTo(w * 0.72, h * 0.72);
        ctx.lineTo(w * 0.82 + pad * 0.5, h * 0.94 + pad * 0.5);
        ctx.lineTo(w * 0.56, h * 0.77);
      }
      ctx.closePath();
      ctx.fill();
    };

    // White die-cut border
    ctx.fillStyle = '#f5efe2';
    drawShape(14);

    // Colored bubble interior
    ctx.fillStyle = dim.color;
    drawShape(0);

    // White icon
    drawIcon(ctx, dim.icon, w / 2, h * 0.44, 128, '#f7f2e8');
  });
}

export function getBookCoverTexture(): THREE.CanvasTexture {
  return makeTexture('book-cover', 1200, 640, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0e354d');
    grad.addColorStop(0.5, '#0b2d42');
    grad.addColorStop(1, '#082233');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    drawPaperNoise(ctx, w, h, 0.03);

    // Gold double border
    ctx.strokeStyle = '#d7b25a';
    ctx.lineWidth = 6;
    ctx.strokeRect(56, 46, w - 112, h - 92);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(72, 62, w - 144, h - 124);

    // Gold serif Chinese title
    ctx.fillStyle = '#e4c167';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 104px "Noto Serif SC", "STSong", "SimSun", serif';
    ctx.fillText('视频生成提示词', w / 2, h * 0.47);

    // Five colored dots underneath
    const colors = ['#1b7a68', '#d89624', '#c8452c', '#1e5b96', '#782d6b'];
    const spacing = 46;
    const startX = w / 2 - ((colors.length - 1) * spacing) / 2;
    colors.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(startX + idx * spacing, h * 0.68, 10, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

export function getDimensionTabTexture(
  dim: ConstraintDimension,
  checked: boolean
): THREE.CanvasTexture {
  return makeTexture(`dim-tab-${dim.id}-${checked ? 'chk' : 'raw'}`, 512, 220, (ctx, w, h) => {
    ctx.fillStyle = '#f2ead9';
    ctx.fillRect(0, 0, w, h);
    drawPaperNoise(ctx, w, h, 0.035);

    // Colored top bar
    ctx.fillStyle = dim.color;
    ctx.fillRect(0, 0, w, 18);

    // Icon on left
    drawIcon(ctx, dim.icon, 74, h * 0.56, 78, dim.color);

    // Label text
    ctx.fillStyle = dim.color;
    ctx.font = 'bold 58px "Noto Serif SC", "STSong", "SimSun", "Microsoft YaHei", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(dim.label, 128, h * 0.57);

    if (checked) {
      // Bold red checkmark on top-right
      ctx.save();
      ctx.strokeStyle = '#c83424';
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(w - 92, 54);
      ctx.lineTo(w - 64, 84);
      ctx.lineTo(w - 18, 22);
      ctx.stroke();
      ctx.restore();
    }
  });
}

export function getBackdropTexture(): THREE.CanvasTexture {
  return makeTexture('world-backdrop', 1600, 900, (ctx, w, h) => {
    // Deep teal night sky to warm sunset horizon
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, '#0c373c');
    sky.addColorStop(0.55, '#195457');
    sky.addColorStop(0.84, '#5a7868');
    sky.addColorStop(1, '#d99a54');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.65);

    // Stars
    let seed = 99;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 80; i++) {
      const sx = rand() * w;
      const sy = rand() * h * 0.42;
      const sr = 1.2 + rand() * 2.5;
      ctx.fillStyle = `rgba(255, 248, 225, ${0.35 + rand() * 0.6})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant layered mountains
    ctx.fillStyle = '#36585c';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.62);
    ctx.lineTo(w * 0.14, h * 0.47);
    ctx.lineTo(w * 0.28, h * 0.56);
    ctx.lineTo(w * 0.45, h * 0.46);
    ctx.lineTo(w * 0.62, h * 0.55);
    ctx.lineTo(w * 0.78, h * 0.48);
    ctx.lineTo(w, h * 0.58);
    ctx.lineTo(w, h * 0.66);
    ctx.lineTo(0, h * 0.66);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#254249';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.64);
    ctx.lineTo(w * 0.22, h * 0.54);
    ctx.lineTo(w * 0.42, h * 0.6);
    ctx.lineTo(w * 0.68, h * 0.52);
    ctx.lineTo(w, h * 0.62);
    ctx.lineTo(w, h * 0.68);
    ctx.lineTo(0, h * 0.68);
    ctx.closePath();
    ctx.fill();

    // Deep blue sea
    const sea = ctx.createLinearGradient(0, h * 0.62, 0, h);
    sea.addColorStop(0, '#103747');
    sea.addColorStop(1, '#0b2a38');
    ctx.fillStyle = sea;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);

    // Subtle sea shimmer lines
    ctx.strokeStyle = 'rgba(180, 215, 220, 0.22)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      const lx = 120 + rand() * (w - 400);
      const ly = h * 0.66 + rand() * h * 0.22;
      const lw = 35 + rand() * 85;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + lw, ly);
      ctx.stroke();
    }

    // Moon reflection ladder on water
    ctx.fillStyle = 'rgba(245, 232, 198, 0.42)';
    for (let i = 0; i < 9; i++) {
      const rw = 95 - i * 4;
      ctx.fillRect(w * 0.29 - rw / 2, h * 0.65 + i * 24, rw, 7);
    }

    // Left seaside village (6 colorful roof houses)
    const houses = [
      { x: 52, w: 68, h: 112, roof: '#c8422d' },
      { x: 124, w: 58, h: 92, roof: '#d89b28' },
      { x: 186, w: 72, h: 124, roof: '#1d7a64' },
      { x: 262, w: 64, h: 102, roof: '#c8422d' },
      { x: 330, w: 74, h: 90, roof: '#7c3370' },
      { x: 408, w: 60, h: 108, roof: '#d89b28' },
    ];
    const baseY = h * 0.64;
    for (const hs of houses) {
      ctx.fillStyle = '#efe5cf';
      ctx.fillRect(hs.x, baseY - hs.h, hs.w, hs.h);

      // Roof
      ctx.fillStyle = hs.roof;
      ctx.beginPath();
      ctx.moveTo(hs.x - 6, baseY - hs.h);
      ctx.lineTo(hs.x + hs.w / 2, baseY - hs.h - 36);
      ctx.lineTo(hs.x + hs.w + 6, baseY - hs.h);
      ctx.closePath();
      ctx.fill();

      // Warm glowing windows
      ctx.fillStyle = '#f2c14e';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 2; c++) {
          ctx.fillRect(hs.x + 13 + c * 24, baseY - hs.h + 18 + r * 26, 13, 16);
        }
      }
    }

    // Right dark cliff + green grass top
    ctx.fillStyle = '#291a10';
    ctx.beginPath();
    ctx.moveTo(w * 0.72, h);
    ctx.lineTo(w * 0.74, h * 0.62);
    ctx.lineTo(w * 0.81, h * 0.52);
    ctx.lineTo(w, h * 0.51);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4f6d2e';
    ctx.beginPath();
    ctx.moveTo(w * 0.74, h * 0.62);
    ctx.lineTo(w * 0.81, h * 0.51);
    ctx.lineTo(w, h * 0.5);
    ctx.lineTo(w, h * 0.54);
    ctx.lineTo(w * 0.82, h * 0.55);
    ctx.lineTo(w * 0.75, h * 0.64);
    ctx.closePath();
    ctx.fill();

    // Red & white striped lighthouse
    const lhX = w * 0.865;
    const lhBaseY = h * 0.52;
    const stripes = 6;
    const lhH = 265;
    for (let i = 0; i < stripes; i++) {
      const y0 = lhBaseY - (i / stripes) * lhH;
      const y1 = lhBaseY - ((i + 1) / stripes) * lhH;
      const w0 = 86 - (i / stripes) * 28;
      const w1 = 86 - ((i + 1) / stripes) * 28;
      ctx.fillStyle = i % 2 === 0 ? '#eee6d6' : '#c63b28';
      ctx.beginPath();
      ctx.moveTo(lhX - w0 / 2, y0);
      ctx.lineTo(lhX + w0 / 2, y0);
      ctx.lineTo(lhX + w1 / 2, y1);
      ctx.lineTo(lhX - w1 / 2, y1);
      ctx.closePath();
      ctx.fill();
    }
    // Lantern room
    const topY = lhBaseY - lhH;
    ctx.fillStyle = '#f8df72';
    ctx.fillRect(lhX - 24, topY - 38, 48, 38);
    ctx.fillStyle = '#2d241d';
    ctx.fillRect(lhX - 34, topY - 4, 68, 8);
    ctx.fillRect(lhX - 30, topY - 42, 60, 8);
    // Red cap
    ctx.fillStyle = '#b93424';
    ctx.beginPath();
    ctx.moveTo(lhX - 30, topY - 42);
    ctx.lineTo(lhX, topY - 76);
    ctx.lineTo(lhX + 30, topY - 42);
    ctx.closePath();
    ctx.fill();

    // Scalloped teal waves at bottom
    ctx.fillStyle = '#1b6d6c';
    ctx.fillRect(0, h * 0.87, w, h * 0.13);
    ctx.fillStyle = '#74b5aa';
    for (let x = -20; x < w + 60; x += 140) {
      ctx.beginPath();
      ctx.arc(x + 70, h * 0.89, 58, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#1b6d6c';
      ctx.beginPath();
      ctx.arc(x + 70, h * 0.905, 50, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#74b5aa';
    }

    drawPaperNoise(ctx, w, h, 0.03);
  });
}

export function getMoonTexture(): THREE.CanvasTexture {
  return makeTexture('moon-disc', 512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#efe2c2';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2);
    ctx.fill();

    // Subtle craters
    const craters = [
      [0.38, 0.42, 0.08],
      [0.62, 0.34, 0.055],
      [0.56, 0.64, 0.095],
      [0.34, 0.66, 0.045],
      [0.69, 0.53, 0.04],
    ];
    ctx.fillStyle = 'rgba(182, 162, 126, 0.28)';
    for (const [cx, cy, cr] of craters) {
      ctx.beginPath();
      ctx.arc(w * cx, h * cy, w * cr, 0, Math.PI * 2);
      ctx.fill();
    }
    drawPaperNoise(ctx, w, h, 0.03);
  });
}

export function getGrassStripTexture(): THREE.CanvasTexture {
  return makeTexture('grass-strip', 1400, 180, (ctx, w, h) => {
    ctx.fillStyle = '#b98f51';
    ctx.fillRect(0, 0, w, h);
    drawPaperNoise(ctx, w, h, 0.04);

    // Tufts of green grass
    const tufts = [80, 175, 360, 440, 565, 650, 740, 860, 1020, 1110, 1210, 1300];
    ctx.strokeStyle = '#47762a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    for (const tx of tufts) {
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(tx, h * 0.52);
        ctx.lineTo(tx + b * 12, h * 0.14 + Math.abs(b) * 8);
        ctx.stroke();
      }
    }
  });
}

export function getFilmPanelTexture(
  shot: ShotInfo,
  stage: 'blank' | 'sketch' | 'styled'
): THREE.CanvasTexture {
  return makeTexture(`film-${shot.key}-${stage}`, 512, 540, (ctx, w, h) => {
    // Cream paper film card
    ctx.fillStyle = '#efe6d4';
    ctx.fillRect(0, 0, w, h);
    drawPaperNoise(ctx, w, h, 0.035);

    // Subtle border
    ctx.strokeStyle = '#cdc3ae';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    // Top & bottom sprocket holes
    ctx.fillStyle = '#b7ae9c';
    for (let x = 22; x < w - 20; x += 48) {
      ctx.fillRect(x, 14, 24, 14);
      ctx.fillRect(x, h - 28, 24, 14);
    }

    // Header: shotLabel & year
    ctx.fillStyle = '#2b251f';
    ctx.font = 'bold 34px "Noto Serif SC", "STSong", "Microsoft YaHei", serif';
    ctx.textAlign = 'left';
    ctx.fillText(shot.shotLabel, 24, 78);

    ctx.fillStyle = '#c8452c';
    ctx.font = 'bold 54px "Courier New", Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(shot.year, w - 24, 84);

    // Frame viewport
    const fx = 24;
    const fy = 104;
    const fw = w - 48;
    const fh = h - 154;

    ctx.save();
    ctx.beginPath();
    ctx.rect(fx, fy, fw, fh);
    ctx.clip();

    if (stage === 'blank') {
      ctx.fillStyle = '#e7dec9';
      ctx.fillRect(fx, fy, fw, fh);
      ctx.strokeStyle = '#c7bda8';
      ctx.lineWidth = 3;
      ctx.strokeRect(fx, fy, fw, fh);
    } else if (stage === 'sketch') {
      ctx.fillStyle = '#ebe2cf';
      ctx.fillRect(fx, fy, fw, fh);
      ctx.strokeStyle = '#6c6254';
      ctx.lineWidth = 3;
      ctx.strokeRect(fx, fy, fw, fh);

      // Era sketch line art
      ctx.strokeStyle = '#5c5245';
      ctx.lineWidth = 4;
      // Horizon
      ctx.beginPath();
      ctx.moveTo(fx, fy + fh * 0.7);
      ctx.lineTo(fx + fw, fy + fh * 0.7);
      ctx.stroke();

      if (shot.key === 'silhouette') {
        // 1925 steamship & sun sketch
        ctx.beginPath();
        ctx.arc(fx + fw * 0.78, fy + fh * 0.34, 28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeRect(fx + fw * 0.56, fy + fh * 0.56, 86, 36);
        ctx.strokeRect(fx + fw * 0.62, fy + fh * 0.44, 18, 22);
        ctx.beginPath();
        ctx.moveTo(fx + fw * 0.62, fy + fh * 0.42);
        ctx.quadraticCurveTo(fx + fw * 0.48, fy + fh * 0.25, fx + fw * 0.32, fy + fh * 0.22);
        ctx.stroke();
      } else if (shot.key === 'halftone') {
        // 1965 rocket launch arc sketch
        ctx.beginPath();
        ctx.moveTo(fx + fw * 0.52, fy + fh * 0.7);
        ctx.quadraticCurveTo(fx + fw * 0.56, fy + fh * 0.35, fx + fw * 0.78, fy + fh * 0.26);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(fx + fw * 0.8, fy + fh * 0.26, 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeRect(fx + fw * 0.1, fy + fh * 0.56, 70, 50);
      } else if (shot.key === 'pixel') {
        // 1995 skyline sketch
        const bars = [0.45, 0.62, 0.38, 0.72, 0.55, 0.48];
        bars.forEach((bh, idx) => {
          ctx.strokeRect(
            fx + fw * 0.48 + idx * 34,
            fy + fh * (0.7 - bh * 0.45),
            26,
            fh * bh * 0.45
          );
        });
      } else {
        // 2035 wind turbines sketch
        for (let i = 0; i < 3; i++) {
          const tx = fx + fw * (0.48 + i * 0.18);
          const ty = fy + fh * 0.36;
          ctx.beginPath();
          ctx.moveTo(tx, fy + fh * 0.72);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          for (let b = 0; b < 3; b++) {
            const a = (b * Math.PI * 2) / 3 - 0.3;
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(tx + Math.cos(a) * 34, ty + Math.sin(a) * 34);
            ctx.stroke();
          }
        }
      }
    } else {
      // STYLED ARTWORK for each shot
      if (shot.key === 'silhouette') {
        // Warm orange sunset silhouette
        const g = ctx.createLinearGradient(fx, fy, fx, fy + fh);
        g.addColorStop(0, '#c8641e');
        g.addColorStop(0.55, '#e89535');
        g.addColorStop(1, '#261408');
        ctx.fillStyle = g;
        ctx.fillRect(fx, fy, fw, fh);

        // Bright sun
        ctx.fillStyle = '#f8e6bd';
        ctx.beginPath();
        ctx.arc(fx + fw * 0.8, fy + fh * 0.38, 32, 0, Math.PI * 2);
        ctx.fill();

        // Dark silhouette ground & sea
        ctx.fillStyle = '#180d06';
        ctx.fillRect(fx, fy + fh * 0.66, fw, fh * 0.34);

        // Silhouette steamship & smoke
        ctx.fillRect(fx + fw * 0.54, fy + fh * 0.55, 110, 38);
        ctx.fillRect(fx + fw * 0.64, fy + fh * 0.45, 20, 26);
        // Smoke puffs
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.arc(fx + fw * 0.62 - i * 24, fy + fh * 0.42 - i * 12, 12 + i * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        // Left telegraph pole
        ctx.fillRect(fx + fw * 0.14, fy + fh * 0.36, 8, fh * 0.34);
        ctx.fillRect(fx + fw * 0.11, fy + fh * 0.4, 34, 6);
      } else if (shot.key === 'halftone') {
        // Retro comic cyan/blue halftone
        ctx.fillStyle = '#389eb8';
        ctx.fillRect(fx, fy, fw, fh * 0.62);
        ctx.fillStyle = '#1a5c8a';
        ctx.fillRect(fx, fy + fh * 0.62, fw, fh * 0.22);
        ctx.fillStyle = '#e5be45';
        ctx.fillRect(fx, fy + fh * 0.84, fw, fh * 0.16);

        // Halftone dot grid
        ctx.fillStyle = 'rgba(20, 45, 65, 0.22)';
        for (let y = fy + 6; y < fy + fh * 0.62; y += 12) {
          for (let x = fx + 6; x < fx + fw; x += 12) {
            ctx.beginPath();
            ctx.arc(x, y, 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Rocket trail & red nose
        ctx.strokeStyle = '#f5f1e4';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(fx + fw * 0.54, fy + fh * 0.72);
        ctx.quadraticCurveTo(fx + fw * 0.58, fy + fh * 0.34, fx + fw * 0.8, fy + fh * 0.28);
        ctx.stroke();

        ctx.fillStyle = '#d43a24';
        ctx.beginPath();
        ctx.arc(fx + fw * 0.8, fy + fh * 0.28, 24, 0, Math.PI * 2);
        ctx.fill();

        // Seaside shack & tiny girl
        ctx.fillStyle = '#f4eedc';
        ctx.fillRect(fx + 22, fy + fh * 0.58, 76, 54);
        ctx.strokeStyle = '#1f2326';
        ctx.lineWidth = 4;
        ctx.strokeRect(fx + 22, fy + fh * 0.58, 76, 54);
      } else if (shot.key === 'pixel') {
        // 8-bit pixel art
        const px = 14;
        for (let y = 0; y < fh; y += px) {
          for (let x = 0; x < fw; x += px) {
            const ny = y / fh;
            let col = '#4a85c5';
            if (ny > 0.66 && ny <= 0.84) col = '#1d5da8';
            else if (ny > 0.84) col = '#e6b83e';
            ctx.fillStyle = col;
            ctx.fillRect(fx + x, fy + y, px - 1, px - 1);
          }
        }
        // Pixel sun
        ctx.fillStyle = '#f9e9b8';
        ctx.fillRect(fx + fw * 0.74, fy + fh * 0.24, px * 3, px * 3);
        // Pixel city skyline
        const heights = [4, 7, 5, 8, 6, 9, 5, 7];
        heights.forEach((hBlocks, i) => {
          const bx = fx + fw * 0.44 + i * (px * 2);
          for (let b = 0; b < hBlocks; b++) {
            const by = fy + fh * 0.66 - (b + 1) * px;
            ctx.fillStyle = b % 2 === 0 ? '#e3b06b' : '#c98842';
            ctx.fillRect(bx, by, px * 1.8, px - 1);
          }
        });
      } else {
        // 2035 Cyberpunk Neon
        ctx.fillStyle = '#140826';
        ctx.fillRect(fx, fy, fw, fh);

        // Neon magenta moon
        ctx.fillStyle = '#ff2a85';
        ctx.beginPath();
        ctx.arc(fx + fw * 0.8, fy + fh * 0.24, 30, 0, Math.PI * 2);
        ctx.fill();

        // Neon cyan wind turbines
        for (let i = 0; i < 3; i++) {
          const tx = fx + fw * (0.48 + i * 0.18);
          const ty = fy + fh * 0.38;
          ctx.strokeStyle = '#2af2e8';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(tx, fy + fh * 0.76);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          ctx.strokeStyle = i === 1 ? '#ff3ca6' : '#35f5d8';
          ctx.lineWidth = 5;
          for (let b = 0; b < 3; b++) {
            const a = (b * Math.PI * 2) / 3 - 0.4 + i * 0.5;
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(tx + Math.cos(a) * 38, ty + Math.sin(a) * 38);
            ctx.stroke();
          }
        }

        // Neon grid waves
        for (let r = 0; r < 4; r++) {
          ctx.strokeStyle = r % 2 === 0 ? '#2af2e8' : '#ff3ca6';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(fx, fy + fh * (0.76 + r * 0.06));
          ctx.lineTo(fx + fw, fy + fh * (0.76 + r * 0.06));
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  });
}

export function getStyleTagTexture(label: string): THREE.CanvasTexture {
  return makeTexture(`style-tag-${label}`, 260, 96, (ctx, w, h) => {
    ctx.fillStyle = '#164d88';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#7bb2e8';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = '#f2ede0';
    ctx.font = 'bold 48px "Noto Serif SC", "Microsoft YaHei", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2 + 2);
  });
}

export function getGirlCutoutTexture(): THREE.CanvasTexture {
  return makeTexture('cutout-girl', 320, 440, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;

    // White die-cut backing
    ctx.fillStyle = '#f4efe3';
    ctx.beginPath();
    ctx.arc(cx, 118, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cx - 80, 152, 160, 178, 22);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cx - 56, 310, 112, 108, 16);
    ctx.fill();

    // Black bob hair
    ctx.fillStyle = '#1f1b18';
    ctx.beginPath();
    ctx.arc(cx, 116, 48, Math.PI, 0);
    ctx.lineTo(cx + 48, 152);
    ctx.lineTo(cx - 48, 152);
    ctx.closePath();
    ctx.fill();

    // Face
    ctx.fillStyle = '#f2cfb5';
    ctx.beginPath();
    ctx.arc(cx, 124, 34, 0, Math.PI * 2);
    ctx.fill();
    // Hair bangs
    ctx.fillStyle = '#1f1b18';
    ctx.fillRect(cx - 34, 88, 68, 22);
    // Eyes
    ctx.fillStyle = '#221c18';
    ctx.beginPath();
    ctx.arc(cx - 12, 125, 3.8, 0, Math.PI * 2);
    ctx.arc(cx + 12, 125, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Red scarf
    ctx.fillStyle = '#c83e2b';
    ctx.beginPath();
    ctx.roundRect(cx - 38, 154, 76, 22, 10);
    ctx.fill();

    // Yellow raincoat
    ctx.fillStyle = '#dfae26';
    ctx.beginPath();
    ctx.roundRect(cx - 64, 172, 128, 146, 12);
    ctx.fill();
    // Coat buttons
    ctx.fillStyle = '#9c7315';
    ctx.beginPath();
    ctx.arc(cx, 206, 4.5, 0, Math.PI * 2);
    ctx.arc(cx, 238, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = '#1e354d';
    ctx.fillRect(cx - 32, 318, 22, 54);
    ctx.fillRect(cx + 10, 318, 22, 54);

    // Red boots
    ctx.fillStyle = '#c83e2b';
    ctx.beginPath();
    ctx.roundRect(cx - 38, 368, 32, 28, 8);
    ctx.roundRect(cx + 6, 368, 32, 28, 8);
    ctx.fill();
  });
}

export function getPropCutoutTexture(
  prop: 'train' | 'rocket' | 'computer' | 'drone'
): THREE.CanvasTexture {
  return makeTexture(`cutout-${prop}`, 384, 340, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;

    if (prop === 'train') {
      // White backing
      ctx.fillStyle = '#f4efe3';
      ctx.beginPath();
      ctx.roundRect(42, 106, 298, 198, 28);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(100, 82, 38, 0, Math.PI * 2);
      ctx.arc(146, 70, 44, 0, Math.PI * 2);
      ctx.fill();

      // Smoke
      ctx.fillStyle = '#e7dfd0';
      ctx.beginPath();
      ctx.arc(100, 84, 24, 0, Math.PI * 2);
      ctx.arc(142, 72, 30, 0, Math.PI * 2);
      ctx.fill();

      // Chimney
      ctx.fillStyle = '#211c18';
      ctx.fillRect(80, 118, 34, 62);
      // Boiler
      ctx.fillRect(72, 168, 148, 80);
      // Cabin
      ctx.fillRect(216, 126, 96, 122);
      // Yellow trim & window
      ctx.fillStyle = '#e2b53c';
      ctx.fillRect(72, 196, 148, 12);
      ctx.fillRect(236, 144, 54, 44);
      // Red chassis
      ctx.fillStyle = '#c23a27';
      ctx.fillRect(60, 244, 264, 22);
      // Wheels
      for (const wx of [104, 162, 224, 282]) {
        ctx.fillStyle = '#241e1a';
        ctx.beginPath();
        ctx.arc(wx, 272, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d9cfb8';
        ctx.beginPath();
        ctx.arc(wx, 272, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (prop === 'rocket') {
      // White backing
      ctx.fillStyle = '#f4efe3';
      ctx.beginPath();
      ctx.moveTo(cx, 16);
      ctx.lineTo(cx + 96, 286);
      ctx.lineTo(cx - 96, 286);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, 280, 56, 0, Math.PI * 2);
      ctx.fill();

      // Fins
      ctx.fillStyle = '#c83f28';
      ctx.beginPath();
      ctx.moveTo(cx - 42, 190);
      ctx.lineTo(cx - 82, 270);
      ctx.lineTo(cx - 28, 250);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 42, 190);
      ctx.lineTo(cx + 82, 270);
      ctx.lineTo(cx + 28, 250);
      ctx.closePath();
      ctx.fill();

      // Body
      ctx.fillStyle = '#ece6d8';
      ctx.beginPath();
      ctx.moveTo(cx, 40);
      ctx.quadraticCurveTo(cx + 56, 128, cx + 44, 254);
      ctx.lineTo(cx - 44, 254);
      ctx.quadraticCurveTo(cx - 56, 128, cx, 40);
      ctx.fill();

      // Red nose cone
      ctx.fillStyle = '#c83f28';
      ctx.beginPath();
      ctx.moveTo(cx, 40);
      ctx.quadraticCurveTo(cx + 32, 82, cx + 36, 108);
      ctx.lineTo(cx - 36, 108);
      ctx.quadraticCurveTo(cx - 32, 82, cx, 40);
      ctx.fill();

      // Blue porthole
      ctx.fillStyle = '#1f5a96';
      ctx.beginPath();
      ctx.arc(cx, 162, 22, 0, Math.PI * 2);
      ctx.fill();

      // Flame
      ctx.fillStyle = '#e59a28';
      ctx.beginPath();
      ctx.moveTo(cx - 24, 256);
      ctx.lineTo(cx, 316);
      ctx.lineTo(cx + 24, 256);
      ctx.closePath();
      ctx.fill();
    } else if (prop === 'computer') {
      // White backing
      ctx.fillStyle = '#f4efe3';
      ctx.beginPath();
      ctx.roundRect(46, 50, 292, 260, 24);
      ctx.fill();

      // Monitor casing
      ctx.fillStyle = '#dcd4c0';
      ctx.beginPath();
      ctx.roundRect(72, 72, 240, 174, 16);
      ctx.fill();

      // Dark green CRT screen
      ctx.fillStyle = '#142a1b';
      ctx.beginPath();
      ctx.roundRect(96, 94, 192, 126, 10);
      ctx.fill();

      // Green terminal code lines
      ctx.fillStyle = '#5be07c';
      ctx.fillRect(114, 118, 92, 12);
      ctx.fillRect(114, 142, 134, 12);
      ctx.fillRect(114, 166, 68, 12);

      // Stand & keyboard base
      ctx.fillStyle = '#c9c0ac';
      ctx.fillRect(156, 246, 72, 18);
      ctx.beginPath();
      ctx.roundRect(62, 262, 260, 32, 8);
      ctx.fill();
      ctx.fillStyle = '#8b8374';
      ctx.fillRect(86, 272, 212, 10);
    } else {
      // Futuristic white/cyan drone
      ctx.fillStyle = '#f4efe3';
      ctx.beginPath();
      ctx.roundRect(30, 86, 324, 88, 36);
      ctx.fill();
      ctx.fillRect(cx - 18, 150, 36, 168);

      // Support post
      ctx.fillStyle = '#4a453f';
      ctx.fillRect(cx - 6, 154, 12, 154);

      // Drone arms
      ctx.fillStyle = '#e4dfd2';
      ctx.beginPath();
      ctx.roundRect(54, 112, 276, 34, 16);
      ctx.fill();

      // Cyan glowing rotors
      ctx.fillStyle = '#48e6da';
      ctx.beginPath();
      ctx.ellipse(94, 112, 52, 12, 0, 0, Math.PI * 2);
      ctx.ellipse(290, 112, 52, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Red camera sensor dot
      ctx.fillStyle = '#d93d2b';
      ctx.beginPath();
      ctx.arc(cx, 136, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getLighthouseBeamTexture(): THREE.CanvasTexture {
  return makeTexture('lighthouse-beam', 512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, h / 2, w, h / 2);
    grad.addColorStop(0, 'rgba(255, 244, 175, 0.82)');
    grad.addColorStop(0.45, 'rgba(255, 238, 160, 0.36)');
    grad.addColorStop(1, 'rgba(255, 235, 150, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.42);
    ctx.lineTo(w, h * 0.04);
    ctx.lineTo(w, h * 0.96);
    ctx.lineTo(0, h * 0.58);
    ctx.closePath();
    ctx.fill();
  });
}

export function getNotEqualTexture(): THREE.CanvasTexture {
  return makeTexture('not-equal-sign', 384, 384, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 320px "Arial Black", "Microsoft YaHei", sans-serif';

    // Thick white die-cut outline
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#f5efe2';
    ctx.lineWidth = 42;
    ctx.strokeText('≠', w / 2, h / 2 + 16);

    // Vermilion red fill
    ctx.fillStyle = '#ce3e26';
    ctx.fillText('≠', w / 2, h / 2 + 16);
  });
}
