
export interface Edge {
  from: string;
  to: string;
  original: string;
}

export interface Hierarchy {
  root: string;
  tree: any;
  depth?: number;
  has_cycle?: boolean;
}

export interface ProcessingResult {
  validEdges: Edge[];
  invalidEntries: string[];
  duplicateEdges: string[];
}

export function processInput(data: string[]): ProcessingResult {
  const validEdges: Edge[] = [];
  const invalidEntries: string[] = [];
  const duplicateEdges: string[] = [];
  const seenEdges = new Set<string>();
  const childToParent = new Map<string, string>();

  data.forEach((entry) => {
    const trimmed = entry.trim();
    // Valid format: X->Y where X and Y are single uppercase letters A-Z
    const match = trimmed.match(/^([A-Z])->([A-Z])$/);

    if (!match) {
      invalidEntries.push(trimmed);
      return;
    }

    const from = match[1];
    const to = match[2];

    // Self-loop check
    if (from === to) {
      invalidEntries.push(trimmed);
      return;
    }

    if (seenEdges.has(trimmed)) {
      duplicateEdges.push(trimmed);
      return;
    }

    // Diamond / multi-parent rule: first-encountered parent wins
    if (childToParent.has(to)) {
      // Subsequent parent edges for this child are silently discarded (as per rule 4)
      // We don't add it to duplicate_edges (which is for repeated identical edges)
      // and we don't add it to validEdges.
      return;
    }

    seenEdges.add(trimmed);
    childToParent.set(to, from);
    validEdges.push({ from, to, original: trimmed });
  });

  return { validEdges, invalidEntries, duplicateEdges };
}

export function buildHierarchies(validEdges: Edge[]): { hierarchies: Hierarchy[], total_trees: number, total_cycles: number, largest_tree_root: string } {
  const adj = new Map<string, string[]>();
  const allNodes = new Set<string>();
  const children = new Set<string>();

  validEdges.forEach(edge => {
    if (!adj.has(edge.from)) adj.set(edge.from, []);
    adj.get(edge.from)!.push(edge.to);
    allNodes.add(edge.from);
    allNodes.add(edge.to);
    children.add(edge.to);
  });

  // Group nodes by connectivity
  const visited = new Set<string>();
  const groups: string[][] = [];

  // UNDIRECTED connectivity to find groups
  const undirectedAdj = new Map<string, string[]>();
  validEdges.forEach(edge => {
    if (!undirectedAdj.has(edge.from)) undirectedAdj.set(edge.from, []);
    if (!undirectedAdj.has(edge.to)) undirectedAdj.set(edge.to, []);
    undirectedAdj.get(edge.from)!.push(edge.to);
    undirectedAdj.get(edge.to)!.push(edge.from);
  });

  allNodes.forEach(node => {
    if (!visited.has(node)) {
      const group: string[] = [];
      const queue = [node];
      visited.add(node);
      while (queue.length > 0) {
        const curr = queue.shift()!;
        group.push(curr);
        (undirectedAdj.get(curr) || []).forEach(neighbor => {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        });
      }
      groups.push(group);
    }
  });

  const hierarchies: Hierarchy[] = [];
  let total_trees = 0;
  let total_cycles = 0;
  let maxDepth = -1;
  let largestTreeRoot = "";

  groups.forEach(group => {
    // Find absolute roots (never a child in ANY valid edge)
    const roots = group.filter(node => !children.has(node)).sort();
    let root = "";
    let isCycleGroup = false;

    if (roots.length > 0) {
      root = roots[0];
    } else {
      // Pure cycle group - use lexicographically smallest
      root = [...group].sort()[0];
      isCycleGroup = true;
    }

    const { tree, depth, hasCycle } = processGroup(root, adj);

    const hierarchy: Hierarchy = {
      root,
      tree: hasCycle ? {} : tree
    };

    if (hasCycle) {
      hierarchy.has_cycle = true;
      total_cycles++;
    } else {
      hierarchy.depth = depth;
      total_trees++;
      if (depth > maxDepth) {
        maxDepth = depth;
        largestTreeRoot = root;
      } else if (depth === maxDepth) {
        if (!largestTreeRoot || root < largestTreeRoot) {
          largestTreeRoot = root;
        }
      }
    }

    hierarchies.push(hierarchy);
  });

  return { 
    hierarchies: hierarchies.sort((a,b) => a.root.localeCompare(b.root)), 
    total_trees, 
    total_cycles, 
    largest_tree_root: largestTreeRoot 
  };
}

function processGroup(root: string, adj: Map<string, string[]>) {
  const visited = new Set<string>();
  const recStack = new Set<string>();
  let hasCycle = false;

  function checkCycle(node: string) {
    visited.add(node);
    recStack.add(node);
    const neighbors = adj.get(node) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (checkCycle(neighbor)) return true;
      } else if (recStack.has(neighbor)) {
        return true;
      }
    }
    recStack.delete(node);
    return false;
  }

  hasCycle = checkCycle(root);

  if (hasCycle) {
    return { tree: {}, depth: 0, hasCycle: true };
  }

  // If no cycle, build the nested tree and calculate depth
  function buildTree(node: string): { tree: any, depth: number } {
    const neighbors = (adj.get(node) || []).sort();
    if (neighbors.length === 0) {
      return { tree: {}, depth: 1 };
    }

    const resultTree: any = {};
    let maxChildDepth = 0;
    neighbors.forEach(neighbor => {
      const { tree: childTree, depth: childDepth } = buildTree(neighbor);
      resultTree[neighbor] = childTree;
      maxChildDepth = Math.max(maxChildDepth, childDepth);
    });

    return { tree: resultTree, depth: 1 + maxChildDepth };
  }

  const { tree, depth } = buildTree(root);
  return { tree, depth, hasCycle: false };
}
