const { getIdentity } = require('./identity');

const EDGE_PATTERN = /^([A-Z])->([A-Z])$/;

class UnionFind {
  constructor() {
    this.parent = new Map();
  }

  add(value) {
    if (!this.parent.has(value)) {
      this.parent.set(value, value);
    }
  }

  find(value) {
    const currentParent = this.parent.get(value);

    if (currentParent === value) {
      return value;
    }

    const root = this.find(currentParent);
    this.parent.set(value, root);
    return root;
  }

  union(a, b) {
    this.add(a);
    this.add(b);

    const rootA = this.find(a);
    const rootB = this.find(b);

    if (rootA !== rootB) {
      this.parent.set(rootB, rootA);
    }
  }
}

function getDepth(node, childrenByNode) {
  const children = childrenByNode.get(node) ?? [];

  if (children.length === 0) {
    return 1;
  }

  return 1 + Math.max(...children.map((child) => getDepth(child, childrenByNode)));
}

function buildNodeTree(node, childrenByNode) {
  const nestedTree = {};
  const children = childrenByNode.get(node) ?? [];

  for (const child of children) {
    nestedTree[child] = buildNodeTree(child, childrenByNode);
  }

  return nestedTree;
}

function buildTree(root, childrenByNode) {
  return {
    [root]: buildNodeTree(root, childrenByNode),
  };
}

function hasCycle(nodes, childrenByNode) {
  const states = new Map(nodes.map((node) => [node, 0]));

  function visit(node) {
    states.set(node, 1);

    for (const child of childrenByNode.get(node) ?? []) {
      const state = states.get(child) ?? 0;

      if (state === 1) {
        return true;
      }

      if (state === 0 && visit(child)) {
        return true;
      }
    }

    states.set(node, 2);
    return false;
  }

  for (const node of nodes) {
    if ((states.get(node) ?? 0) === 0 && visit(node)) {
      return true;
    }
  }

  return false;
}

function processEntries(entries) {
  const invalidEntries = [];
  const duplicateEdges = [];
  const duplicateEdgeSet = new Set();
  const seenEdges = new Set();
  const childOwners = new Map();
  const nodeFirstSeenIndex = new Map();
  const acceptedEdges = [];

  for (let index = 0; index < entries.length; index += 1) {
    const originalEntry = entries[index];
    const normalizedEntry = originalEntry.trim();
    const match = EDGE_PATTERN.exec(normalizedEntry);

    if (!match) {
      invalidEntries.push(originalEntry);
      continue;
    }

    const [, parent, child] = match;

    if (parent === child) {
      invalidEntries.push(originalEntry);
      continue;
    }

    if (!nodeFirstSeenIndex.has(parent)) {
      nodeFirstSeenIndex.set(parent, index);
    }

    if (!nodeFirstSeenIndex.has(child)) {
      nodeFirstSeenIndex.set(child, index);
    }

    if (seenEdges.has(normalizedEntry)) {
      if (!duplicateEdgeSet.has(normalizedEntry)) {
        duplicateEdgeSet.add(normalizedEntry);
        duplicateEdges.push(normalizedEntry);
      }

      continue;
    }

    seenEdges.add(normalizedEntry);

    if (childOwners.has(child)) {
      continue;
    }

    childOwners.set(child, parent);
    acceptedEdges.push({
      edge: normalizedEntry,
      parent,
      child,
      index,
    });
  }

  const unionFind = new UnionFind();

  for (const edge of acceptedEdges) {
    unionFind.union(edge.parent, edge.child);
  }

  const components = new Map();

  for (const edge of acceptedEdges) {
    const componentId = unionFind.find(edge.parent);

    if (!components.has(componentId)) {
      components.set(componentId, {
        nodes: new Set(),
        edges: [],
      });
    }

    const component = components.get(componentId);
    component.nodes.add(edge.parent);
    component.nodes.add(edge.child);
    component.edges.push(edge);
  }

  const hierarchies = [];
  let largestTree = { root: '', depth: 0 };

  for (const component of components.values()) {
    const nodes = Array.from(component.nodes).sort();
    const childrenByNode = new Map(nodes.map((node) => [node, []]));
    const childNodes = new Set();

    for (const edge of component.edges) {
      childrenByNode.get(edge.parent).push(edge.child);
      childNodes.add(edge.child);
    }

    if (hasCycle(nodes, childrenByNode)) {
      const root = nodes[0];

      hierarchies.push({
        root,
        tree: {},
        has_cycle: true,
        sort_index: nodeFirstSeenIndex.get(root) ?? Number.MAX_SAFE_INTEGER,
      });

      continue;
    }

    const [root = nodes[0]] = nodes.filter((node) => !childNodes.has(node)).sort();
    const depth = getDepth(root, childrenByNode);

    if (
      depth > largestTree.depth ||
      (depth === largestTree.depth &&
        (largestTree.root === '' || root.localeCompare(largestTree.root) < 0))
    ) {
      largestTree = { root, depth };
    }

    hierarchies.push({
      root,
      tree: buildTree(root, childrenByNode),
      depth,
      sort_index: nodeFirstSeenIndex.get(root) ?? Number.MAX_SAFE_INTEGER,
    });
  }

  hierarchies.sort(
    (left, right) => left.sort_index - right.sort_index || left.root.localeCompare(right.root),
  );

  return {
    hierarchies: hierarchies.map(({ sort_index, ...hierarchy }) => hierarchy),
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: hierarchies.filter((hierarchy) => !hierarchy.has_cycle).length,
      total_cycles: hierarchies.filter((hierarchy) => hierarchy.has_cycle).length,
      largest_tree_root: largestTree.root,
    },
  };
}

function buildBfhlResponse(entries) {
  return {
    ...getIdentity(),
    ...processEntries(entries),
  };
}

module.exports = {
  EDGE_PATTERN,
  buildBfhlResponse,
  buildTree,
  getDepth,
  hasCycle,
  processEntries,
};
