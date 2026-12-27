// SVG Renderer for Catan 6th-Edition Board, Sea Frame, Lakes, Harbors, Number Discs, and Pieces

import { HEX_R, PIPS } from './generator.js';

const SIDE_NORMALS = [
  { x: 0, y: -1 },                         // 0: Top
  { x: Math.sqrt(3) / 2, y: -0.5 },        // 1: Upper-Right
  { x: Math.sqrt(3) / 2, y: 0.5 },         // 2: Lower-Right
  { x: 0, y: 1 },                          // 3: Bottom
  { x: -Math.sqrt(3) / 2, y: 0.5 },        // 4: Lower-Left
  { x: -Math.sqrt(3) / 2, y: -0.5 },       // 5: Upper-Left
];

const SEA_MARGIN = 112;

function fmt(n) {
  return Number(n).toFixed(2);
}

function computeOuterFramePolygon(vertices) {
  const c = SIDE_NORMALS.map((n) => {
    let maxProj = -Infinity;
    for (const v of vertices) {
      const p = v.x * n.x + v.y * n.y;
      if (p > maxProj) maxProj = p;
    }
    return maxProj + SEA_MARGIN;
  });

  const corners = [];
  for (let m = 0; m < 6; m++) {
    const prev = (m + 5) % 6;
    const n1 = SIDE_NORMALS[prev];
    const n2 = SIDE_NORMALS[m];
    const c1 = c[prev];
    const c2 = c[m];
    const det = n1.x * n2.y - n1.y * n2.x;
    const x = (c1 * n2.y - n1.y * c2) / det;
    const y = (n1.x * c2 - c1 * n2.x) / det;
    corners.push({ x, y });
  }
  return { corners, lineOffsets: c };
}

function buildPuzzleSeamPath(vStart, sideIdx, lineOffsets) {
  const prevSide = (sideIdx + 5) % 6;
  let bestSide = sideIdx;
  let minDist = Infinity;
  for (const cand of [prevSide, sideIdx]) {
    const n = SIDE_NORMALS[cand];
    const d = lineOffsets[cand] - (vStart.x * n.x + vStart.y * n.y);
    if (d > 20 && d < minDist) {
      minDist = d;
      bestSide = cand;
    }
  }

  const n = SIDE_NORMALS[bestSide];
  const dist = lineOffsets[bestSide] - (vStart.x * n.x + vStart.y * n.y);
  const endX = vStart.x + n.x * dist;
  const endY = vStart.y + n.y * dist;

  const tx = -n.y;
  const ty = n.x;

  const p1x = vStart.x + n.x * (dist * 0.36);
  const p1y = vStart.y + n.y * (dist * 0.36);
  const p2x = vStart.x + n.x * (dist * 0.64);
  const p2y = vStart.y + n.y * (dist * 0.64);
  const tabDepth = 15;

  const c1x = p1x + tx * tabDepth - n.x * 4;
  const c1y = p1y + ty * tabDepth - n.y * 4;
  const midX = (p1x + p2x) * 0.5 + tx * tabDepth;
  const midY = (p1y + p2y) * 0.5 + ty * tabDepth;
  const c2x = p2x + tx * tabDepth + n.x * 4;
  const c2y = p2y + ty * tabDepth + n.y * 4;

  return `M ${fmt(vStart.x)} ${fmt(vStart.y)} L ${fmt(p1x)} ${fmt(p1y)} Q ${fmt(c1x)} ${fmt(c1y)} ${fmt(midX)} ${fmt(midY)} Q ${fmt(c2x)} ${fmt(c2y)} ${fmt(p2x)} ${fmt(p2y)} L ${fmt(endX)} ${fmt(endY)}`;
}

function renderLakeHex(h, pts, clipId) {
  // Flipped-over Catan tile rendered as a painterly inland lake matching the 6th-Edition sea frame
  const innerPts = (scale) =>
    h.corners
      .map((p) => `${fmt(h.x + (p.x - h.x) * scale)},${fmt(h.y + (p.y - h.y) * scale)}`)
      .join(' ');

  return `
    <g class="hex-tile hex-lake">
      <g clip-path="url(#${clipId})">
        <!-- Deep ocean water backing (like the back of a flipped Catan hex tile) -->
        <rect x="${fmt(h.x - HEX_R)}" y="${fmt(h.y - HEX_R)}" width="${fmt(HEX_R * 2)}" height="${fmt(HEX_R * 2)}" fill="url(#oceanPattern)"/>
        <!-- Organic shallow-water inner ring & soft foam ripples -->
        <g filter="url(#lakeWave)">
          <polygon points="${innerPts(0.95)}" fill="none" stroke="#e0b77f" stroke-width="18" stroke-linejoin="round"/>
          <polygon points="${innerPts(0.89)}" fill="none" stroke="#eef9fc" stroke-width="10" stroke-linejoin="round" opacity="0.72"/>
          <polygon points="${innerPts(0.82)}" fill="none" stroke="#5cc2d6" stroke-width="12" stroke-linejoin="round" opacity="0.45"/>
        </g>
        <!-- Crisp sandy tile rim matching neighboring land tiles -->
        <polygon points="${pts}" fill="none" stroke="#e0b77f" stroke-width="12" stroke-linejoin="round"/>
      </g>
      <polygon points="${pts}" fill="none" stroke="#8d6b42" stroke-opacity="0.72" stroke-width="1.8" stroke-linejoin="round"/>
    </g>`;
}

function renderPortResourceIcon(type) {
  switch (type) {
    case 'forest':
      return `
        <g transform="translate(0,-6)">
          <rect x="-11" y="1" width="17" height="5.5" rx="2.5" fill="#6b3e1e" stroke="#3b200d" stroke-width="0.9"/>
          <circle cx="6" cy="3.75" r="2.7" fill="#deb682" stroke="#3b200d" stroke-width="0.9"/>
          <rect x="-7" y="2" width="17" height="5.5" rx="2.5" fill="#7c4924" stroke="#3b200d" stroke-width="0.9"/>
          <circle cx="10" cy="4.75" r="2.7" fill="#e7c391" stroke="#3b200d" stroke-width="0.9"/>
          <rect x="-9" y="-3.5" width="17" height="5.5" rx="2.5" fill="#8b5329" stroke="#3b200d" stroke-width="0.9"/>
          <circle cx="8" cy="-0.75" r="2.7" fill="#efd0a3" stroke="#3b200d" stroke-width="0.9"/>
        </g>`;
    case 'hills':
      return `
        <g transform="translate(0,-5)">
          <polygon points="-11,2 -1,-2 6,2 -4,6" fill="#b93c22" stroke="#53180b" stroke-width="0.9"/>
          <polygon points="-11,2 -4,6 -4,10 -11,6" fill="#8c2914" stroke="#53180b" stroke-width="0.9"/>
          <polygon points="-4,6 6,2 6,6 -4,10" fill="#a5331b" stroke="#53180b" stroke-width="0.9"/>
          <polygon points="-3,-4 7,-8 13,-4 3,0" fill="#d44d30" stroke="#53180b" stroke-width="0.9"/>
          <polygon points="3,0 13,-4 13,0 3,4" fill="#b0391f" stroke="#53180b" stroke-width="0.9"/>
        </g>`;
    case 'pasture':
      return `
        <g transform="translate(0,-5)">
          <line x1="-6" y1="5" x2="-6" y2="9.5" stroke="#2d241e" stroke-width="1.6" stroke-linecap="round"/>
          <line x1="-2" y1="5" x2="-2" y2="9.5" stroke="#2d241e" stroke-width="1.6" stroke-linecap="round"/>
          <line x1="3" y1="5" x2="3" y2="9.5" stroke="#2d241e" stroke-width="1.6" stroke-linecap="round"/>
          <line x1="6.5" y1="5" x2="6.5" y2="9.5" stroke="#2d241e" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="-6" cy="1" r="4.5" fill="#f7f3e8" stroke="#7a6f5d" stroke-width="0.9"/>
          <circle cx="0" cy="-1" r="5.2" fill="#fffdf7" stroke="#7a6f5d" stroke-width="0.9"/>
          <circle cx="5" cy="1" r="4.4" fill="#f7f3e8" stroke="#7a6f5d" stroke-width="0.9"/>
          <circle cx="-1" cy="2.5" r="4.5" fill="#ffffff"/>
          <ellipse cx="8.8" cy="0.5" rx="3.2" ry="2.5" fill="#2f2620"/>
        </g>`;
    case 'fields':
      return `
        <g transform="translate(0,-5)">
          <path d="M -6,8 Q -4,0 -8,-7 M -2,8 Q -1,-1 -3,-8 M 2,8 Q 1,-1 3,-8 M 6,8 Q 4,0 8,-7" stroke="#c58a18" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          <ellipse cx="-7" cy="-5" rx="2.1" ry="3.6" transform="rotate(-22 -7 -5)" fill="#eab538" stroke="#8c5e08" stroke-width="0.7"/>
          <ellipse cx="-2.5" cy="-6.5" rx="2.1" ry="3.8" transform="rotate(-8 -2.5 -6.5)" fill="#f3c54e" stroke="#8c5e08" stroke-width="0.7"/>
          <ellipse cx="2.5" cy="-6.5" rx="2.1" ry="3.8" transform="rotate(8 2.5 -6.5)" fill="#f3c54e" stroke="#8c5e08" stroke-width="0.7"/>
          <ellipse cx="7" cy="-5" rx="2.1" ry="3.6" transform="rotate(22 7 -5)" fill="#eab538" stroke="#8c5e08" stroke-width="0.7"/>
          <rect x="-4.5" y="2" width="9" height="2.6" rx="1" fill="#a8431d"/>
        </g>`;
    case 'mountains':
      return `
        <g transform="translate(0,-5)">
          <polygon points="-10,5 -6,-4 1,-7 9,-3 11,5 2,8" fill="#7c7d82" stroke="#2f3034" stroke-width="1"/>
          <polygon points="-6,-4 1,-7 3,0 -3,1" fill="#aeb0b5"/>
          <polygon points="1,-7 9,-3 3,0" fill="#92949a"/>
          <polygon points="-10,5 -3,1 3,0 2,8" fill="#636469"/>
        </g>`;
    default:
      return '';
  }
}

function renderPier(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const w = 12;
  let planks = '';
  const count = 5;
  for (let i = 0; i < count; i++) {
    const px = 3 + (i * (len - 6)) / (count - 1);
    planks += `<rect x="${fmt(px - 1.7)}" y="${fmt(-w * 0.5)}" width="3.4" height="${w}" rx="0.8" fill="#be9158" stroke="#5d3b19" stroke-width="0.7"/>`;
  }
  return `
    <g transform="translate(${fmt(x1)},${fmt(y1)}) rotate(${fmt(ang)})">
      <line x1="1" y1="${fmt(-w * 0.34)}" x2="${fmt(len)}" y2="${fmt(-w * 0.34)}" stroke="#5a3918" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="1" y1="${fmt(w * 0.34)}" x2="${fmt(len)}" y2="${fmt(w * 0.34)}" stroke="#5a3918" stroke-width="2.2" stroke-linecap="round"/>
      ${planks}
    </g>`;
}

function renderHarbor(hb, vertices, edges) {
  const v1 = vertices[hb.v1];
  const v2 = vertices[hb.v2];
  const e = edges[hb.coastStep.edgeIdx];
  const nx = hb.coastStep.nx;
  const ny = hb.coastStep.ny;

  const boatX = e.mx + nx * 53;
  const boatY = e.my + ny * 53;

  const pierLen = 28;
  const d1x = (e.mx + nx * 42) - v1.x;
  const d1y = (e.my + ny * 42) - v1.y;
  const d1L = Math.hypot(d1x, d1y) || 1;
  const p1EndX = v1.x + (d1x / d1L) * pierLen;
  const p1EndY = v1.y + (d1y / d1L) * pierLen;

  const d2x = (e.mx + nx * 42) - v2.x;
  const d2y = (e.my + ny * 42) - v2.y;
  const d2L = Math.hypot(d2x, d2y) || 1;
  const p2EndX = v2.x + (d2x / d2L) * pierLen;
  const p2EndY = v2.y + (d2y / d2L) * pierLen;

  const isGeneric = hb.type === '3:1';
  const label = isGeneric ? '3:1' : '2:1';
  const iconSvg = isGeneric ? '' : renderPortResourceIcon(hb.type);

  return `
    <g class="harbor">
      ${renderPier(v1.x, v1.y, p1EndX, p1EndY)}
      ${renderPier(v2.x, v2.y, p2EndX, p2EndY)}
      <g transform="translate(${fmt(boatX)},${fmt(boatY)})">
        <ellipse cx="0" cy="19" rx="22" ry="5.5" fill="rgba(235,250,255,0.45)"/>
        <path d="M -22,12 Q 0,25 23,12 L 17,19 Q 0,26 -17,19 Z" fill="#6f3f1d" stroke="#341b09" stroke-width="1.2"/>
        <path d="M -19,12 Q 0,18 19,12" fill="none" stroke="#b98550" stroke-width="1.4"/>
        <line x1="0" y1="-26" x2="0" y2="14" stroke="#4a2810" stroke-width="2.2" stroke-linecap="round"/>
        <polygon points="0,-26 10,-23 0,-20" fill="#c93127"/>
        <path d="M -19,-18 Q 0,-20 19,-18 L 17,11 Q 0,13 -17,11 Z" fill="#f5dfb4" stroke="#8b683b" stroke-width="1.3"/>
        <line x1="-20" y1="-18" x2="20" y2="-18" stroke="#5b3516" stroke-width="1.8" stroke-linecap="round"/>
        ${iconSvg}
        <text x="0" y="${isGeneric ? '1' : '9'}" text-anchor="middle" dominant-baseline="central"
          font-family="Georgia, 'Times New Roman', serif" font-weight="700"
          font-size="${isGeneric ? '16.5' : '12.5'}" fill="#2b1b0e">${label}</text>
      </g>
    </g>`;
}

function renderNumberDisc(x, y, num) {
  const isRed = num === 6 || num === 8;
  const color = isRed ? '#c51f26' : '#231911';
  const pips = PIPS[num] || 0;
  const needsUnderline = num === 6 || num === 9;

  const dotSpacing = 5.4;
  const startX = -((pips - 1) * dotSpacing) / 2;
  let dots = '';
  for (let i = 0; i < pips; i++) {
    dots += `<circle cx="${fmt(startX + i * dotSpacing)}" cy="16.5" r="1.85" fill="${color}"/>`;
  }

  const underline = needsUnderline
    ? `<line x1="-8.5" y1="11.2" x2="8.5" y2="11.2" stroke="${color}" stroke-width="1.7" stroke-linecap="round"/>`
    : '';

  return `
    <g class="number-disc" transform="translate(${fmt(x)},${fmt(y)})" filter="url(#discShadow)">
      <circle cx="0" cy="0" r="32" fill="url(#discGrad)" stroke="#9a7545" stroke-width="1.6"/>
      <circle cx="0" cy="0" r="29.5" fill="none" stroke="rgba(255,248,228,0.55)" stroke-width="1"/>
      <text x="0" y="-2.5" text-anchor="middle" dominant-baseline="central"
        font-family="Georgia, 'Times New Roman', serif" font-weight="700"
        font-size="27" fill="${color}">${num}</text>
      ${underline}
      ${dots}
    </g>`;
}

function renderRobber(x, y) {
  return `
    <g class="robber" transform="translate(${fmt(x)},${fmt(y + 4)})" filter="url(#pieceShadow)">
      <ellipse cx="0" cy="20" rx="15" ry="6.5" fill="rgba(40,30,18,0.28)"/>
      <path d="M -13,18 C -13,4 -8,-2 -6,-7 C -10,-10 -10,-22 0,-22 C 10,-22 10,-10 6,-7 C 8,-2 13,4 13,18 Z"
        fill="url(#robberGrad)" stroke="#3e3c3a" stroke-width="1.6" stroke-linejoin="round"/>
      <ellipse cx="0" cy="18" rx="13" ry="4.2" fill="#706d69" stroke="#3e3c3a" stroke-width="1.4"/>
    </g>`;
}

function renderRoad(placement, vertices, edges) {
  const e = edges[placement.edgeIdx];
  const vHome = vertices[placement.vertexIdx];
  const vOther = e.v1 === placement.vertexIdx ? vertices[e.v2] : vertices[e.v1];

  const dx = vOther.x - vHome.x;
  const dy = vOther.y - vHome.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  const startDist = 20;
  const endDist = len - 6;
  const cx = vHome.x + ux * ((startDist + endDist) * 0.5);
  const cy = vHome.y + uy * ((startDist + endDist) * 0.5);
  const rLen = Math.max(28, endDist - startDist);
  let ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (ang > 90 || ang < -90) ang += 180;

  const c = placement.color;
  const h = 13.5;
  const halfL = rLen * 0.5;
  const contrastHalo = c.id === 'white' ? 'rgba(25,18,12,0.75)' : 'rgba(255,252,240,0.88)';

  return `
    <g class="road" transform="translate(${fmt(cx)},${fmt(cy)}) rotate(${fmt(ang)})" filter="url(#pieceShadow)">
      <!-- High-contrast outer rim so dark roads pop against forests and mountains -->
      <rect x="${fmt(-halfL - 1.5)}" y="${fmt(-h * 0.5 - 2)}" width="${fmt(rLen + 3)}" height="${fmt(h + 6)}" rx="3.5"
        fill="${contrastHalo}" opacity="0.92"/>
      <!-- 3D wooden road side & top -->
      <rect x="${fmt(-halfL)}" y="${fmt(-h * 0.5 + 3)}" width="${fmt(rLen)}" height="${fmt(h)}" rx="2.4"
        fill="${c.side}" stroke="${c.stroke}" stroke-width="1.8"/>
      <rect x="${fmt(-halfL)}" y="${fmt(-h * 0.5 - 1.5)}" width="${fmt(rLen)}" height="${fmt(h - 1.5)}" rx="2.2"
        fill="${c.top}" stroke="${c.stroke}" stroke-width="1.7"/>
    </g>`;
}

function renderStartingCardsBadge() {
  // Crisp fanned 3-card icon (no cramped dark circle) so starting-resource settlements read instantly
  return `
    <g class="cards-badge" transform="translate(23, -15)">
      <g transform="rotate(-24) translate(-6, -8)">
        <rect x="0" y="0" width="11" height="15" rx="2" fill="#e24a33" stroke="#1b1207" stroke-width="1.8"/>
        <rect x="2" y="2" width="7" height="11" rx="0.8" fill="none" stroke="#fff4d6" stroke-width="0.9" opacity="0.85"/>
      </g>
      <g transform="rotate(-2) translate(-5.5, -9)">
        <rect x="0" y="0" width="11" height="15" rx="2" fill="#2d9e49" stroke="#1b1207" stroke-width="1.8"/>
        <rect x="2" y="2" width="7" height="11" rx="0.8" fill="none" stroke="#fff4d6" stroke-width="0.9" opacity="0.85"/>
      </g>
      <g transform="rotate(20) translate(-4.5, -8)">
        <rect x="0" y="0" width="11" height="15" rx="2" fill="#f3c130" stroke="#1b1207" stroke-width="1.8"/>
        <rect x="2" y="2" width="7" height="11" rx="0.8" fill="none" stroke="#fffdf5" stroke-width="0.9" opacity="0.9"/>
      </g>
    </g>`;
}

function renderSettlement(placement, vertices) {
  const v = vertices[placement.vertexIdx];
  const c = placement.color;
  const resText = placement.resources
    .map((r) => ({ forest: 'Wood', hills: 'Brick', pasture: 'Sheep', fields: 'Wheat', mountains: 'Ore' }[r] || r))
    .join(', ');
  const tip = `${c.name}: ${placement.pips} pips (${resText || 'Coast'})${placement.isStartingHand ? ' — Starting resource cards' : ''}`;

  // Subtle contrast rim so every color pops immediately off all terrains
  const houseHalo = c.id === 'white' ? '#1c150e' : '#fffaf0';

  const startRing = placement.isStartingHand
    ? `
      <!-- High-visibility golden emblem behind starting-resource settlements -->
      <circle cx="0" cy="0" r="32" fill="#ffd93d" opacity="0.30"/>
      <circle cx="0" cy="0" r="27" fill="rgba(255, 224, 92, 0.28)" stroke="#1b1207" stroke-width="6.8"/>
      <circle cx="0" cy="0" r="27" fill="none" stroke="#ffd83b" stroke-width="3.6"/>`
    : `
      <circle cx="0" cy="0" r="21" fill="rgba(255,250,238,0.16)" stroke="${houseHalo}" stroke-width="2" opacity="0.72"/>`;

  const houseStroke = placement.isStartingHand ? '#140d07' : c.stroke;
  const cardsBadge = placement.isStartingHand ? renderStartingCardsBadge() : '';

  return `
    <g class="settlement${placement.isStartingHand ? ' is-start-hand' : ''}" transform="translate(${fmt(v.x)},${fmt(v.y - 1)})" filter="url(#pieceShadow)">
      <title>${tip}</title>
      ${startRing}
      <g transform="scale(1.26) translate(0, -1)">
        <!-- Crisp outer separation halo -->
        <polygon points="-14,11 -14,-2 -3,-14 7,-14 15,-4 15,9 5,13"
          fill="${c.fill}" stroke="${placement.isStartingHand ? '#ffe066' : houseHalo}" stroke-width="${placement.isStartingHand ? 4.4 : 3.4}" stroke-linejoin="round"/>
        <!-- Crisp dark silhouette outline -->
        <polygon points="-14,11 -14,-2 -3,-14 7,-14 15,-4 15,9 5,13"
          fill="${c.fill}" stroke="${houseStroke}" stroke-width="2.1" stroke-linejoin="round"/>
        <!-- Isometric right wall -->
        <polygon points="5,13 15,9 15,-4 5,0"
          fill="${c.side}" stroke="${houseStroke}" stroke-width="1.35" stroke-linejoin="round"/>
        <!-- Isometric sloped roof -->
        <polygon points="-3,-14 7,-14 15,-4 5,0"
          fill="${c.top}" stroke="${houseStroke}" stroke-width="1.35" stroke-linejoin="round"/>
        <!-- Front pentagonal house gable -->
        <polygon points="-14,11 -14,-2 -3,-14 5,0 5,13"
          fill="${c.fill}" stroke="${houseStroke}" stroke-width="1.35" stroke-linejoin="round"/>
      </g>
      ${cardsBadge}
    </g>`;
}

export function renderBoardSVG(state) {
  const { topo, terrains, numbers, settlements } = state;
  const { hexes, vertices, edges, coastSteps, harbors, seams } = topo;

  const { corners: frameCorners, lineOffsets } = computeOuterFramePolygon(vertices);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const pt of frameCorners) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }
  const pad = 18;
  const vbX = minX - pad;
  const vbY = minY - pad;
  const vbW = maxX - minX + pad * 2;
  const vbH = maxY - minY + pad * 2;

  const framePolyPts = frameCorners.map((p) => `${fmt(p.x)},${fmt(p.y)}`).join(' ');
  const landPolyPts = coastSteps
    .map((st) => {
      const v = vertices[st.vStart];
      return `${fmt(v.x)},${fmt(v.y)}`;
    })
    .join(' ');

  let clipDefs = '';
  let hexLayers = '';
  let tokenLayers = '';
  let robberPlaced = false;

  const imgBox = (HEX_R * 280) / 266;

  for (let i = 0; i < hexes.length; i++) {
    const h = hexes[i];
    const t = terrains[i];
    const num = numbers[i];
    const pts = h.corners.map((p) => `${fmt(p.x)},${fmt(p.y)}`).join(' ');
    const clipId = `hexClip${i}`;

    clipDefs += `<clipPath id="${clipId}"><polygon points="${pts}"/></clipPath>`;

    if (t === 'lake') {
      hexLayers += renderLakeHex(h, pts, clipId);
    } else {
      hexLayers += `
        <g class="hex-tile">
          <image href="assets/${t}.jpg"
            x="${fmt(h.x - imgBox)}" y="${fmt(h.y - imgBox)}"
            width="${fmt(imgBox * 2)}" height="${fmt(imgBox * 2)}"
            preserveAspectRatio="xMidYMid slice"
            clip-path="url(#${clipId})"/>
          <polygon points="${pts}" fill="none" stroke="#9b7546" stroke-opacity="0.58" stroke-width="1.6" stroke-linejoin="round"/>
        </g>`;
    }

    if (t === 'desert') {
      if (!robberPlaced) {
        tokenLayers += renderRobber(h.x, h.y);
        robberPlaced = true;
      }
    } else if (t !== 'lake' && num > 0) {
      tokenLayers += renderNumberDisc(h.x, h.y, num);
    }
  }

  let seamPaths = '';
  let sideTracker = 0;
  for (const sm of seams) {
    const st = coastSteps[sm.coastIndex % coastSteps.length];
    const vStart = vertices[st.vStart];
    if (sm.pieceId.startsWith('B')) {
      sideTracker = Number(sm.pieceId.slice(1)) - 1;
    }
    const d = buildPuzzleSeamPath(vStart, sideTracker, lineOffsets);
    seamPaths += `
      <path d="${d}" fill="none" stroke="rgba(165, 220, 245, 0.28)" stroke-width="2.6"/>
      <path d="${d}" fill="none" stroke="rgba(10, 42, 68, 0.62)" stroke-width="1.6"/>`;
  }

  let coastRocks = '';
  for (let i = 0; i < coastSteps.length; i++) {
    const prev = coastSteps[(i + coastSteps.length - 1) % coastSteps.length];
    const cur = coastSteps[i];
    if (prev.hexIdx !== cur.hexIdx && i % 2 === 0) {
      const v = vertices[cur.vStart];
      const rx = v.x + (prev.nx + cur.nx) * 5.5;
      const ry = v.y + (prev.ny + cur.ny) * 5.5;
      coastRocks += `
        <g transform="translate(${fmt(rx)},${fmt(ry)})">
          <ellipse cx="-2.5" cy="1" rx="4.2" ry="2.8" fill="#6f6254" opacity="0.85"/>
          <ellipse cx="2.5" cy="-1.2" rx="3.1" ry="2.2" fill="#897a69" opacity="0.85"/>
        </g>`;
    }
  }

  let harborLayers = '';
  for (const hb of harbors) {
    harborLayers += renderHarbor(hb, vertices, edges);
  }

  const sortedSettlements = settlements
    .slice()
    .sort((a, b) => vertices[a.vertexIdx].y - vertices[b.vertexIdx].y);

  let roadLayers = '';
  let settlementLayers = '';
  for (const pl of sortedSettlements) {
    roadLayers += renderRoad(pl, vertices, edges);
    settlementLayers += renderSettlement(pl, vertices);
  }

  return `
    <svg xmlns="http://www.w3.org/2000/svg"
      viewBox="${fmt(vbX)} ${fmt(vbY)} ${fmt(vbW)} ${fmt(vbH)}"
      class="board-svg" role="img" aria-label="Generated Catan Board">
      <defs>
        <pattern id="oceanPattern" patternUnits="userSpaceOnUse" width="420" height="420">
          <image href="assets/ocean.jpg" x="0" y="0" width="420" height="420" preserveAspectRatio="xMidYMid slice"/>
        </pattern>
        <clipPath id="outerFrameClip">
          <polygon points="${framePolyPts}"/>
        </clipPath>
        <radialGradient id="discGrad" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stop-color="#fae6ba"/>
          <stop offset="100%" stop-color="#e3be7e"/>
        </radialGradient>
        <linearGradient id="robberGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#9e9b96"/>
          <stop offset="55%" stop-color="#7c7974"/>
          <stop offset="100%" stop-color="#585552"/>
        </linearGradient>
        <filter id="shoreWave" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.026" numOctaves="3" seed="11" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="11" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <filter id="lakeWave" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.038" numOctaves="3" seed="7" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <filter id="discShadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="2.2" stdDeviation="2.2" flood-color="#2b1b0a" flood-opacity="0.34"/>
        </filter>
        <filter id="pieceShadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="3.4" stdDeviation="2.6" flood-color="#140d06" flood-opacity="0.5"/>
        </filter>
        <filter id="boardDropShadow" x="-6%" y="-6%" width="112%" height="114%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#2d2316" flood-opacity="0.26"/>
        </filter>
        ${clipDefs}
      </defs>

      <!-- Outer Sea Frame -->
      <g filter="url(#boardDropShadow)">
        <polygon points="${framePolyPts}" fill="#1f6e9f"/>
        <g clip-path="url(#outerFrameClip)">
          <polygon points="${framePolyPts}" fill="url(#oceanPattern)"/>

          <!-- Organic 6th-Edition shallow turquoise surf, white foam, and sandy beach -->
          <g filter="url(#shoreWave)">
            <polygon points="${landPolyPts}" fill="#5cc2d6" stroke="#5cc2d6" stroke-width="58" stroke-linejoin="round" opacity="0.46"/>
            <polygon points="${landPolyPts}" fill="#eef9fc" stroke="#eef9fc" stroke-width="37" stroke-linejoin="round" opacity="0.88"/>
            <polygon points="${landPolyPts}" fill="#3c9ab8" stroke="#3c9ab8" stroke-width="29" stroke-linejoin="round" opacity="0.38"/>
            <polygon points="${landPolyPts}" fill="#e0b77f" stroke="#e0b77f" stroke-width="23" stroke-linejoin="round"/>
          </g>

          <!-- Solid sandy island bed beneath tiles so zero subpixel gaps show -->
          <polygon points="${landPolyPts}" fill="#e0b77f" stroke="#cfa369" stroke-width="6" stroke-linejoin="round"/>

          ${coastRocks}
          ${seamPaths}
          ${harborLayers}
        </g>
        <polygon points="${framePolyPts}" fill="none" stroke="#114468" stroke-width="3.5" stroke-linejoin="round"/>
      </g>

      <!-- Land Terrain & Interior Lake Hexes -->
      <g class="hex-layer">
        ${hexLayers}
      </g>

      <!-- Number Discs & Robber -->
      <g class="token-layer">
        ${tokenLayers}
      </g>

      <!-- Auto-Placed Fair Starting Roads & Settlements -->
      <g class="pieces-layer">
        ${roadLayers}
        ${settlementLayers}
      </g>
    </svg>`;
}
