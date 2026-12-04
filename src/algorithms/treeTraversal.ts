import type { BSTNodeData, TreeStep } from '../types/visualizer';

interface InternalNode {
  id: string;
  value: number;
  left: InternalNode | null;
  right: InternalNode | null;
}

export function buildBSTFromValues(values: number[]): {
  nodes: Record<string, BSTNodeData>;
  rootId: string | null;
  edges: { from: string; to: string }[];
  width: number;
  height: number;
} {
  const unique = Array.from(new Set(values)).slice(0, 25);
  if (unique.length === 0) {
    return { nodes: {}, rootId: null, edges: [], width: 640, height: 360 };
  }

  let root: InternalNode | null = null;

  function insert(node: InternalNode | null, val: number, idx: number): InternalNode {
    if (!node) {
      return { id: `node-${idx}-${val}`, value: val, left: null, right: null };
    }
    if (val < node.value) {
      node.left = insert(node.left, val, idx);
    } else if (val > node.value) {
      node.right = insert(node.right, val, idx);
    }
    return node;
  }

  unique.forEach((val, idx) => {
    root = insert(root, val, idx);
  });

  const nodes: Record<string, BSTNodeData> = {};
  const edges: { from: string; to: string }[] = [];
  const xSpacing = 54; // Guaranteed horizontal clearance (> 38px node diameter)
  const ySpacing = 68;
  const padX = 48;
  const padY = 44;

  let inorderRank = 0;
  let maxDepth = 0;

  // Inorder traversal guarantees strictly increasing X coordinates -> ZERO node collisions
  function layoutInorder(node: InternalNode | null, depth: number) {
    if (!node) return;
    maxDepth = Math.max(maxDepth, depth);

    layoutInorder(node.left, depth + 1);

    const x = padX + inorderRank * xSpacing;
    const y = padY + depth * ySpacing;
    inorderRank++;

    nodes[node.id] = {
      id: node.id,
      value: node.value,
      leftId: node.left?.id ?? null,
      rightId: node.right?.id ?? null,
      x,
      y,
      depth,
    };

    if (node.left) edges.push({ from: node.id, to: node.left.id });
    if (node.right) edges.push({ from: node.id, to: node.right.id });

    layoutInorder(node.right, depth + 1);
  }

  layoutInorder(root, 0);

  const width = Math.max(660, padX * 2 + Math.max(0, inorderRank - 1) * xSpacing);
  const height = Math.max(360, padY * 2 + maxDepth * ySpacing);

  return {
    nodes,
    rootId: root ? (root as InternalNode).id : null,
    edges,
    width,
    height,
  };
}

export function generateInorderSteps(
  nodes: Record<string, BSTNodeData>,
  rootId: string | null
): TreeStep[] {
  const steps: TreeStep[] = [];
  const visited: string[] = [];
  const output: number[] = [];
  const stack: string[] = [];

  steps.push({
    currentNodeId: null,
    visitingPath: [],
    visitedNodeIds: [],
    outputSequence: [],
    description: 'Starting Inorder Traversal (Left → Root → Right). Produces sorted ascending output on a BST.',
    activeLine: 0,
  });

  function dfs(nodeId: string | null) {
    if (!nodeId || !nodes[nodeId]) return;
    const node = nodes[nodeId];
    stack.push(nodeId);

    steps.push({
      currentNodeId: nodeId,
      visitingPath: [...stack],
      visitedNodeIds: [...visited],
      outputSequence: [...output],
      description: `Entered ${node.value}; recursing into Left subtree.`,
      activeLine: 2,
    });

    dfs(node.leftId);

    visited.push(nodeId);
    output.push(node.value);
    steps.push({
      currentNodeId: nodeId,
      visitingPath: [...stack],
      visitedNodeIds: [...visited],
      outputSequence: [...output],
      description: `Visited ${node.value} -> appended to sorted output.`,
      activeLine: 3,
    });

    dfs(node.rightId);
    stack.pop();
  }

  dfs(rootId);

  steps.push({
    currentNodeId: null,
    visitingPath: [],
    visitedNodeIds: [...visited],
    outputSequence: [...output],
    description: `Inorder Traversal complete! Output: [${output.join(', ')}]`,
    activeLine: -1,
  });

  return steps;
}

export function generatePreorderSteps(
  nodes: Record<string, BSTNodeData>,
  rootId: string | null
): TreeStep[] {
  const steps: TreeStep[] = [];
  const visited: string[] = [];
  const output: number[] = [];
  const stack: string[] = [];

  steps.push({
    currentNodeId: null,
    visitingPath: [],
    visitedNodeIds: [],
    outputSequence: [],
    description: 'Starting Preorder Traversal (Root → Left → Right). Visits parent before children.',
    activeLine: 0,
  });

  function dfs(nodeId: string | null) {
    if (!nodeId || !nodes[nodeId]) return;
    const node = nodes[nodeId];
    stack.push(nodeId);

    visited.push(nodeId);
    output.push(node.value);
    steps.push({
      currentNodeId: nodeId,
      visitingPath: [...stack],
      visitedNodeIds: [...visited],
      outputSequence: [...output],
      description: `Visited Root ${node.value} immediately -> appended to output.`,
      activeLine: 2,
    });

    dfs(node.leftId);
    dfs(node.rightId);
    stack.pop();
  }

  dfs(rootId);

  steps.push({
    currentNodeId: null,
    visitingPath: [],
    visitedNodeIds: [...visited],
    outputSequence: [...output],
    description: `Preorder Traversal complete! Output: [${output.join(', ')}]`,
    activeLine: -1,
  });

  return steps;
}

export function generatePostorderSteps(
  nodes: Record<string, BSTNodeData>,
  rootId: string | null
): TreeStep[] {
  const steps: TreeStep[] = [];
  const visited: string[] = [];
  const output: number[] = [];
  const stack: string[] = [];

  steps.push({
    currentNodeId: null,
    visitingPath: [],
    visitedNodeIds: [],
    outputSequence: [],
    description: 'Starting Postorder Traversal (Left → Right → Root). Processes children before parent.',
    activeLine: 0,
  });

  function dfs(nodeId: string | null) {
    if (!nodeId || !nodes[nodeId]) return;
    const node = nodes[nodeId];
    stack.push(nodeId);

    steps.push({
      currentNodeId: nodeId,
      visitingPath: [...stack],
      visitedNodeIds: [...visited],
      outputSequence: [...output],
      description: `At ${node.value}; visiting Left and Right subtrees before emitting ${node.value}.`,
      activeLine: 2,
    });

    dfs(node.leftId);
    dfs(node.rightId);

    visited.push(nodeId);
    output.push(node.value);
    steps.push({
      currentNodeId: nodeId,
      visitingPath: [...stack],
      visitedNodeIds: [...visited],
      outputSequence: [...output],
      description: `Subtrees complete -> Visited ${node.value}.`,
      activeLine: 4,
    });

    stack.pop();
  }

  dfs(rootId);

  steps.push({
    currentNodeId: null,
    visitingPath: [],
    visitedNodeIds: [...visited],
    outputSequence: [...output],
    description: `Postorder Traversal complete! Output: [${output.join(', ')}]`,
    activeLine: -1,
  });

  return steps;
}

export function generateLevelOrderSteps(
  nodes: Record<string, BSTNodeData>,
  rootId: string | null
): TreeStep[] {
  const steps: TreeStep[] = [];
  if (!rootId || !nodes[rootId]) return steps;

  const visited: string[] = [];
  const output: number[] = [];
  const queue: string[] = [rootId];

  steps.push({
    currentNodeId: rootId,
    visitingPath: [rootId],
    visitedNodeIds: [],
    outputSequence: [],
    description: `Enqueued root ${nodes[rootId].value} for Level-Order BFS.`,
    activeLine: 0,
  });

  while (queue.length > 0) {
    const currId = queue.shift()!;
    const curr = nodes[currId];
    visited.push(currId);
    output.push(curr.value);

    if (curr.leftId) queue.push(curr.leftId);
    if (curr.rightId) queue.push(curr.rightId);

    steps.push({
      currentNodeId: currId,
      visitingPath: [...queue],
      visitedNodeIds: [...visited],
      outputSequence: [...output],
      description: `Dequeued & visited ${curr.value} (Depth ${curr.depth}) • Queue size: ${queue.length}`,
      activeLine: 3,
    });
  }

  steps.push({
    currentNodeId: null,
    visitingPath: [],
    visitedNodeIds: [...visited],
    outputSequence: [...output],
    description: `Level-Order Traversal complete! Output: [${output.join(', ')}]`,
    activeLine: -1,
  });

  return steps;
}

export function generateZigzagSteps(
  nodes: Record<string, BSTNodeData>,
  rootId: string | null
): TreeStep[] {
  const steps: TreeStep[] = [];
  if (!rootId || !nodes[rootId]) return steps;

  const visited: string[] = [];
  const output: number[] = [];
  let queue: string[] = [rootId];
  let leftToRight = true;
  let level = 0;

  steps.push({
    currentNodeId: rootId,
    visitingPath: [rootId],
    visitedNodeIds: [],
    outputSequence: [],
    description: 'Starting Zigzag Spiral Traversal (alternates L→R and R→L each level).',
    activeLine: 0,
  });

  while (queue.length > 0) {
    const levelSize = queue.length;
    const currentLevelIds: string[] = [];
    const nextQueue: string[] = [];

    for (let i = 0; i < levelSize; i++) {
      const id = queue[i];
      currentLevelIds.push(id);
      if (nodes[id].leftId) nextQueue.push(nodes[id].leftId!);
      if (nodes[id].rightId) nextQueue.push(nodes[id].rightId!);
    }

    const orderedIds = leftToRight
      ? currentLevelIds
      : [...currentLevelIds].reverse();

    for (const id of orderedIds) {
      visited.push(id);
      output.push(nodes[id].value);
      steps.push({
        currentNodeId: id,
        visitingPath: [...nextQueue],
        visitedNodeIds: [...visited],
        outputSequence: [...output],
        description: `Depth ${level} (${leftToRight ? 'Left → Right' : 'Right → Left'}): visited ${nodes[id].value}`,
        activeLine: 4,
      });
    }

    queue = nextQueue;
    leftToRight = !leftToRight;
    level++;
  }

  steps.push({
    currentNodeId: null,
    visitingPath: [],
    visitedNodeIds: [...visited],
    outputSequence: [...output],
    description: `Zigzag Traversal complete! Output: [${output.join(', ')}]`,
    activeLine: -1,
  });

  return steps;
}

export function generateBoundarySteps(
  nodes: Record<string, BSTNodeData>,
  rootId: string | null
): TreeStep[] {
  const steps: TreeStep[] = [];
  if (!rootId || !nodes[rootId]) return steps;

  const visited: string[] = [];
  const output: number[] = [];
  const isLeaf = (id: string) => !nodes[id].leftId && !nodes[id].rightId;

  const visit = (id: string, phase: string, line: number) => {
    if (visited.includes(id)) return;
    visited.push(id);
    output.push(nodes[id].value);
    steps.push({
      currentNodeId: id,
      visitingPath: [id],
      visitedNodeIds: [...visited],
      outputSequence: [...output],
      description: `${phase}: visited ${nodes[id].value}`,
      activeLine: line,
    });
  };

  visit(rootId, 'Root', 0);

  // 1. Left boundary (excluding leaves)
  let curr = nodes[rootId].leftId;
  while (curr) {
    if (!isLeaf(curr)) visit(curr, 'Left Boundary', 1);
    curr = nodes[curr].leftId ?? nodes[curr].rightId;
  }

  // 2. All leaves left-to-right
  function collectLeaves(id: string | null) {
    if (!id || !nodes[id]) return;
    if (isLeaf(id)) {
      visit(id, 'Leaf Node', 2);
      return;
    }
    collectLeaves(nodes[id].leftId);
    collectLeaves(nodes[id].rightId);
  }
  collectLeaves(rootId);

  // 3. Right boundary bottom-up (excluding leaves)
  const rightStack: string[] = [];
  curr = nodes[rootId].rightId;
  while (curr) {
    if (!isLeaf(curr)) rightStack.push(curr);
    curr = nodes[curr].rightId ?? nodes[curr].leftId;
  }
  while (rightStack.length > 0) {
    visit(rightStack.pop()!, 'Right Boundary (Bottom-Up)', 3);
  }

  steps.push({
    currentNodeId: null,
    visitingPath: [],
    visitedNodeIds: [...visited],
    outputSequence: [...output],
    description: `Boundary Traversal complete! Output: [${output.join(', ')}]`,
    activeLine: -1,
  });

  return steps;
}

export function generateMorrisSteps(
  nodes: Record<string, BSTNodeData>,
  rootId: string | null
): TreeStep[] {
  const steps: TreeStep[] = [];
  if (!rootId || !nodes[rootId]) return steps;

  // Clone right pointers locally so temporary threads don't mutate original BST
  const rightPtr: Record<string, string | null> = {};
  Object.values(nodes).forEach((n) => {
    rightPtr[n.id] = n.rightId;
  });

  const visited: string[] = [];
  const output: number[] = [];
  const threads: { from: string; to: string }[] = [];
  let curr: string | null = rootId;

  steps.push({
    currentNodeId: curr,
    visitingPath: curr ? [curr] : [],
    visitedNodeIds: [],
    threadEdges: [],
    outputSequence: [],
    description: 'Starting Morris Inorder Traversal (O(1) auxiliary space using temporary leaf threads).',
    activeLine: 0,
  });

  while (curr) {
    const leftId: string | null = nodes[curr].leftId;
    if (!leftId) {
      visited.push(curr);
      output.push(nodes[curr].value);
      steps.push({
        currentNodeId: curr,
        visitingPath: [curr],
        visitedNodeIds: [...visited],
        threadEdges: [...threads],
        outputSequence: [...output],
        description: `No left child at ${nodes[curr].value}: visited & moved right.`,
        activeLine: 2,
      });
      curr = rightPtr[curr];
    } else {
      let pred: string = leftId;
      while (rightPtr[pred] && rightPtr[pred] !== curr) {
        pred = rightPtr[pred]!;
      }

      if (!rightPtr[pred]) {
        rightPtr[pred] = curr;
        threads.push({ from: pred, to: curr });
        steps.push({
          currentNodeId: curr,
          visitingPath: [curr, pred],
          visitedNodeIds: [...visited],
          threadEdges: [...threads],
          outputSequence: [...output],
          description: `Created temporary thread ${nodes[pred].value} → ${nodes[curr].value}; moving to left child.`,
          activeLine: 4,
        });
        curr = leftId;
      } else {
        rightPtr[pred] = null;
        const idx = threads.findIndex((t) => t.from === pred && t.to === curr);
        if (idx !== -1) threads.splice(idx, 1);

        visited.push(curr);
        output.push(nodes[curr].value);
        steps.push({
          currentNodeId: curr,
          visitingPath: [curr],
          visitedNodeIds: [...visited],
          threadEdges: [...threads],
          outputSequence: [...output],
          description: `Removed thread from ${nodes[pred].value}, visited ${nodes[curr].value}, moving right.`,
          activeLine: 5,
        });
        curr = rightPtr[curr];
      }
    }
  }

  steps.push({
    currentNodeId: null,
    visitingPath: [],
    visitedNodeIds: [...visited],
    threadEdges: [],
    outputSequence: [...output],
    description: `Morris Traversal complete in O(1) space! Output: [${output.join(', ')}]`,
    activeLine: -1,
  });

  return steps;
}

export function generateBSTSearchSteps(
  nodes: Record<string, BSTNodeData>,
  rootId: string | null,
  target: number
): TreeStep[] {
  const steps: TreeStep[] = [];
  const path: string[] = [];
  const eliminated = new Set<string>();

  function collectSubtree(id: string | null) {
    if (!id || !nodes[id]) return;
    eliminated.add(id);
    collectSubtree(nodes[id].leftId);
    collectSubtree(nodes[id].rightId);
  }

  steps.push({
    currentNodeId: rootId,
    visitingPath: rootId ? [rootId] : [],
    visitedNodeIds: [],
    eliminatedNodeIds: [],
    outputSequence: [],
    description: `Searching BST for target key: ${target}`,
    activeLine: 0,
  });

  let curr = rootId;
  while (curr && nodes[curr]) {
    const node = nodes[curr];
    path.push(curr);

    steps.push({
      currentNodeId: curr,
      visitingPath: [...path],
      visitedNodeIds: [],
      eliminatedNodeIds: Array.from(eliminated),
      outputSequence: [node.value],
      description: `Comparing target ${target} with node ${node.value}`,
      activeLine: 2,
    });

    if (node.value === target) {
      steps.push({
        currentNodeId: curr,
        visitingPath: [...path],
        visitedNodeIds: [curr],
        eliminatedNodeIds: Array.from(eliminated),
        outputSequence: [node.value],
        description: `Target ${target} found at depth ${node.depth}!`,
        activeLine: 2,
      });
      return steps;
    }

    if (target < node.value) {
      collectSubtree(node.rightId);
      steps.push({
        currentNodeId: curr,
        visitingPath: [...path],
        visitedNodeIds: [],
        eliminatedNodeIds: Array.from(eliminated),
        outputSequence: [],
        description: `${target} < ${node.value}: pruned right subtree, moving left.`,
        activeLine: 3,
      });
      curr = node.leftId;
    } else {
      collectSubtree(node.leftId);
      steps.push({
        currentNodeId: curr,
        visitingPath: [...path],
        visitedNodeIds: [],
        eliminatedNodeIds: Array.from(eliminated),
        outputSequence: [],
        description: `${target} > ${node.value}: pruned left subtree, moving right.`,
        activeLine: 4,
      });
      curr = node.rightId;
    }
  }

  steps.push({
    currentNodeId: null,
    visitingPath: [...path],
    visitedNodeIds: [],
    eliminatedNodeIds: Array.from(eliminated),
    outputSequence: [],
    description: `Reached null pointer — target ${target} is not in the BST.`,
    activeLine: 5,
  });

  return steps;
}