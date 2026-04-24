const assert = require('node:assert/strict');
const test = require('node:test');

const { buildBfhlResponse, processEntries } = require('./bfhl');

test('matches the PDF example response shape and values', () => {
  const response = buildBfhlResponse([
    'A->B',
    'A->C',
    'B->D',
    'C->E',
    'E->F',
    'X->Y',
    'Y->Z',
    'Z->X',
    'P->Q',
    'Q->R',
    'G->H',
    'G->H',
    'G->I',
    'hello',
    '1->2',
    'A->',
  ]);

  assert.deepEqual(response, {
    user_id: 'saksham_sinha_26022004',
    email_id: 'ss2766@srmist.edu.in',
    college_roll_number: 'RA2311004010365',
    hierarchies: [
      {
        root: 'A',
        tree: { A: { B: { D: {} }, C: { E: { F: {} } } } },
        depth: 4,
      },
      {
        root: 'X',
        tree: {},
        has_cycle: true,
      },
      {
        root: 'P',
        tree: { P: { Q: { R: {} } } },
        depth: 3,
      },
      {
        root: 'G',
        tree: { G: { H: {}, I: {} } },
        depth: 2,
      },
    ],
    invalid_entries: ['hello', '1->2', 'A->'],
    duplicate_edges: ['G->H'],
    summary: {
      total_trees: 3,
      total_cycles: 1,
      largest_tree_root: 'A',
    },
  });
});

test('returns an empty summary when there are no valid edges', () => {
  const response = buildBfhlResponse([]);

  assert.equal(response.summary.total_trees, 0);
  assert.equal(response.summary.total_cycles, 0);
  assert.equal(response.summary.largest_tree_root, '');
  assert.deepEqual(response.hierarchies, []);
  assert.deepEqual(response.invalid_entries, []);
  assert.deepEqual(response.duplicate_edges, []);
});

test('treats malformed entries and self-loops as invalid', () => {
  const result = processEntries(['hello', 'A->A', 'A-B', '', ' A-> ']);

  assert.deepEqual(result.invalid_entries, ['hello', 'A->A', 'A-B', '', ' A-> ']);
  assert.deepEqual(result.hierarchies, []);
  assert.deepEqual(result.duplicate_edges, []);
  assert.deepEqual(result.summary, {
    total_trees: 0,
    total_cycles: 0,
    largest_tree_root: '',
  });
});

test('marks pure cycles and uses the lexicographically smallest node as root', () => {
  const result = processEntries(['B->C', 'C->A', 'A->B']);

  assert.deepEqual(result.hierarchies, [
    {
      root: 'A',
      tree: {},
      has_cycle: true,
    },
  ]);
  assert.deepEqual(result.summary, {
    total_trees: 0,
    total_cycles: 1,
    largest_tree_root: '',
  });
});

test('keeps the first parent in a diamond and reports duplicates once', () => {
  const result = processEntries(['A->D', 'B->D', 'D->E', 'A->D', 'A->D']);

  assert.deepEqual(result.hierarchies, [
    {
      root: 'A',
      tree: { A: { D: { E: {} } } },
      depth: 3,
    },
  ]);
  assert.deepEqual(result.duplicate_edges, ['A->D']);
  assert.deepEqual(result.summary, {
    total_trees: 1,
    total_cycles: 0,
    largest_tree_root: 'A',
  });
});
