// Catan 6th-Edition Fair Board & Starting Position Generator

export const HEX_R = 100;
const SQRT3 = Math.sqrt(3);

export const PIPS = {
  2: 1, 3: 2, 4: 3, 5: 4, 6: 5,
  8: 5, 9: 4, 10: 3, 11: 2, 12: 1,
};

export const RESOURCES = ['forest', 'hills', 'pasture', 'fields', 'mountains'];

// Physical box inventory: Base Game + 5-6 Player Expansion
const BASE_RESOURCES = { forest: 4, pasture: 4, fields: 4, hills: 3, mountains: 3 };
const MAX_RESOURCES  = { forest: 6, pasture: 6, fields: 6, hills: 5, mountains: 5 };
export const MAX_RESOURCE_TILES = 28;
export const MAX_DESERTS = 2;

const BASE_NUMBERS = [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12];
const EXPANSION_NUMBERS_BALANCED = [6, 8, 5, 9, 4, 10, 3, 11, 2, 12];
const DROP_PAIR_ORDER = [
  [2, 12],
  [3, 11],
  [4, 10],
  [5, 9],
];

// Official 2025 6th-Edition player colors (Purple replaced Brown in 6th Ed)
export const PLAYER_COLORS = [
  { id: 'red',    name: 'Red',    fill: '#e02838', top: '#ff5261', side: '#991420', stroke: '#1f1213' },
  { id: 'blue',   name: 'Blue',   fill: '#2465c9', top: '#4f92f2', side: '#143c7a', stroke: '#101b2c' },
  { id: 'orange', name: 'Orange', fill: '#ef761a', top: '#ffa04c', side: '#ad4d08', stroke: '#27160a' },
  { id: 'white',  name: 'White',  fill: '#f4efe4', top: '#ffffff', side: '#bdb4a2', stroke: '#221c16' },
  { id: 'green',  name: 'Green',  fill: '#239142', top: '#47bc68', side: '#135c28', stroke: '#0f2415' },
  { id: 'purple', name: 'Purple', fill: '#8834a6', top: '#b159d1', side: '#521a66', stroke: '#1f0d26' },
];

// All 5 closed shapes physically buildable with the 6 Base + 4 Expansion 6th-Ed sea frame pieces
export const SHAPES = {
  '19': {
    id: '19',
    capacity: 19,
    name: '19 Hexes (3-3-3-3-3-3)',
    sidesLabel: '3-3-3-3-3-3',
    sides: [3, 3, 3, 3, 3, 3],
    bounds: { qMin: -2, qMax: 2, rMin: -2, rMax: 2, uMin: -2, uMax: 2 },
  },
  '24': {
    id: '24',
    capacity: 24,
    name: '24 Hexes (4-3-3-4-3-3)',
    sidesLabel: '4-3-3-4-3-3',
    sides: [4, 3, 3, 4, 3, 3],
    bounds: { qMin: -2, qMax: 3, rMin: -2, rMax: 2, uMin: -2, uMax: 3 },
  },
  '27': {
    id: '27',
    capacity: 27,
    name: '27 Hexes (4-3-4-3-4-3)',
    sidesLabel: '4-3-4-3-4-3',
    sides: [4, 3, 4, 3, 4, 3],
    bounds: { qMin: -2, qMax: 3, rMin: -2, rMax: 3, uMin: -2, uMax: 3 },
  },
  '29': {
    id: '29',
    capacity: 29,
    name: '29 Hexes (5-3-3-5-3-3)',
    sidesLabel: '5-3-3-5-3-3',
    sides: [5, 3, 3, 5, 3, 3],
    bounds: { qMin: -2, qMax: 4, rMin: -2, rMax: 2, uMin: -2, uMax: 4 },
  },
  '30': {
    id: '30',
    capacity: 30,
    name: '30 Hexes (4-4-3-4-4-3)',
    sidesLabel: '4-4-3-4-4-3',
    sides: [4, 4, 3, 4, 4, 3],
    bounds: { qMin: -2, qMax: 3, rMin: -3, rMax: 2, uMin: -3, uMax: 3 },
  },
};

const SHAPE_ORDER = ['19', '24', '27', '29', '30'];

export function smallestShapeForTileCount(tileCount) {
  for (const id of SHAPE_ORDER) {
    if (SHAPES[id].capacity >= tileCount) return id;
  }
  return '30';
}

// Compute exact resource / desert / lake composition for a requested tile count & desert toggle.
// Always picks the smallest frame shape that fits tileCount, fills remaining slots with deserts
// first (up to 2), and uses flipped-over interior lakes once deserts run out.
export function computeBoardSpec(tileCount = 19, removeDeserts = false) {
  const clamped = Math.max(12, Math.min(30, Math.round(Number(tileCount) || 19)));
  const shapeId = smallestShapeForTileCount(clamped);
  const shape = SHAPES[shapeId];
  const capacity = shape.capacity;

  let resourceCount;
  if (removeDeserts) {
    // Use resource tiles to replace deserts whenever there are enough tiles to fill the space
    resourceCount = Math.min(MAX_RESOURCE_TILES, clamped);
  } else {
    // Keep normal desert reserve (1 on <=24-hex layouts, 2 on 25-30-hex layouts)
    const normalDeserts = clamped >= 25 ? 2 : 1;
    resourceCount = Math.min(MAX_RESOURCE_TILES, Math.max(0, clamped - normalDeserts));
  }

  const remaining = capacity - resourceCount;
  const desertCount = Math.min(MAX_DESERTS, remaining);
  const lakeCount = remaining - desertCount;

  return {
    tileCount: clamped,
    shapeId,
    capacity,
    sidesLabel: shape.sidesLabel,
    resourceCount,
    desertCount,
    lakeCount,
    removeDeserts: Boolean(removeDeserts),
  };
}

export function buildResourceCounts(resourceCount) {
  const counts = { ...BASE_RESOURCES };
  let total = 18;

  if (resourceCount > total) {
    // Add extra tiles evenly across available expansion tiles (capped at physical box max 6/6/6/5/5)
    while (total < resourceCount) {
      const avail = RESOURCES.filter((r) => counts[r] < MAX_RESOURCES[r]);
      if (avail.length === 0) break;
      avail.sort((a, b) => (counts[a] - counts[b]) + (Math.random() - 0.5) * 0.6);
      counts[avail[0]]++;
      total++;
    }
  } else if (resourceCount < total) {
    // Trim evenly while keeping at least 2 of every resource whenever possible
    while (total > resourceCount) {
      const avail = RESOURCES.filter((r) => counts[r] > 2);
      const pool = avail.length > 0 ? avail : RESOURCES.filter((r) => counts[r] > 1);
      if (pool.length === 0) break;
      pool.sort((a, b) => (counts[b] - counts[a]) + (Math.random() - 0.5) * 0.6);
      counts[pool[0]]--;
      total--;
    }
  }

  return counts;
}

export function buildNumberPool(resourceCount) {
  if (resourceCount === 18) return BASE_NUMBERS.slice();
  if (resourceCount === 28) return BASE_NUMBERS.concat(EXPANSION_NUMBERS_BALANCED);

  if (resourceCount > 18) {
    const extra = resourceCount - 18;
    const nums = BASE_NUMBERS.slice();
    // Add pairs in balanced order so highs & lows scale together
    const addPairs = [
      [5, 9],
      [4, 10],
      [6, 8],
      [3, 11],
      [2, 12],
    ];
    const picked = [];
    for (const [a, b] of addPairs) {
      if (picked.length + 2 <= extra) {
        picked.push(a, b);
      } else if (picked.length < extra) {
        picked.push(Math.random() < 0.5 ? a : b);
      }
    }
    return nums.concat(picked);
  }

  // resourceCount < 18: drop symmetric high/low/mid pairs cleanly from base 18
  const nums = BASE_NUMBERS.slice();
  let toDrop = 18 - resourceCount;
  for (const [a, b] of DROP_PAIR_ORDER) {
    if (toDrop <= 0) break;
    if (toDrop >= 2) {
      const ia = nums.indexOf(a);
      if (ia !== -1) nums.splice(ia, 1);
      const ib = nums.indexOf(b);
      if (ib !== -1) nums.splice(ib, 1);
      toDrop -= 2;
    } else {
      const pick = Math.random() < 0.5 ? a : b;
      const ip = nums.indexOf(pick);
      if (ip !== -1) nums.splice(ip, 1);
      toDrop -= 1;
    }
  }
  while (nums.length > resourceCount) nums.pop();
  return nums;
}

export function recommendedSettlements(players, shapeId) {
  const hexCount = Number(shapeId);
  // Precedent: 3 starting settlements when board density is sparse (2 players, or 3 players on 24-30 hex maps)
  if (players === 2) return 3;
  if (players === 3 && hexCount >= 24) return 3;
  return 2;
}

// Neighbor axial offsets across pointy-top hex edge e = 0..5 (clockwise from NE)
const EDGE_DIRS = [
  { dq: +1, dr: -1 }, // 0: NE (corner 0 -> 1)
  { dq: +1, dr:  0 }, // 1: E  (corner 1 -> 2)
  { dq:  0, dr: +1 }, // 2: SE (corner 2 -> 3)
  { dq: -1, dr: +1 }, // 3: SW (corner 3 -> 4)
  { dq: -1, dr:  0 }, // 4: W  (corner 4 -> 5)
  { dq:  0, dr: -1 }, // 5: NW (corner 5 -> 0)
];

// Official 6th-Edition 6 Base Sea Frame Pieces (5 coastal hex edges each)
const BASE_FRAME_PIECES = [
  { id: 'B1', harbors: [{ offset: 1, type: '3:1' }, { offset: 3, type: 'fields' }] },
  { id: 'B2', harbors: [{ offset: 3, type: '3:1' }] },
  { id: 'B3', harbors: [{ offset: 2, type: '3:1' }] },
  { id: 'B4', harbors: [{ offset: 0, type: 'hills' }, { offset: 3, type: 'forest' }] },
  { id: 'B5', harbors: [{ offset: 1, type: '3:1' }] },
  { id: 'B6', harbors: [{ offset: 0, type: 'pasture' }, { offset: 3, type: 'mountains' }] },
];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

function hexCorner(cx, cy, r, k) {
  const ang = ((-90 + 60 * k) * Math.PI) / 180;
  return { x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) };
}

function isNonResource(t) {
  return t === 'desert' || t === 'lake';
}

export function buildTopology(shapeId) {
  const shape = SHAPES[shapeId] || SHAPES['19'];
  const { qMin, qMax, rMin, rMax, uMin, uMax } = shape.bounds;

  const rawHexes = [];
  for (let r = rMin; r <= rMax; r++) {
    for (let q = qMin; q <= qMax; q++) {
      const u = q + r;
      if (u >= uMin && u <= uMax) {
        const x = SQRT3 * HEX_R * (q + r * 0.5);
        const y = 1.5 * HEX_R * r;
        rawHexes.push({ q, r, u, x, y });
      }
    }
  }

  // Center coordinates around (0, 0)
  let sumX = 0;
  let sumY = 0;
  for (const h of rawHexes) {
    sumX += h.x;
    sumY += h.y;
  }
  const offX = sumX / rawHexes.length;
  const offY = sumY / rawHexes.length;

  const hexes = rawHexes.map((h, idx) => ({
    idx,
    q: h.q,
    r: h.r,
    u: h.u,
    x: h.x - offX,
    y: h.y - offY,
    corners: [],
    vertexIds: [],
    edgeIds: [],
    neighbors: [],
    neighborByDir: [null, null, null, null, null, null],
    isCoast: false,
    isInterior: false,
  }));

  const hexByQR = new Map();
  for (const h of hexes) {
    hexByQR.set(`${h.q},${h.r}`, h);
  }

  let maxPairDist = 0;
  for (let i = 0; i < hexes.length; i++) {
    for (let j = i + 1; j < hexes.length; j++) {
      const d = Math.hypot(hexes[i].x - hexes[j].x, hexes[i].y - hexes[j].y);
      if (d > maxPairDist) maxPairDist = d;
    }
  }

  for (const h of hexes) {
    for (let dir = 0; dir < 6; dir++) {
      const nb = hexByQR.get(`${h.q + EDGE_DIRS[dir].dq},${h.r + EDGE_DIRS[dir].dr}`);
      if (nb) {
        h.neighborByDir[dir] = nb.idx;
        h.neighbors.push(nb.idx);
      }
    }
    // Interior hexes are surrounded on all 6 sides (at least 1 tile inside the perimeter)
    h.isInterior = h.neighbors.length === 6;
    h.isCoast = !h.isInterior;
  }

  // Build deduplicated vertices and edges
  const vertices = [];
  const vertByKey = new Map();
  const getVertex = (pt) => {
    const key = `${Math.round(pt.x * 10)},${Math.round(pt.y * 10)}`;
    let v = vertByKey.get(key);
    if (!v) {
      v = {
        idx: vertices.length,
        x: pt.x,
        y: pt.y,
        hexes: [],
        neighbors: [],
        edges: [],
        harbor: null,
        isCoast: false,
      };
      vertByKey.set(key, v);
      vertices.push(v);
    }
    return v;
  };

  const edges = [];
  const edgeByKey = new Map();
  const getEdge = (vA, vB) => {
    const a = Math.min(vA.idx, vB.idx);
    const b = Math.max(vA.idx, vB.idx);
    const key = `${a}-${b}`;
    let e = edgeByKey.get(key);
    if (!e) {
      e = {
        idx: edges.length,
        v1: a,
        v2: b,
        x1: vertices[a].x,
        y1: vertices[a].y,
        x2: vertices[b].x,
        y2: vertices[b].y,
        mx: (vertices[a].x + vertices[b].x) * 0.5,
        my: (vertices[a].y + vertices[b].y) * 0.5,
        hexes: [],
        isCoast: false,
      };
      edgeByKey.set(key, e);
      edges.push(e);
      vertices[a].neighbors.push(b);
      vertices[b].neighbors.push(a);
      vertices[a].edges.push(e.idx);
      vertices[b].edges.push(e.idx);
    }
    return e;
  };

  for (const h of hexes) {
    for (let k = 0; k < 6; k++) {
      const pt = hexCorner(h.x, h.y, HEX_R, k);
      h.corners.push(pt);
      const v = getVertex(pt);
      h.vertexIds.push(v.idx);
      if (!v.hexes.includes(h.idx)) v.hexes.push(h.idx);
    }
    for (let k = 0; k < 6; k++) {
      const vA = vertices[h.vertexIds[k]];
      const vB = vertices[h.vertexIds[(k + 1) % 6]];
      const e = getEdge(vA, vB);
      h.edgeIds.push(e.idx);
      if (!e.hexes.includes(h.idx)) e.hexes.push(h.idx);
    }
  }

  for (const e of edges) {
    if (e.hexes.length === 1) {
      e.isCoast = true;
      vertices[e.v1].isCoast = true;
      vertices[e.v2].isCoast = true;
    }
  }

  // Walk clockwise coastal boundary starting from Top-Left corner hex, edge 4 (W edge)
  const startQ = uMin - rMin;
  const startHex = hexByQR.get(`${startQ},${rMin}`);
  const coastSteps = [];
  let curHex = startHex.idx;
  let curDir = 4;
  const guard = hexes.length * 6 + 10;

  for (let step = 0; step < guard; step++) {
    const h = hexes[curHex];
    const vStart = h.vertexIds[curDir];
    const vEnd = h.vertexIds[(curDir + 1) % 6];
    const edgeIdx = h.edgeIds[curDir];
    const eObj = edges[edgeIdx];
    let nx = eObj.mx - h.x;
    let ny = eObj.my - h.y;
    const nLen = Math.hypot(nx, ny) || 1;
    nx /= nLen;
    ny /= nLen;

    coastSteps.push({
      hexIdx: curHex,
      dir: curDir,
      vStart,
      vEnd,
      edgeIdx,
      nx,
      ny,
    });

    const nextDir = (curDir + 1) % 6;
    const nbIdx = h.neighborByDir[nextDir];
    if (nbIdx === null) {
      curDir = nextDir;
    } else {
      curHex = nbIdx;
      curDir = (curDir + 5) % 6;
    }
    if (curHex === startHex.idx && curDir === 4) break;
  }

  // Map physical 6th-Edition sea frame pieces & expansion inserts onto coastSteps
  const totalExtenders = shape.sides.reduce((acc, s) => acc + (s - 3), 0);
  let extenderPool = [];
  if (totalExtenders === 2) {
    extenderPool = [{ type: 'pasture' }, { type: '3:1' }];
  } else if (totalExtenders === 3) {
    extenderPool = [{ type: 'pasture' }, { type: '3:1' }, { type: null }];
  } else if (totalExtenders >= 4) {
    extenderPool = [{ type: 'pasture' }, { type: null }, { type: '3:1' }, { type: null }];
  }

  const harbors = [];
  const seams = [];
  let cursor = 0;
  let extIdx = 0;

  for (let side = 0; side < 6; side++) {
    seams.push({ coastIndex: cursor, pieceId: BASE_FRAME_PIECES[side].id });

    const basePiece = BASE_FRAME_PIECES[side];
    for (const hb of basePiece.harbors) {
      const st = coastSteps[(cursor + hb.offset) % coastSteps.length];
      harbors.push({
        type: hb.type,
        ratio: hb.type === '3:1' ? 3 : 2,
        coastStep: st,
        v1: st.vStart,
        v2: st.vEnd,
      });
    }
    cursor += 5;

    const extra = shape.sides[side] - 3;
    for (let x = 0; x < extra; x++) {
      seams.push({ coastIndex: cursor, pieceId: `E${extIdx + 1}` });
      const extPiece = extenderPool[extIdx++] || { type: null };
      if (extPiece.type) {
        const st = coastSteps[cursor % coastSteps.length];
        harbors.push({
          type: extPiece.type,
          ratio: extPiece.type === '3:1' ? 3 : 2,
          coastStep: st,
          v1: st.vStart,
          v2: st.vEnd,
        });
      }
      cursor += 2;
    }
  }

  for (const hb of harbors) {
    vertices[hb.v1].harbor = { type: hb.type, ratio: hb.ratio };
    vertices[hb.v2].harbor = { type: hb.type, ratio: hb.ratio };
  }

  // Identify all 3-hex interior triangles (vertices touching 3 hexes)
  const triangles = vertices
    .filter((v) => v.hexes.length === 3)
    .map((v) => v.hexes);

  // All-pairs shortest edge distances between vertices (BFS)
  const V = vertices.length;
  const distMatrix = Array.from({ length: V }, () => new Int16Array(V).fill(999));
  for (let start = 0; start < V; start++) {
    const d = distMatrix[start];
    d[start] = 0;
    const q = [start];
    for (let qi = 0; qi < q.length; qi++) {
      const u = q[qi];
      const nextD = d[u] + 1;
      for (const w of vertices[u].neighbors) {
        if (d[w] > nextD) {
          d[w] = nextD;
          q.push(w);
        }
      }
    }
  }

  return {
    shape,
    hexes,
    vertices,
    edges,
    coastSteps,
    harbors,
    seams,
    triangles,
    distMatrix,
    boardDiameter: maxPairDist,
    interiorHexIds: hexes.filter((h) => h.isInterior).map((h) => h.idx),
  };
}

// Check terrain rules:
// 1. Lakes MUST be strictly interior (at least 1 tile inside the perimeter).
// 2. Never a triangle of 3 of the same resource (and cap max connected same-resource cluster <= 3).
// 3. Same resource can touch, as long as there is at least some on the other end of the map.
// 4. Multiple deserts never touch and stay spread apart (deserts may sit on the perimeter).
function validateAndScoreTerrains(topo, terrains, relaxSpread = false) {
  const { hexes, triangles, boardDiameter } = topo;

  // Rule 1: Lakes strictly interior
  for (let i = 0; i < terrains.length; i++) {
    if (terrains[i] === 'lake' && !hexes[i].isInterior) {
      return null;
    }
  }

  // Rule 2: Never a triangle of 3 of the same resource
  for (const [a, b, c] of triangles) {
    const ta = terrains[a];
    if (!isNonResource(ta) && ta === terrains[b] && ta === terrains[c]) {
      return null;
    }
  }

  const deserts = [];
  const byRes = { forest: [], hills: [], pasture: [], fields: [], mountains: [] };
  for (let i = 0; i < terrains.length; i++) {
    const t = terrains[i];
    if (t === 'desert') deserts.push(i);
    else if (t !== 'lake') byRes[t].push(i);
  }

  // Keep multiple deserts apart when possible
  if (deserts.length >= 2) {
    for (let i = 0; i < deserts.length; i++) {
      for (let j = i + 1; j < deserts.length; j++) {
        const a = deserts[i];
        const b = deserts[j];
        if (hexes[a].neighbors.includes(b)) return null;
        const dist = Math.hypot(hexes[a].x - hexes[b].x, hexes[a].y - hexes[b].y);
        if (!relaxSpread && dist < 0.40 * boardDiameter) return null;
      }
    }
  }

  // Connected component size check for resources (allow pairs of 2 freely, rare bent 3, ban 4+)
  const visited = new Uint8Array(terrains.length);
  let cluster3Penalty = 0;
  for (let i = 0; i < terrains.length; i++) {
    if (visited[i] || isNonResource(terrains[i])) continue;
    const t = terrains[i];
    const stack = [i];
    visited[i] = 1;
    let size = 0;
    while (stack.length) {
      const cur = stack.pop();
      size++;
      for (const nb of hexes[cur].neighbors) {
        if (!visited[nb] && terrains[nb] === t) {
          visited[nb] = 1;
          stack.push(nb);
        }
      }
    }
    if (size > (relaxSpread ? 4 : 3)) return null;
    if (size === 3) cluster3Penalty += 8;
  }

  // Rule 3: Every resource must span to the other end of the map
  let spreadScore = 0;
  const minSpanRatio = relaxSpread ? 0.40 : 0.55;
  for (const res of RESOURCES) {
    const idxs = byRes[res];
    if (idxs.length < 2) continue;

    let farIdx = idxs[0];
    let farNorm2 = -1;
    for (const i of idxs) {
      const n2 = hexes[i].x * hexes[i].x + hexes[i].y * hexes[i].y;
      if (n2 > farNorm2) {
        farNorm2 = n2;
        farIdx = i;
      }
    }

    let maxSpan = 0;
    let minDot = Infinity;
    const fx = hexes[farIdx].x;
    const fy = hexes[farIdx].y;

    for (let a = 0; a < idxs.length; a++) {
      const ha = hexes[idxs[a]];
      const dot = fx * ha.x + fy * ha.y;
      if (dot < minDot) minDot = dot;
      for (let b = a + 1; b < idxs.length; b++) {
        const hb = hexes[idxs[b]];
        const d = Math.hypot(ha.x - hb.x, ha.y - hb.y);
        if (d > maxSpan) maxSpan = d;
      }
    }

    if (maxSpan < minSpanRatio * boardDiameter) return null;
    if (!relaxSpread && farNorm2 > 1e-3 && minDot > -0.15 * farNorm2) return null;

    spreadScore += (maxSpan / boardDiameter) * 10;
  }

  return spreadScore - cluster3Penalty;
}

function sampleTerrainLayout(topo, resCounts, desertCount, lakeCount) {
  const { hexes, interiorHexIds } = topo;
  const terrains = new Array(hexes.length).fill(null);

  // Place lakes strictly on interior hexes (at least 1 tile inside the perimeter)
  const chosenLakes = shuffle(interiorHexIds).slice(0, Math.min(lakeCount, interiorHexIds.length));
  const lakeSet = new Set(chosenLakes);
  for (const idx of chosenLakes) terrains[idx] = 'lake';

  // Remaining slots hold resources + deserts (deserts CAN be on the perimeter or interior)
  const pool = [];
  for (const [type, count] of Object.entries(resCounts)) {
    for (let i = 0; i < count; i++) pool.push(type);
  }
  for (let i = 0; i < desertCount; i++) pool.push('desert');

  const shuffledPool = shuffle(pool);
  let p = 0;
  for (let i = 0; i < hexes.length; i++) {
    if (!lakeSet.has(i)) {
      terrains[i] = shuffledPool[p++] || 'desert';
    }
  }
  return terrains;
}

function generateValidTerrains(topo, spec) {
  const resCounts = buildResourceCounts(spec.resourceCount);

  let best = null;
  let bestScore = -Infinity;

  // Pass 1: strict rules (always keeps lakes strictly interior)
  for (let attempt = 0; attempt < 500; attempt++) {
    const candidate = sampleTerrainLayout(topo, resCounts, spec.desertCount, spec.lakeCount);
    const sc = validateAndScoreTerrains(topo, candidate, false);
    if (sc !== null) {
      if (sc > bestScore) {
        bestScore = sc;
        best = candidate;
      }
      if (attempt >= 45 && best !== null) return best;
    }
  }
  if (best) return best;

  // Pass 2: relaxed spread for lake-heavy small maps (still strictly keeps lakes interior & bans triangles)
  for (let attempt = 0; attempt < 300; attempt++) {
    const candidate = sampleTerrainLayout(topo, resCounts, spec.desertCount, spec.lakeCount);
    const sc = validateAndScoreTerrains(topo, candidate, true);
    if (sc !== null) return candidate;
  }

  return sampleTerrainLayout(topo, resCounts, spec.desertCount, spec.lakeCount);
}

// Place numbers with strict high/low/same separation and Wood + Brick high-probability bias
function placeAndScoreNumbers(topo, terrains, rawNumbers, strictLowGap) {
  const { hexes, vertices } = topo;

  // Identify hexes touching their own 2:1 resource harbor (disallow 6/8 there)
  const ownPortHex = new Uint8Array(hexes.length);
  for (const v of vertices) {
    if (v.harbor && v.harbor.ratio === 2) {
      for (const hIdx of v.hexes) {
        if (terrains[hIdx] === v.harbor.type) {
          ownPortHex[hIdx] = 1;
        }
      }
    }
  }

  const playableHexes = [];
  for (let i = 0; i < hexes.length; i++) {
    if (!isNonResource(terrains[i])) playableHexes.push(i);
  }

  const priority = (n) => {
    if (n === 6 || n === 8) return 0;
    if (n === 2 || n === 12) return 1;
    if (n === 5 || n === 9) return 2;
    if (n === 3 || n === 11) return 3;
    return 4;
  };
  const tokens = shuffle(rawNumbers).sort((a, b) => priority(a) - priority(b));
  const numbers = new Int8Array(hexes.length);

  // Weighted shuffle of candidate hex slots: bias high numbers toward Brick & Wood
  const orderHexSlotsForToken = (tok) => {
    const p = PIPS[tok];
    const scored = [];
    for (const hIdx of playableHexes) {
      if (numbers[hIdx] !== 0) continue;
      const t = terrains[hIdx];
      let w = Math.random() * 2.8;
      if (p >= 4) {
        if (t === 'hills') w += p === 5 ? 1.85 : 1.35;
        else if (t === 'forest') w += p === 5 ? 1.55 : 1.15;
        else w += 0.65;
      } else if (p <= 2) {
        if (t === 'hills') w -= 1.35;
        else if (t === 'forest') w -= 1.1;
        else w += 0.65;
      }
      scored.push({ hIdx, w });
    }
    scored.sort((a, b) => b.w - a.w);
    return scored.map((s) => s.hIdx);
  };

  const canPlace = (hIdx, tok, enforceOwnPort = true, enforceSame = true) => {
    const isRed = tok === 6 || tok === 8;
    const isVeryLow = tok === 2 || tok === 12;
    const isLow = isVeryLow || tok === 3 || tok === 11;

    if (enforceOwnPort && isRed && ownPortHex[hIdx]) return false;

    for (const nb of hexes[hIdx].neighbors) {
      const nbTok = numbers[nb];
      if (nbTok === 0) continue;
      if (enforceSame && nbTok === tok) return false;
      if (isRed && (nbTok === 6 || nbTok === 8)) return false;
      if (isVeryLow && (nbTok === 2 || nbTok === 12)) return false;
      if (strictLowGap) {
        const nbVeryLow = nbTok === 2 || nbTok === 12;
        const nbLow = nbVeryLow || nbTok === 3 || nbTok === 11;
        if ((isVeryLow && nbLow) || (isLow && nbVeryLow)) return false;
      }
    }
    return true;
  };

  let backtracks = 0;
  const maxBacktracks = 1400;

  const solve = (idx, enforceOwnPort, enforceSame) => {
    if (idx === tokens.length) return true;
    const tok = tokens[idx];
    const candidates = orderHexSlotsForToken(tok);
    for (const hIdx of candidates) {
      if (canPlace(hIdx, tok, enforceOwnPort, enforceSame)) {
        numbers[hIdx] = tok;
        if (solve(idx + 1, enforceOwnPort, enforceSame)) return true;
        numbers[hIdx] = 0;
        if (++backtracks > maxBacktracks) return false;
      }
    }
    return false;
  };

  if (solve(0, true, true)) return Array.from(numbers);
  backtracks = 0;
  if (!strictLowGap && solve(0, false, true)) return Array.from(numbers);
  return null;
}

function evaluateCompleteBoard(topo, terrains, numbers) {
  const { hexes, vertices } = topo;
  const pipSums = { forest: 0, hills: 0, pasture: 0, fields: 0, mountains: 0 };
  const tileCounts = { forest: 0, hills: 0, pasture: 0, fields: 0, mountains: 0 };
  const maxPipOnRes = { forest: 0, hills: 0, pasture: 0, fields: 0, mountains: 0 };

  let lowNextToEmpty = 0;
  let lowNextToLow = 0;

  for (let i = 0; i < hexes.length; i++) {
    const t = terrains[i];
    if (isNonResource(t)) continue;
    const tok = numbers[i];
    const p = PIPS[tok] || 0;
    pipSums[t] += p;
    tileCounts[t]++;
    if (p > maxPipOnRes[t]) maxPipOnRes[t] = p;

    for (const nb of hexes[i].neighbors) {
      if (isNonResource(terrains[nb]) && p === 1) {
        lowNextToEmpty++;
      } else if (nb > i && !isNonResource(terrains[nb])) {
        const pNb = PIPS[numbers[nb]] || 0;
        if (p <= 2 && pNb <= 2) lowNextToLow++;
      }
    }
  }

  for (const r of RESOURCES) {
    if (tileCounts[r] > 0 && maxPipOnRes[r] < 4) return -1e9;
  }

  const avgHills = tileCounts.hills ? pipSums.hills / tileCounts.hills : 3;
  const avgForest = tileCounts.forest ? pipSums.forest / tileCounts.forest : 3;
  const avgOre = tileCounts.mountains ? pipSums.mountains / tileCounts.mountains : 3;
  const avgWheat = tileCounts.fields ? pipSums.fields / tileCounts.fields : 3;
  const avgSheep = tileCounts.pasture ? pipSums.pasture / tileCounts.pasture : 3;

  let score = 0;

  // Reward strong Brick & Wood probability bias
  score += Math.min(4.25, avgHills) * 14 + Math.min(4.05, avgForest) * 12;
  if (maxPipOnRes.hills === 5) score += 12;
  if (maxPipOnRes.forest === 5) score += 12;

  // Keep Ore, Wheat, Sheep healthy & balanced
  for (const avgOther of [avgOre, avgWheat, avgSheep]) {
    if (avgOther < 2.45) score -= (2.45 - avgOther) * 55;
    if (avgOther > avgHills + 0.2) score -= (avgOther - avgHills) * 16;
    if (avgOther > avgForest + 0.2) score -= (avgOther - avgForest) * 14;
  }
  const otherSpread = Math.max(avgOre, avgWheat, avgSheep) - Math.min(avgOre, avgWheat, avgSheep);
  score -= otherSpread * 14;

  score -= lowNextToEmpty * 10;
  score -= lowNextToLow * 12;

  const triPips = [];
  for (const v of vertices) {
    if (v.hexes.length === 3) {
      let vp = 0;
      let hasEmpty = false;
      for (const hIdx of v.hexes) {
        if (isNonResource(terrains[hIdx])) hasEmpty = true;
        else vp += PIPS[numbers[hIdx]] || 0;
      }
      triPips.push(vp);
      if (vp > 13) score -= (vp - 12) * 30;
      else if (vp === 13) score -= 14;
      if (!hasEmpty && vp <= 4) score -= (5 - vp) * 18;
    }
  }

  triPips.sort((a, b) => b - a);
  if (triPips.length >= 8) {
    const topSlice = triPips.slice(0, Math.min(12, triPips.length));
    const spread = topSlice[0] - topSlice[topSlice.length - 1];
    score -= spread * 4.5;
  }

  return score;
}

// Automatically place fair starting settlements & roads for 2-6 players (2 or 3 settlements each)
export function placeFairSettlements(topo, terrains, numbers, playerCount, settlementsPerPlayer) {
  if (!settlementsPerPlayer || settlementsPerPlayer <= 0) return [];

  const { vertices, edges, distMatrix } = topo;
  const totalNeeded = playerCount * settlementsPerPlayer;

  // Pre-score individual vertices (ignoring desert & lake for pip/resource production)
  const vMeta = vertices.map((v) => {
    let pips = 0;
    const resList = [];
    const numList = [];
    let landHexes = 0;
    for (const hIdx of v.hexes) {
      const t = terrains[hIdx];
      if (!isNonResource(t)) {
        const tok = numbers[hIdx];
        const p = PIPS[tok] || 0;
        pips += p;
        resList.push(t);
        numList.push(tok);
        landHexes++;
      }
    }
    let harborBonus = 0;
    if (v.harbor) {
      harborBonus = v.harbor.ratio === 3 ? 1.5 : 1.9;
    }
    const hexCountBonus = landHexes === 3 ? 1.4 : landHexes === 2 ? 0.0 : landHexes === 1 ? -4.5 : -12;
    const baseQuality = pips + harborBonus + hexCountBonus;
    return {
      idx: v.idx,
      pips,
      landHexes,
      resList,
      numList,
      harbor: v.harbor,
      baseQuality,
    };
  });

  // Prefer vertices producing >= 3 pips, falling back to any land-touching vertex if map is very lake-heavy
  let candidates = vMeta
    .filter((m) => m.pips >= 3)
    .sort((a, b) => b.baseQuality - a.baseQuality)
    .map((m) => m.idx);

  if (candidates.length < totalNeeded * 2) {
    candidates = vMeta
      .filter((m) => m.landHexes >= 1)
      .sort((a, b) => b.baseQuality - a.baseQuality)
      .map((m) => m.idx);
  }

  const findInitialSet = () => {
    for (let attempt = 0; attempt < 90; attempt++) {
      const pool = attempt === 0
        ? candidates.slice()
        : candidates
            .slice()
            .sort((a, b) => (vMeta[b].baseQuality + Math.random() * 3.2) - (vMeta[a].baseQuality + Math.random() * 3.2));
      const chosen = [];
      for (const vIdx of pool) {
        let ok = true;
        for (const c of chosen) {
          if (distMatrix[vIdx][c] < 2) {
            ok = false;
            break;
          }
        }
        if (ok) {
          chosen.push(vIdx);
          if (chosen.length === totalNeeded) return chosen;
        }
      }
    }
    const allV = shuffle(vertices.map((v) => v.idx));
    const chosen = [];
    for (const vIdx of allV) {
      if (chosen.every((c) => distMatrix[vIdx][c] >= 2)) {
        chosen.push(vIdx);
        if (chosen.length === totalNeeded) break;
      }
    }
    return chosen;
  };

  const assignSnake = (chosenSet) => {
    const sorted = chosenSet.slice().sort((a, b) => vMeta[b].baseQuality - vMeta[a].baseQuality);
    const byPlayer = Array.from({ length: playerCount }, () => []);
    for (let round = 0; round < settlementsPerPlayer; round++) {
      const forward = round % 2 === 0;
      for (let step = 0; step < playerCount; step++) {
        const p = forward ? step : playerCount - 1 - step;
        const item = sorted[round * playerCount + step];
        if (item !== undefined) byPlayer[p].push(item);
      }
    }
    return byPlayer;
  };

  const computeLoss = (byPlayer) => {
    const playerEffPips = new Float64Array(playerCount);
    const playerRawPips = new Float64Array(playerCount);
    let totalQuality = 0;
    let diversityBonus = 0;
    let selfCrowdPenalty = 0;

    for (let p = 0; p < playerCount; p++) {
      const spots = byPlayer[p];
      const resMask = { forest: 0, hills: 0, pasture: 0, fields: 0, mountains: 0 };
      const numSeen = new Set();
      let dupNums = 0;
      let rawPips = 0;
      let effPips = 0;
      const harborsOwned = [];

      for (let i = 0; i < spots.length; i++) {
        const m = vMeta[spots[i]];
        rawPips += m.pips;
        effPips += m.pips;
        totalQuality += m.baseQuality;
        if (m.harbor) {
          harborsOwned.push(m.harbor);
          effPips += m.harbor.ratio === 3 ? 1.0 : 1.2;
        }
        for (let k = 0; k < m.resList.length; k++) {
          const r = m.resList[k];
          const n = m.numList[k];
          resMask[r] += PIPS[n] || 0;
          if (numSeen.has(n)) dupNums++;
          else numSeen.add(n);
        }
        for (let j = i + 1; j < spots.length; j++) {
          const d = distMatrix[spots[i]][spots[j]];
          if (d === 2) selfCrowdPenalty += 16;
          else if (d === 3) selfCrowdPenalty += 4;
        }
      }

      playerRawPips[p] = rawPips;
      playerEffPips[p] = effPips;

      let uniqueCount = 0;
      for (const r of RESOURCES) {
        if (resMask[r] > 0) uniqueCount++;
      }
      diversityBonus += uniqueCount * 11;
      if (uniqueCount === 5) diversityBonus += 14;

      if (resMask.forest > 0 && resMask.hills > 0) diversityBonus += 10;
      if (resMask.fields > 0 && resMask.mountains > 0) diversityBonus += 9;

      for (const hb of harborsOwned) {
        if (hb.ratio === 2 && resMask[hb.type] >= 4) {
          diversityBonus += 8;
        } else if (hb.ratio === 3 && uniqueCount <= 4) {
          diversityBonus += 4;
        }
      }

      diversityBonus -= dupNums * 4.5;
    }

    let minRaw = Infinity, maxRaw = -Infinity, sumRaw = 0;
    let minEff = Infinity, maxEff = -Infinity;
    for (let p = 0; p < playerCount; p++) {
      if (playerRawPips[p] < minRaw) minRaw = playerRawPips[p];
      if (playerRawPips[p] > maxRaw) maxRaw = playerRawPips[p];
      if (playerEffPips[p] < minEff) minEff = playerEffPips[p];
      if (playerEffPips[p] > maxEff) maxEff = playerEffPips[p];
      sumRaw += playerRawPips[p];
    }
    const meanRaw = sumRaw / playerCount;
    let varRaw = 0;
    for (let p = 0; p < playerCount; p++) {
      const diff = playerRawPips[p] - meanRaw;
      varRaw += diff * diff;
    }

    const pipInequality = (maxRaw - minRaw) * 42 + (maxEff - minEff) * 18 + varRaw * 16;
    return pipInequality + selfCrowdPenalty - diversityBonus - totalQuality * 3.4;
  };

  let bestAssignment = null;
  let bestLoss = Infinity;

  const starts = 4;
  for (let s = 0; s < starts; s++) {
    const initialSet = findInitialSet();
    if (initialSet.length < totalNeeded) continue;

    const byPlayer = assignSnake(initialSet);
    const occupied = new Set(initialSet);
    let curLoss = computeLoss(byPlayer);

    let temp = 18.0;
    const iters = 360;
    for (let it = 0; it < iters; it++) {
      temp *= 0.991;
      if (Math.random() < 0.58 && playerCount > 1) {
        const p1 = (Math.random() * playerCount) | 0;
        let p2 = (Math.random() * (playerCount - 1)) | 0;
        if (p2 >= p1) p2++;
        const k1 = (Math.random() * settlementsPerPlayer) | 0;
        const k2 = (Math.random() * settlementsPerPlayer) | 0;

        const tmp = byPlayer[p1][k1];
        byPlayer[p1][k1] = byPlayer[p2][k2];
        byPlayer[p2][k2] = tmp;

        const nextLoss = computeLoss(byPlayer);
        if (nextLoss < curLoss || Math.random() < Math.exp((curLoss - nextLoss) / temp)) {
          curLoss = nextLoss;
        } else {
          byPlayer[p2][k2] = byPlayer[p1][k1];
          byPlayer[p1][k1] = tmp;
        }
      } else {
        const p = (Math.random() * playerCount) | 0;
        const k = (Math.random() * settlementsPerPlayer) | 0;
        const oldV = byPlayer[p][k];
        const newV = candidates[(Math.random() * candidates.length) | 0];
        if (occupied.has(newV)) continue;

        let legal = true;
        for (const occ of occupied) {
          if (occ !== oldV && distMatrix[newV][occ] < 2) {
            legal = false;
            break;
          }
        }
        if (!legal) continue;

        byPlayer[p][k] = newV;
        const nextLoss = computeLoss(byPlayer);
        if (nextLoss < curLoss || Math.random() < Math.exp((curLoss - nextLoss) / temp)) {
          curLoss = nextLoss;
          occupied.delete(oldV);
          occupied.add(newV);
        } else {
          byPlayer[p][k] = oldV;
        }
      }

      if (curLoss < bestLoss) {
        bestLoss = curLoss;
        bestAssignment = byPlayer.map((arr) => arr.slice());
      }
    }
  }

  if (!bestAssignment) return [];

  const allOccupied = new Set(bestAssignment.flat());
  const usedRoadTargetVertices = new Set();
  const placements = [];

  for (let p = 0; p < playerCount; p++) {
    const color = PLAYER_COLORS[p % PLAYER_COLORS.length];
    const spots = bestAssignment[p];

    // Pick which settlement yields starting resource cards (most diverse 3-hex spot with Wood/Brick tie-break)
    let startHandIdx = 0;
    let bestHandScore = -Infinity;
    for (let k = 0; k < spots.length; k++) {
      const m = vMeta[spots[k]];
      const uniq = new Set(m.resList).size;
      const wb = (m.resList.includes('forest') ? 2.5 : 0) + (m.resList.includes('hills') ? 2.5 : 0);
      const sc = m.landHexes * 10 + uniq * 5 + wb + m.pips * 0.4;
      if (sc > bestHandScore) {
        bestHandScore = sc;
        startHandIdx = k;
      }
    }

    for (let k = 0; k < spots.length; k++) {
      const vIdx = spots[k];
      const v = vertices[vIdx];

      let bestEdgeIdx = v.edges[0];
      let bestRoadScore = -Infinity;

      for (const eIdx of v.edges) {
        const e = edges[eIdx];
        const uIdx = e.v1 === vIdx ? e.v2 : e.v1;
        // Prefer edges bordering real land hexes rather than running solely between two lakes
        const landAdj = e.hexes.filter((hi) => !isNonResource(terrains[hi])).length;
        let rScore = e.isCoast ? -1.5 : 2.0;
        if (landAdj === 0) rScore -= 12.0;

        if (usedRoadTargetVertices.has(uIdx)) rScore -= 8.0;

        let bestTarget = 0;
        let openTargets = 0;
        for (const wIdx of vertices[uIdx].neighbors) {
          if (wIdx === vIdx) continue;
          let canSettle = true;
          for (const occ of allOccupied) {
            if (distMatrix[wIdx][occ] < 2) {
              canSettle = false;
              break;
            }
          }
          if (canSettle) {
            openTargets++;
            const wVal = vMeta[wIdx].baseQuality + (vertices[wIdx].harbor ? 3.0 : 0);
            if (wVal > bestTarget) bestTarget = wVal;
          }
        }
        rScore += openTargets * 4.5 + bestTarget * 1.4;

        if (rScore > bestRoadScore) {
          bestRoadScore = rScore;
          bestEdgeIdx = eIdx;
        }
      }

      const chosenEdge = edges[bestEdgeIdx];
      const targetV = chosenEdge.v1 === vIdx ? chosenEdge.v2 : chosenEdge.v1;
      usedRoadTargetVertices.add(targetV);

      placements.push({
        playerIndex: p,
        color,
        vertexIdx: vIdx,
        edgeIdx: bestEdgeIdx,
        pips: vMeta[vIdx].pips,
        resources: vMeta[vIdx].resList,
        isStartingHand: k === startHandIdx,
      });
    }
  }

  return placements;
}

export function generateBoard({
  tileCount = 19,
  shapeId = null,
  removeDeserts = false,
  players = 4,
  settlementsPerPlayer = 2,
} = {}) {
  const effectiveTileCount = shapeId !== null ? Number(shapeId) : Number(tileCount);
  const spec = computeBoardSpec(effectiveTileCount, removeDeserts);
  const topo = buildTopology(spec.shapeId);
  const rawNumbers = buildNumberPool(spec.resourceCount);

  let bestBoard = null;
  let bestScore = -Infinity;

  const budgetMs = 45;
  const t0 = performance.now();
  let evaluated = 0;

  while (evaluated < 95 && (performance.now() - t0 < budgetMs || bestBoard === null)) {
    const terrains = generateValidTerrains(topo, spec);
    let numbers = placeAndScoreNumbers(topo, terrains, rawNumbers, true);
    if (!numbers) {
      numbers = placeAndScoreNumbers(topo, terrains, rawNumbers, false);
    }
    if (!numbers) {
      evaluated++;
      continue;
    }

    const sc = evaluateCompleteBoard(topo, terrains, numbers);
    evaluated++;
    if (sc > bestScore || bestBoard === null) {
      bestScore = sc;
      bestBoard = { terrains, numbers };
    }
  }

  // Absolute safety fallback if tight constraints prevented any solution
  if (!bestBoard) {
    const terrains = generateValidTerrains(topo, spec);
    const numbers = new Array(topo.hexes.length).fill(0);
    const nums = shuffle(rawNumbers);
    let ni = 0;
    for (let i = 0; i < terrains.length; i++) {
      if (!isNonResource(terrains[i])) numbers[i] = nums[ni++] || 4;
    }
    bestBoard = { terrains, numbers };
  }

  const settlements = placeFairSettlements(
    topo,
    bestBoard.terrains,
    bestBoard.numbers,
    players,
    settlementsPerPlayer
  );

  return {
    topo,
    spec,
    terrains: bestBoard.terrains,
    numbers: bestBoard.numbers,
    settlements,
    players,
    settlementsPerPlayer,
    shapeId: spec.shapeId,
  };
}
