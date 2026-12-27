// Catan 6th-Edition Fair Board & Starting Position Generator

export const HEX_R = 100;
const SQRT3 = Math.sqrt(3);

export const PIPS = {
  2: 1, 3: 2, 4: 3, 5: 4, 6: 5,
  8: 5, 9: 4, 10: 3, 11: 2, 12: 1,
};

export const RESOURCES = ['forest', 'hills', 'pasture', 'fields', 'mountains'];

// Official 2025 6th-Edition player colors (Purple replaced Brown in 6th Ed)
export const PLAYER_COLORS = [
  { id: 'red',    name: 'Red',    fill: '#d82939', top: '#ee4858', side: '#9e1925', stroke: '#231718' },
  { id: 'blue',   name: 'Blue',   fill: '#2c63b8', top: '#4a83da', side: '#1b4180', stroke: '#16202e' },
  { id: 'orange', name: 'Orange', fill: '#e87420', top: '#fa9446', side: '#b2510d', stroke: '#29190e' },
  { id: 'white',  name: 'White',  fill: '#efeae0', top: '#ffffff', side: '#c6beae', stroke: '#231f1a' },
  { id: 'green',  name: 'Green',  fill: '#2c8644', top: '#46a860', side: '#1b5c2c', stroke: '#132618' },
  { id: 'purple', name: 'Purple', fill: '#7d3794', top: '#9f55b8', side: '#552068', stroke: '#221129' },
];

// All 5 closed shapes physically buildable with the 6 Base + 4 Expansion 6th-Ed sea frame pieces
export const SHAPES = {
  '19': {
    id: '19',
    name: '19 Hexes (3-3-3-3-3-3)',
    short: '19',
    sides: [3, 3, 3, 3, 3, 3],
    bounds: { qMin: -2, qMax: 2, rMin: -2, rMax: 2, uMin: -2, uMax: 2 },
    getTiles: () => ({
      forest: 4, pasture: 4, fields: 4, hills: 3, mountains: 3, desert: 1,
    }),
    getNumbers: () => [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12],
  },
  '24': {
    id: '24',
    name: '24 Hexes (4-3-3-4-3-3)',
    short: '24',
    sides: [4, 3, 3, 4, 3, 3],
    bounds: { qMin: -2, qMax: 3, rMin: -2, rMax: 2, uMin: -2, uMax: 3 },
    getTiles: () => ({
      forest: 5, pasture: 5, fields: 5, hills: 4, mountains: 4, desert: 1,
    }),
    getNumbers: () => [
      2, 3, 3, 4, 4, 4, 5, 5, 6, 6, 6, 8, 8, 8, 9, 9, 10, 10, 10, 11, 11, 12,
      Math.random() < 0.5 ? 5 : 9,
    ],
  },
  '27': {
    id: '27',
    name: '27 Hexes (4-3-4-3-4-3)',
    short: '27',
    sides: [4, 3, 4, 3, 4, 3],
    bounds: { qMin: -2, qMax: 3, rMin: -2, rMax: 3, uMin: -2, uMax: 3 },
    getTiles: () => ({
      forest: 5, pasture: 5, fields: 5, hills: 5, mountains: 5, desert: 2,
    }),
    getNumbers: () => [
      2, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 12,
      Math.random() < 0.5 ? 3 : 11,
    ],
  },
  '29': {
    id: '29',
    name: '29 Hexes (5-3-3-5-3-3)',
    short: '29',
    sides: [5, 3, 3, 5, 3, 3],
    bounds: { qMin: -2, qMax: 4, rMin: -2, rMax: 2, uMin: -2, uMax: 4 },
    getTiles: () => {
      const extraPasture = Math.random() < 0.5;
      return {
        forest: 6,
        pasture: extraPasture ? 6 : 5,
        fields: extraPasture ? 5 : 6,
        hills: 5,
        mountains: 5,
        desert: 2,
      };
    },
    getNumbers: () => {
      const dropTwo = Math.random() < 0.5;
      return [
        ...(dropTwo ? [2] : [2, 2]),
        3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6,
        8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 11,
        ...(dropTwo ? [12, 12] : [12]),
      ];
    },
  },
  '30': {
    id: '30',
    name: '30 Hexes (4-4-3-4-4-3)',
    short: '30',
    sides: [4, 4, 3, 4, 4, 3],
    bounds: { qMin: -2, qMax: 3, rMin: -3, rMax: 2, uMin: -3, uMax: 3 },
    getTiles: () => ({
      forest: 6, pasture: 6, fields: 6, hills: 5, mountains: 5, desert: 2,
    }),
    getNumbers: () => [
      2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6,
      8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12,
    ],
  },
};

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
    // Outward normal pointing from hex center perpendicular to coastal edge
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
    // Seam at the start of Base Piece (side)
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

  // Identify all 3-hex interior triangles (vertices touching 3 land hexes)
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
  };
}

// Check user's terrain rules:
// 1. Never a triangle of 3 of the same resource (and cap max connected same-resource cluster <= 3)
// 2. Same resource can touch, as long as there is at least some on the other end of the map
// 3. Multiple deserts never touch and stay spread apart
function validateAndScoreTerrains(topo, terrains) {
  const { hexes, triangles, boardDiameter } = topo;

  // Rule 1: Never a triangle of 3 of the same terrain
  for (const [a, b, c] of triangles) {
    if (terrains[a] === terrains[b] && terrains[b] === terrains[c]) {
      return null;
    }
  }

  // Check deserts separation
  const deserts = [];
  const byRes = { forest: [], hills: [], pasture: [], fields: [], mountains: [] };
  for (let i = 0; i < terrains.length; i++) {
    const t = terrains[i];
    if (t === 'desert') deserts.push(i);
    else byRes[t].push(i);
  }

  if (deserts.length >= 2) {
    for (let i = 0; i < deserts.length; i++) {
      for (let j = i + 1; j < deserts.length; j++) {
        const a = deserts[i];
        const b = deserts[j];
        if (hexes[a].neighbors.includes(b)) return null;
        const dist = Math.hypot(hexes[a].x - hexes[b].x, hexes[a].y - hexes[b].y);
        if (dist < 0.42 * boardDiameter) return null;
      }
    }
  }

  // Connected component size check (allow pairs of 2 freely, allow rare bent 3, ban 4+)
  const visited = new Uint8Array(terrains.length);
  let cluster3Penalty = 0;
  for (let i = 0; i < terrains.length; i++) {
    if (visited[i] || terrains[i] === 'desert') continue;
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
    if (size > 3) return null;
    if (size === 3) cluster3Penalty += 8;
  }

  // Rule 2: Every resource must span to the other end of the map
  let spreadScore = 0;
  for (const res of RESOURCES) {
    const idxs = byRes[res];
    // Find tile farthest from board center (0,0)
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

    // Must reach across at least 55% of board diameter and have a tile in the opposite hemisphere
    if (maxSpan < 0.55 * boardDiameter) return null;
    if (farNorm2 > 1e-3 && minDot > -0.15 * farNorm2) return null;

    spreadScore += (maxSpan / boardDiameter) * 10;
  }

  return spreadScore - cluster3Penalty;
}

function generateValidTerrains(topo) {
  const counts = topo.shape.getTiles();
  const pool = [];
  for (const [type, count] of Object.entries(counts)) {
    for (let i = 0; i < count; i++) pool.push(type);
  }

  let best = null;
  let bestScore = -Infinity;
  // Generate several valid layouts and keep well-spread ones
  for (let attempt = 0; attempt < 600; attempt++) {
    const candidate = shuffle(pool);
    const sc = validateAndScoreTerrains(topo, candidate);
    if (sc !== null) {
      if (sc > bestScore) {
        bestScore = sc;
        best = candidate;
      }
      if (attempt >= 45 && best !== null) break;
    }
  }
  return best || shuffle(pool);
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

  // Sort numbers so tightest constraints (6, 8, 2, 12) are placed first with biased domain ordering
  const nonDesertHexes = [];
  for (let i = 0; i < hexes.length; i++) {
    if (terrains[i] !== 'desert') nonDesertHexes.push(i);
  }

  // Build token list prioritized by constraint tightness: 6/8 first, then 2/12, then 5/9, then 3/11, then 4/10
  const priority = (n) => {
    if (n === 6 || n === 8) return 0;
    if (n === 2 || n === 12) return 1;
    if (n === 5 || n === 9) return 2;
    if (n === 3 || n === 11) return 3;
    return 4;
  };
  const tokens = shuffle(rawNumbers).sort((a, b) => priority(a) - priority(b));

  const numbers = new Int8Array(hexes.length); // 0 = desert / unassigned

  // Weighted shuffle of candidate hex slots so high numbers favor Hills (Brick) & Forest (Wood),
  // and low numbers (2, 12, 3, 11) favor Pasture/Fields/Mountains instead of Brick/Wood
  const orderHexSlotsForToken = (tok) => {
    const p = PIPS[tok];
    const scored = [];
    for (const hIdx of nonDesertHexes) {
      if (numbers[hIdx] !== 0) continue;
      const t = terrains[hIdx];
      let w = Math.random() * 2.8;
      if (p >= 4) {
        // High probability (6, 8, 5, 9): bias toward Brick & Wood!
        if (t === 'hills') w += p === 5 ? 1.85 : 1.35;
        else if (t === 'forest') w += p === 5 ? 1.55 : 1.15;
        else w += 0.65;
      } else if (p <= 2) {
        // Low probability (2, 12, 3, 11): steer away from Brick & Wood
        if (t === 'hills') w -= 1.35;
        else if (t === 'forest') w -= 1.1;
        else w += 0.65;
      }
      scored.push({ hIdx, w });
    }
    scored.sort((a, b) => b.w - a.w);
    return scored.map((s) => s.hIdx);
  };

  const canPlace = (hIdx, tok) => {
    const isRed = tok === 6 || tok === 8;
    const isVeryLow = tok === 2 || tok === 12;
    const isLow = isVeryLow || tok === 3 || tok === 11;

    if (isRed && ownPortHex[hIdx]) return false;

    for (const nb of hexes[hIdx].neighbors) {
      const nbTok = numbers[nb];
      if (nbTok === 0) continue;
      // Never put identical numbers next to each other
      if (nbTok === tok) return false;
      // Never put high numbers (6 or 8) next to each other
      if (isRed && (nbTok === 6 || nbTok === 8)) return false;
      // Never put low numbers (2 or 12) next to each other
      if (isVeryLow && (nbTok === 2 || nbTok === 12)) return false;
      // In strict mode, also keep 2/12 off 3/11 so low-number dead zones never form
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

  const solve = (idx) => {
    if (idx === tokens.length) return true;
    const tok = tokens[idx];
    const candidates = orderHexSlotsForToken(tok);
    for (const hIdx of candidates) {
      if (canPlace(hIdx, tok)) {
        numbers[hIdx] = tok;
        if (solve(idx + 1)) return true;
        numbers[hIdx] = 0;
        if (++backtracks > maxBacktracks) return false;
      }
    }
    return false;
  };

  if (!solve(0)) return null;
  return Array.from(numbers);
}

function evaluateCompleteBoard(topo, terrains, numbers) {
  const { hexes, vertices } = topo;
  const pipSums = { forest: 0, hills: 0, pasture: 0, fields: 0, mountains: 0 };
  const tileCounts = { forest: 0, hills: 0, pasture: 0, fields: 0, mountains: 0 };
  const maxPipOnRes = { forest: 0, hills: 0, pasture: 0, fields: 0, mountains: 0 };

  let lowNextToDesert = 0;
  let lowNextToLow = 0;

  for (let i = 0; i < hexes.length; i++) {
    const t = terrains[i];
    if (t === 'desert') continue;
    const tok = numbers[i];
    const p = PIPS[tok] || 0;
    pipSums[t] += p;
    tileCounts[t]++;
    if (p > maxPipOnRes[t]) maxPipOnRes[t] = p;

    for (const nb of hexes[i].neighbors) {
      if (terrains[nb] === 'desert' && p === 1) {
        lowNextToDesert++;
      } else if (nb > i && terrains[nb] !== 'desert') {
        const pNb = PIPS[numbers[nb]] || 0;
        if (p <= 2 && pNb <= 2) lowNextToLow++;
      }
    }
  }

  // Ensure every single resource has at least one solid producer (5, 6, 8, or 9 -> >= 4 pips)
  for (const r of RESOURCES) {
    if (maxPipOnRes[r] < 4) return -1e9;
  }

  const avgHills = pipSums.hills / tileCounts.hills;
  const avgForest = pipSums.forest / tileCounts.forest;
  const avgOre = pipSums.mountains / tileCounts.mountains;
  const avgWheat = pipSums.fields / tileCounts.fields;
  const avgSheep = pipSums.pasture / tileCounts.pasture;

  let score = 0;

  // Reward strong Brick & Wood probability bias (fast road/settlement expansion!)
  score += Math.min(4.25, avgHills) * 14 + Math.min(4.05, avgForest) * 12;
  if (maxPipOnRes.hills === 5) score += 12;
  if (maxPipOnRes.forest === 5) score += 12;

  // Keep Ore, Wheat, Sheep healthy & balanced relative to each other (not starved)
  for (const avgOther of [avgOre, avgWheat, avgSheep]) {
    if (avgOther < 2.45) score -= (2.45 - avgOther) * 55;
    if (avgOther > avgHills + 0.2) score -= (avgOther - avgHills) * 16;
    if (avgOther > avgForest + 0.2) score -= (avgOther - avgForest) * 14;
  }
  const otherSpread = Math.max(avgOre, avgWheat, avgSheep) - Math.min(avgOre, avgWheat, avgSheep);
  score -= otherSpread * 14;

  // Penalize low numbers next to desert or other low numbers
  score -= lowNextToDesert * 10;
  score -= lowNextToLow * 12;

  // Evaluate 3-hex intersection pip distribution (avoid >12 pip mega-spots and <5 pip dead spots)
  const triPips = [];
  for (const v of vertices) {
    if (v.hexes.length === 3) {
      let vp = 0;
      let hasDesert = false;
      for (const hIdx of v.hexes) {
        if (terrains[hIdx] === 'desert') hasDesert = true;
        else vp += PIPS[numbers[hIdx]] || 0;
      }
      triPips.push(vp);
      if (vp > 13) score -= (vp - 12) * 30;
      else if (vp === 13) score -= 14;
      if (!hasDesert && vp <= 4) score -= (5 - vp) * 18;
    }
  }

  triPips.sort((a, b) => b - a);
  if (triPips.length >= 8) {
    // Tight spread across the top 8-12 playable spots makes every player's start fair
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

  // Pre-score individual vertices
  const vMeta = vertices.map((v) => {
    let pips = 0;
    const resList = [];
    const numList = [];
    let landHexes = 0;
    for (const hIdx of v.hexes) {
      const t = terrains[hIdx];
      if (t !== 'desert') {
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
    // Strongly avoid 1-hex outer tips unless forced
    const hexCountBonus = landHexes === 3 ? 1.4 : landHexes === 2 ? 0.0 : -4.5;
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

  // Sort candidate vertices from strongest to weakest (excluding 0-pip desert tips)
  const candidates = vMeta
    .filter((m) => m.pips >= 3)
    .sort((a, b) => b.baseQuality - a.baseQuality)
    .map((m) => m.idx);

  // Build an initial Distance-Rule-legal independent set of size totalNeeded
  const findInitialSet = () => {
    for (let attempt = 0; attempt < 80; attempt++) {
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
    // Fallback across all vertices if board is extremely dense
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

  // Snake-draft order helper to initialize fair player partitions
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

  // Score a full assignment: lower loss = fairer and higher quality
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
      // Reward covering all 5 resources (like the 6th-Edition rulebook beginner setup!)
      diversityBonus += uniqueCount * 11;
      if (uniqueCount === 5) diversityBonus += 14;

      // Complementary engine pairs: Wood + Brick and Wheat + Ore
      if (resMask.forest > 0 && resMask.hills > 0) diversityBonus += 10;
      if (resMask.fields > 0 && resMask.mountains > 0) diversityBonus += 9;

      // Harbor synergy with owned production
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

    // Heavily minimize pip spread across players while keeping total spot quality & resource coverage high
    const pipInequality = (maxRaw - minRaw) * 42 + (maxEff - minEff) * 18 + varRaw * 16;
    return pipInequality + selfCrowdPenalty - diversityBonus - totalQuality * 3.4;
  };

  let bestAssignment = null;
  let bestLoss = Infinity;

  // Multi-start simulated annealing (fast: ~5-10 ms total)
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
        // Move A: Swap two settlements between two different players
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
        // Move B: Move one settlement to an unoccupied Distance-Rule-valid vertex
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

  // Choose smart roads & starting-hand highlight (6th-Edition bold outline rule) for each player
  const allOccupied = new Set(bestAssignment.flat());
  const usedRoadTargetVertices = new Set();
  const placements = [];

  for (let p = 0; p < playerCount; p++) {
    const color = PLAYER_COLORS[p % PLAYER_COLORS.length];
    const spots = bestAssignment[p];

    // Pick which settlement yields the starting resource cards (Rulebook Step 5: 3-hex diverse spot, ideally with wood/brick)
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

      // Pick best outgoing road edge pointing toward open future settlement spots / harbors
      let bestEdgeIdx = v.edges[0];
      let bestRoadScore = -Infinity;

      for (const eIdx of v.edges) {
        const e = edges[eIdx];
        const uIdx = e.v1 === vIdx ? e.v2 : e.v1;
        let rScore = e.isCoast ? -1.5 : 2.0;

        if (usedRoadTargetVertices.has(uIdx)) rScore -= 8.0;

        // Inspect 2-step expansion targets w != vIdx adjacent to uIdx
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

export function generateBoard({ shapeId = '19', players = 4, settlementsPerPlayer = 2 } = {}) {
  const topo = buildTopology(shapeId);
  const rawNumbers = topo.shape.getNumbers();

  let bestBoard = null;
  let bestScore = -Infinity;

  // Multi-candidate optimization loop: evaluate dozens of valid boards in ~20ms and pick the most fun & balanced
  const budgetMs = 42;
  const t0 = performance.now();
  let evaluated = 0;

  while (evaluated < 95 && (performance.now() - t0 < budgetMs || bestBoard === null)) {
    const terrains = generateValidTerrains(topo);
    // Try strict low-number separation first, fallback to standard separation only if needed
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

  const settlements = placeFairSettlements(
    topo,
    bestBoard.terrains,
    bestBoard.numbers,
    players,
    settlementsPerPlayer
  );

  return {
    topo,
    terrains: bestBoard.terrains,
    numbers: bestBoard.numbers,
    settlements,
    players,
    settlementsPerPlayer,
    shapeId,
  };
}
