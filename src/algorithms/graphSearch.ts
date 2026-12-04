import type { GridNode, GridStep, MapPreset } from '../types/visualizer';

export function generateGraphGrid(
  rows: number,
  cols: number,
  wallDensity: number,
  includeWeights: boolean,
  preset: MapPreset = 'random'
): {
  grid: GridNode[][];
  start: { row: number; col: number };
  target: { row: number; col: number };
} {
  if (preset === 'maze') {
    return generateMazeGrid(rows, cols);
  }
  if (preset === 'bottleneck') {
    return generateBottleneckGrid(rows, cols, includeWeights);
  }

  const start = { row: Math.floor(rows / 2), col: Math.max(2, Math.floor(cols * 0.12)) };
  const target = { row: Math.floor(rows / 2), col: Math.min(cols - 3, Math.floor(cols * 0.88)) };

  const grid: GridNode[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      if (r === start.row && c === start.col) {
        return { row: r, col: c, type: 'start', weight: 1 };
      }
      if (r === target.row && c === target.col) {
        return { row: r, col: c, type: 'target', weight: 1 };
      }

      const nearStart = Math.abs(r - start.row) <= 1 && Math.abs(c - start.col) <= 1;
      const nearTarget = Math.abs(r - target.row) <= 1 && Math.abs(c - target.col) <= 1;

      if (!nearStart && !nearTarget && Math.random() < wallDensity) {
        return { row: r, col: c, type: 'wall', weight: Infinity };
      }

      if (includeWeights && Math.random() < 0.25) {
        return { row: r, col: c, type: 'weight', weight: 5 };
      }

      return { row: r, col: c, type: 'empty', weight: 1 };
    })
  );

  return { grid, start, target };
}

function generateMazeGrid(rows: number, cols: number) {
  const grid: GridNode[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r,
      col: c,
      type: 'wall',
      weight: Infinity,
    }))
  );

  const visited = new Set<string>();
  function carve(r: number, c: number) {
    visited.add(`${r},${c}`);
    grid[r][c].type = 'empty';
    grid[r][c].weight = 1;

    const dirs = [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
    ].sort(() => Math.random() - 0.5);

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        nr > 0 &&
        nr < rows - 1 &&
        nc > 0 &&
        nc < cols - 1 &&
        !visited.has(`${nr},${nc}`)
      ) {
        grid[r + dr / 2][c + dc / 2].type = 'empty';
        grid[r + dr / 2][c + dc / 2].weight = 1;
        carve(nr, nc);
      }
    }
  }

  carve(1, 1);

  const start = { row: 1, col: 1 };
  const endR = rows % 2 === 0 ? rows - 3 : rows - 2;
  const endC = cols % 2 === 0 ? cols - 3 : cols - 2;
  const target = { row: Math.max(1, endR), col: Math.max(1, endC) };

  grid[start.row][start.col] = { row: start.row, col: start.col, type: 'start', weight: 1 };
  grid[target.row][target.col] = { row: target.row, col: target.col, type: 'target', weight: 1 };

  return { grid, start, target };
}

function generateBottleneckGrid(rows: number, cols: number, includeWeights: boolean) {
  const start = { row: Math.floor(rows / 2), col: Math.max(2, Math.floor(cols * 0.15)) };
  const target = { row: Math.floor(rows / 2), col: Math.min(cols - 3, Math.floor(cols * 0.85)) };

  const grid: GridNode[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r,
      col: c,
      type: 'empty',
      weight: 1,
    }))
  );

  // Build a U-shaped concave trap wall facing Start (great test for Beam Search vs A*)
  const wallCol = Math.floor(cols * 0.55);
  const topR = Math.max(2, Math.floor(rows * 0.2));
  const botR = Math.min(rows - 3, Math.floor(rows * 0.8));
  const armLen = Math.max(3, Math.floor(cols * 0.18));

  for (let r = topR; r <= botR; r++) {
    grid[r][wallCol] = { row: r, col: wallCol, type: 'wall', weight: Infinity };
  }
  for (let c = wallCol - armLen; c <= wallCol; c++) {
    grid[topR][c] = { row: topR, col: c, type: 'wall', weight: Infinity };
    grid[botR][c] = { row: botR, col: c, type: 'wall', weight: Infinity };
  }

  if (includeWeights) {
    for (let r = 1; r < topR; r++) {
      for (let c = wallCol - 2; c <= wallCol + 2; c++) {
        if (grid[r][c].type === 'empty') {
          grid[r][c] = { row: r, col: c, type: 'weight', weight: 5 };
        }
      }
    }
  }

  grid[start.row][start.col] = { row: start.row, col: start.col, type: 'start', weight: 1 };
  grid[target.row][target.col] = { row: target.row, col: target.col, type: 'target', weight: 1 };

  return { grid, start, target };
}

const keyOf = (r: number, c: number) => `${r},${c}`;

function getNeighbors(grid: GridNode[][], r: number, c: number): GridNode[] {
  const dirs = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1],
  ];
  const neighbors: GridNode[] = [];
  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    if (
      nr >= 0 &&
      nr < grid.length &&
      nc >= 0 &&
      nc < grid[0].length &&
      grid[nr][nc].type !== 'wall'
    ) {
      neighbors.push(grid[nr][nc]);
    }
  }
  return neighbors;
}

function manhattan(r1: number, c1: number, r2: number, c2: number): number {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2);
}

function reconstructPath(
  cameFrom: Map<string, string>,
  targetKey: string,
  grid: GridNode[][]
): { path: string[]; cost: number } {
  const path: string[] = [];
  let curr: string | undefined = targetKey;
  let cost = 0;

  while (curr) {
    path.unshift(curr);
    const [r, c] = curr.split(',').map(Number);
    if (grid[r][c].type !== 'start') {
      cost += grid[r][c].weight;
    }
    curr = cameFrom.get(curr);
  }
  return { path, cost };
}

export function generateBFSSteps(
  grid: GridNode[][],
  start: { row: number; col: number },
  target: { row: number; col: number }
): GridStep[] {
  const steps: GridStep[] = [];
  const startKey = keyOf(start.row, start.col);
  const targetKey = keyOf(target.row, target.col);

  const queue: GridNode[] = [grid[start.row][start.col]];
  const visited = new Set<string>([startKey]);
  const cameFrom = new Map<string, string>();

  steps.push({
    visited: [startKey],
    frontier: [startKey],
    path: [],
    current: startKey,
    description: 'Initialized BFS Queue at Start node. Explores layer-by-layer.',
    activeLine: 0,
    nodesExplored: 1,
    pathCost: 0,
  });

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const currKey = keyOf(curr.row, curr.col);

    if (currKey === targetKey) {
      const { path, cost } = reconstructPath(cameFrom, targetKey, grid);
      steps.push({
        visited: Array.from(visited),
        frontier: [],
        path,
        current: targetKey,
        description: `Target reached! Path length: ${path.length - 1} steps (Total cost: ${cost}).`,
        activeLine: 3,
        nodesExplored: visited.size,
        pathCost: cost,
      });
      return steps;
    }

    for (const next of getNeighbors(grid, curr.row, curr.col)) {
      const nextKey = keyOf(next.row, next.col);
      if (!visited.has(nextKey)) {
        visited.add(nextKey);
        cameFrom.set(nextKey, currKey);
        queue.push(next);
      }
    }

    steps.push({
      visited: Array.from(visited),
      frontier: queue.map((n) => keyOf(n.row, n.col)),
      path: [],
      current: currKey,
      description: `Exploring (${curr.row}, ${curr.col}) • Queue size: ${queue.length}`,
      activeLine: 5,
      nodesExplored: visited.size,
      pathCost: 0,
    });
  }

  steps.push({
    visited: Array.from(visited),
    frontier: [],
    path: [],
    current: null,
    description: 'BFS queue exhausted — Target is unreachable due to walls.',
    activeLine: -1,
    nodesExplored: visited.size,
    pathCost: 0,
  });
  return steps;
}

export function generateDFSSteps(
  grid: GridNode[][],
  start: { row: number; col: number },
  target: { row: number; col: number }
): GridStep[] {
  const steps: GridStep[] = [];
  const startKey = keyOf(start.row, start.col);
  const targetKey = keyOf(target.row, target.col);

  const stack: GridNode[] = [grid[start.row][start.col]];
  const visited = new Set<string>();
  const cameFrom = new Map<string, string>();

  steps.push({
    visited: [],
    frontier: [startKey],
    path: [],
    current: startKey,
    description: 'Initialized DFS Stack at Start node. Dives deep before backtracking.',
    activeLine: 0,
    nodesExplored: 0,
    pathCost: 0,
  });

  while (stack.length > 0) {
    const curr = stack.pop()!;
    const currKey = keyOf(curr.row, curr.col);

    if (visited.has(currKey)) continue;
    visited.add(currKey);

    if (currKey === targetKey) {
      const { path, cost } = reconstructPath(cameFrom, targetKey, grid);
      steps.push({
        visited: Array.from(visited),
        frontier: [],
        path,
        current: targetKey,
        description: `Target reached via DFS! Path length: ${path.length - 1} steps (Cost: ${cost}).`,
        activeLine: 3,
        nodesExplored: visited.size,
        pathCost: cost,
      });
      return steps;
    }

    for (const next of getNeighbors(grid, curr.row, curr.col)) {
      const nextKey = keyOf(next.row, next.col);
      if (!visited.has(nextKey)) {
        cameFrom.set(nextKey, currKey);
        stack.push(next);
      }
    }

    steps.push({
      visited: Array.from(visited),
      frontier: stack.map((n) => keyOf(n.row, n.col)),
      path: [],
      current: currKey,
      description: `Popped (${curr.row}, ${curr.col}) from stack • Stack depth: ${stack.length}`,
      activeLine: 5,
      nodesExplored: visited.size,
      pathCost: 0,
    });
  }

  steps.push({
    visited: Array.from(visited),
    frontier: [],
    path: [],
    current: null,
    description: 'DFS stack exhausted — Target is unreachable.',
    activeLine: -1,
    nodesExplored: visited.size,
    pathCost: 0,
  });
  return steps;
}

export function generateDijkstraSteps(
  grid: GridNode[][],
  start: { row: number; col: number },
  target: { row: number; col: number }
): GridStep[] {
  const steps: GridStep[] = [];
  const startKey = keyOf(start.row, start.col);
  const targetKey = keyOf(target.row, target.col);

  const dist = new Map<string, number>([[startKey, 0]]);
  const cameFrom = new Map<string, string>();
  const visited = new Set<string>();
  const pq: { node: GridNode; cost: number }[] = [{ node: grid[start.row][start.col], cost: 0 }];

  const snapshotMetrics = () => {
    const out: Record<string, { g: number }> = {};
    dist.forEach((v, k) => {
      out[k] = { g: v };
    });
    return out;
  };

  steps.push({
    visited: [],
    frontier: [startKey],
    path: [],
    current: startKey,
    description: "Initialized Dijkstra's Priority Queue with dist[start] = 0.",
    activeLine: 0,
    nodesExplored: 0,
    pathCost: 0,
    cellMetrics: snapshotMetrics(),
  });

  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost);
    const { node: curr, cost: currCost } = pq.shift()!;
    const currKey = keyOf(curr.row, curr.col);

    if (visited.has(currKey)) continue;
    visited.add(currKey);

    if (currKey === targetKey) {
      const { path, cost } = reconstructPath(cameFrom, targetKey, grid);
      steps.push({
        visited: Array.from(visited),
        frontier: [],
        path,
        current: targetKey,
        description: `Optimal weighted path found! Total path cost: ${cost} (${path.length - 1} steps).`,
        activeLine: 3,
        nodesExplored: visited.size,
        pathCost: cost,
        cellMetrics: snapshotMetrics(),
      });
      return steps;
    }

    for (const next of getNeighbors(grid, curr.row, curr.col)) {
      const nextKey = keyOf(next.row, next.col);
      if (visited.has(nextKey)) continue;
      const newCost = currCost + next.weight;
      if (newCost < (dist.get(nextKey) ?? Infinity)) {
        dist.set(nextKey, newCost);
        cameFrom.set(nextKey, currKey);
        pq.push({ node: next, cost: newCost });
      }
    }

    steps.push({
      visited: Array.from(visited),
      frontier: pq.map((item) => keyOf(item.node.row, item.node.col)),
      path: [],
      current: currKey,
      description: `Settled (${curr.row}, ${curr.col}) with cost ${currCost} • Frontier: ${pq.length}`,
      activeLine: 5,
      nodesExplored: visited.size,
      pathCost: currCost,
      cellMetrics: snapshotMetrics(),
    });
  }

  steps.push({
    visited: Array.from(visited),
    frontier: [],
    path: [],
    current: null,
    description: 'Dijkstra finished — Target is unreachable.',
    activeLine: -1,
    nodesExplored: visited.size,
    pathCost: 0,
    cellMetrics: snapshotMetrics(),
  });
  return steps;
}

export function generateAStarSteps(
  grid: GridNode[][],
  start: { row: number; col: number },
  target: { row: number; col: number }
): GridStep[] {
  const steps: GridStep[] = [];
  const startKey = keyOf(start.row, start.col);
  const targetKey = keyOf(target.row, target.col);

  const gScore = new Map<string, number>([[startKey, 0]]);
  const cameFrom = new Map<string, string>();
  const closedSet = new Set<string>();
  const openSet: { node: GridNode; f: number }[] = [
    {
      node: grid[start.row][start.col],
      f: manhattan(start.row, start.col, target.row, target.col),
    },
  ];

  const snapshotMetrics = () => {
    const out: Record<string, { g: number; h: number }> = {};
    gScore.forEach((g, k) => {
      const [r, c] = k.split(',').map(Number);
      out[k] = { g, h: manhattan(r, c, target.row, target.col) };
    });
    return out;
  };

  steps.push({
    visited: [],
    frontier: [startKey],
    path: [],
    current: startKey,
    description: 'Initialized A* with f(n) = g(n) + Manhattan Heuristic h(n).',
    activeLine: 0,
    nodesExplored: 0,
    pathCost: 0,
    cellMetrics: snapshotMetrics(),
  });

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f);
    const { node: curr } = openSet.shift()!;
    const currKey = keyOf(curr.row, curr.col);

    if (closedSet.has(currKey)) continue;
    closedSet.add(currKey);

    if (currKey === targetKey) {
      const { path, cost } = reconstructPath(cameFrom, targetKey, grid);
      steps.push({
        visited: Array.from(closedSet),
        frontier: [],
        path,
        current: targetKey,
        description: `A* found optimal path! Cost: ${cost} • Explored only ${closedSet.size} nodes.`,
        activeLine: 3,
        nodesExplored: closedSet.size,
        pathCost: cost,
        cellMetrics: snapshotMetrics(),
      });
      return steps;
    }

    const currentG = gScore.get(currKey) ?? Infinity;
    for (const next of getNeighbors(grid, curr.row, curr.col)) {
      const nextKey = keyOf(next.row, next.col);
      if (closedSet.has(nextKey)) continue;

      const tentativeG = currentG + next.weight;
      if (tentativeG < (gScore.get(nextKey) ?? Infinity)) {
        cameFrom.set(nextKey, currKey);
        gScore.set(nextKey, tentativeG);
        const h = manhattan(next.row, next.col, target.row, target.col);
        openSet.push({ node: next, f: tentativeG + h });
      }
    }

    steps.push({
      visited: Array.from(closedSet),
      frontier: openSet.map((item) => keyOf(item.node.row, item.node.col)),
      path: [],
      current: currKey,
      description: `Expanding (${curr.row}, ${curr.col}) [g=${currentG}, h=${manhattan(curr.row, curr.col, target.row, target.col)}]`,
      activeLine: 5,
      nodesExplored: closedSet.size,
      pathCost: currentG,
      cellMetrics: snapshotMetrics(),
    });
  }

  steps.push({
    visited: Array.from(closedSet),
    frontier: [],
    path: [],
    current: null,
    description: 'A* OpenSet empty — Target is unreachable.',
    activeLine: -1,
    nodesExplored: closedSet.size,
    pathCost: 0,
    cellMetrics: snapshotMetrics(),
  });
  return steps;
}

export function generateBeamSearchSteps(
  grid: GridNode[][],
  start: { row: number; col: number },
  target: { row: number; col: number },
  beamWidth = 4
): GridStep[] {
  const steps: GridStep[] = [];
  const startKey = keyOf(start.row, start.col);
  const targetKey = keyOf(target.row, target.col);

  let beam: GridNode[] = [grid[start.row][start.col]];
  const visited = new Set<string>([startKey]);
  const cameFrom = new Map<string, string>();

  steps.push({
    visited: [startKey],
    frontier: [startKey],
    path: [],
    current: startKey,
    description: `Initialized Beam Search (Beam Width W = ${beamWidth}). Keeps top ${beamWidth} heuristic candidates per level.`,
    activeLine: 0,
    nodesExplored: 1,
    pathCost: 0,
  });

  while (beam.length > 0) {
    const candidateMap = new Map<string, GridNode>();

    for (const curr of beam) {
      const currKey = keyOf(curr.row, curr.col);
      for (const next of getNeighbors(grid, curr.row, curr.col)) {
        const nextKey = keyOf(next.row, next.col);
        if (!visited.has(nextKey) && !candidateMap.has(nextKey)) {
          visited.add(nextKey);
          cameFrom.set(nextKey, currKey);
          candidateMap.set(nextKey, next);

          if (nextKey === targetKey) {
            const { path, cost } = reconstructPath(cameFrom, targetKey, grid);
            steps.push({
              visited: Array.from(visited),
              frontier: [],
              path,
              current: targetKey,
              description: `Beam Search (W=${beamWidth}) reached target! Path cost: ${cost} • Nodes explored: ${visited.size}`,
              activeLine: 3,
              nodesExplored: visited.size,
              pathCost: cost,
            });
            return steps;
          }
        }
      }
    }

    const candidates = Array.from(candidateMap.values());
    candidates.sort(
      (a, b) =>
        manhattan(a.row, a.col, target.row, target.col) -
        manhattan(b.row, b.col, target.row, target.col)
    );

    beam = candidates.slice(0, beamWidth);

    if (beam.length > 0) {
      const best = beam[0];
      steps.push({
        visited: Array.from(visited),
        frontier: beam.map((n) => keyOf(n.row, n.col)),
        path: [],
        current: keyOf(best.row, best.col),
        description: `Kept top ${beam.length} of ${candidates.length} candidates (Pruned ${Math.max(0, candidates.length - beam.length)}).`,
        activeLine: 5,
        nodesExplored: visited.size,
        pathCost: 0,
      });
    }
  }

  steps.push({
    visited: Array.from(visited),
    frontier: [],
    path: [],
    current: null,
    description: `Beam (W=${beamWidth}) hit a dead end! Try increasing Beam Width or reducing walls.`,
    activeLine: -1,
    nodesExplored: visited.size,
    pathCost: 0,
  });
  return steps;
}

export function generateBidirectionalBFSSteps(
  grid: GridNode[][],
  start: { row: number; col: number },
  target: { row: number; col: number }
): GridStep[] {
  const steps: GridStep[] = [];
  const startKey = keyOf(start.row, start.col);
  const targetKey = keyOf(target.row, target.col);

  const qStart: GridNode[] = [grid[start.row][start.col]];
  const qTarget: GridNode[] = [grid[target.row][target.col]];

  const visitedStart = new Set<string>([startKey]);
  const visitedTarget = new Set<string>([targetKey]);

  const parentStart = new Map<string, string>();
  const parentTarget = new Map<string, string>();

  function buildMeetingPath(meetKey: string): { path: string[]; cost: number } {
    const pathFromStart: string[] = [];
    let curr: string | undefined = meetKey;
    while (curr) {
      pathFromStart.unshift(curr);
      curr = parentStart.get(curr);
    }

    const pathToTarget: string[] = [];
    curr = parentTarget.get(meetKey);
    while (curr) {
      pathToTarget.push(curr);
      curr = parentTarget.get(curr);
    }

    const fullPath = [...pathFromStart, ...pathToTarget];
    let cost = 0;
    for (const k of fullPath) {
      const [r, c] = k.split(',').map(Number);
      if (grid[r][c].type !== 'start') cost += grid[r][c].weight;
    }
    return { path: fullPath, cost };
  }

  steps.push({
    visited: [startKey, targetKey],
    frontier: [startKey, targetKey],
    path: [],
    current: startKey,
    description: 'Initialized Bidirectional BFS from both Start and Target simultaneously.',
    activeLine: 0,
    nodesExplored: 2,
    pathCost: 0,
  });

  while (qStart.length > 0 && qTarget.length > 0) {
    const currS = qStart.shift()!;
    const currSKey = keyOf(currS.row, currS.col);

    for (const next of getNeighbors(grid, currS.row, currS.col)) {
      const nextKey = keyOf(next.row, next.col);
      if (!visitedStart.has(nextKey)) {
        visitedStart.add(nextKey);
        parentStart.set(nextKey, currSKey);
        qStart.push(next);

        if (visitedTarget.has(nextKey)) {
          const { path, cost } = buildMeetingPath(nextKey);
          steps.push({
            visited: Array.from(new Set([...visitedStart, ...visitedTarget])),
            frontier: [],
            path,
            current: nextKey,
            description: `Frontiers met at (${next.row}, ${next.col})! Shortest path: ${path.length - 1} steps.`,
            activeLine: 3,
            nodesExplored: visitedStart.size + visitedTarget.size,
            pathCost: cost,
          });
          return steps;
        }
      }
    }

    const currT = qTarget.shift()!;
    const currTKey = keyOf(currT.row, currT.col);

    for (const next of getNeighbors(grid, currT.row, currT.col)) {
      const nextKey = keyOf(next.row, next.col);
      if (!visitedTarget.has(nextKey)) {
        visitedTarget.add(nextKey);
        parentTarget.set(nextKey, currTKey);
        qTarget.push(next);

        if (visitedStart.has(nextKey)) {
          const { path, cost } = buildMeetingPath(nextKey);
          steps.push({
            visited: Array.from(new Set([...visitedStart, ...visitedTarget])),
            frontier: [],
            path,
            current: nextKey,
            description: `Frontiers met at (${next.row}, ${next.col})! Shortest path: ${path.length - 1} steps.`,
            activeLine: 5,
            nodesExplored: visitedStart.size + visitedTarget.size,
            pathCost: cost,
          });
          return steps;
        }
      }
    }

    steps.push({
      visited: Array.from(new Set([...visitedStart, ...visitedTarget])),
      frontier: [
        ...qStart.map((n) => keyOf(n.row, n.col)),
        ...qTarget.map((n) => keyOf(n.row, n.col)),
      ],
      path: [],
      current: currSKey,
      description: `Start wave: ${visitedStart.size} explored • Target wave: ${visitedTarget.size} explored`,
      activeLine: 2,
      nodesExplored: visitedStart.size + visitedTarget.size,
      pathCost: 0,
    });
  }

  steps.push({
    visited: Array.from(new Set([...visitedStart, ...visitedTarget])),
    frontier: [],
    path: [],
    current: null,
    description: 'Bidirectional BFS exhausted — Target is unreachable.',
    activeLine: -1,
    nodesExplored: visitedStart.size + visitedTarget.size,
    pathCost: 0,
  });

  return steps;
}