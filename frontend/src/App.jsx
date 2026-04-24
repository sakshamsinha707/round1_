import { useMemo, useState } from 'react';

import { API_BASE_URL, submitHierarchyData } from './api';
import InvalidList from './components/InvalidList';
import Summary from './components/Summary';
import TreeView from './components/TreeView';

const EXAMPLE_INPUT = [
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
].join('\n');

const INPUT_MODES = [
  { id: 'auto', label: 'Auto' },
  { id: 'list', label: 'Lines / Commas' },
  { id: 'json', label: 'JSON Array' },
];

function parseJsonInput(rawInput) {
  let parsed;

  try {
    parsed = JSON.parse(rawInput);
  } catch {
    throw new Error('JSON mode expects a valid array like ["A->B", "A->C"].');
  }

  if (!Array.isArray(parsed) || parsed.some((entry) => typeof entry !== 'string')) {
    throw new Error('JSON mode expects an array of strings.');
  }

  return parsed;
}

function parseListInput(rawInput) {
  return rawInput
    .split(/[\n,]+/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function parseInput(rawInput, mode) {
  const trimmedInput = rawInput.trim();

  if (!trimmedInput) {
    throw new Error('Enter at least one edge before submitting.');
  }

  if (mode === 'json') {
    return parseJsonInput(trimmedInput);
  }

  if (mode === 'list') {
    return parseListInput(rawInput);
  }

  return trimmedInput.startsWith('[') ? parseJsonInput(trimmedInput) : parseListInput(rawInput);
}

function App() {
  const [inputMode, setInputMode] = useState('auto');
  const [rawInput, setRawInput] = useState(EXAMPLE_INPUT);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCount, setSubmittedCount] = useState(0);

  const previewCount = useMemo(() => {
    try {
      return parseInput(rawInput, inputMode).length;
    } catch {
      return 0;
    }
  }, [inputMode, rawInput]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setResult(null);

    let parsedInput;

    try {
      parsedInput = parseInput(rawInput, inputMode);
    } catch (parseError) {
      setError(parseError.message);
      return;
    }

    setIsSubmitting(true);
    setSubmittedCount(parsedInput.length);

    try {
      const payload = await submitHierarchyData(parsedInput);
      setResult(payload);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="hero-card card">
        <p className="eyebrow">SRM Full Stack Challenge</p>
        <div className="hero-copy">
          <div>
            <h1>Hierarchy Builder</h1>
            <p className="lead">
              Paste node relationships, submit them to the hosted <code>/bfhl</code> API,
              and inspect trees, cycles, duplicates, and invalid entries in one place.
            </p>
          </div>
          <div className="meta-panel">
            <span className="status-pill">API Base URL</span>
            <code>{API_BASE_URL}</code>
            <p className="helper-text">
              Auto mode accepts newline or comma-separated values and also supports JSON arrays.
            </p>
          </div>
        </div>
      </section>

      <section className="workspace-grid">
        <form className="card form-card" onSubmit={handleSubmit}>
          <div className="section-header">
            <div>
              <h2>Input</h2>
              <p className="helper-text">
                Enter one relationship per line, separate values with commas, or switch to JSON.
              </p>
            </div>
            <span className="status-pill">{previewCount} parsed item(s)</span>
          </div>

          <div className="mode-toggle" role="tablist" aria-label="Input mode">
            {INPUT_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                className={`mode-button ${inputMode === mode.id ? 'is-active' : ''}`}
                onClick={() => setInputMode(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <label className="sr-only" htmlFor="hierarchy-input">
            Hierarchy input
          </label>
          <textarea
            id="hierarchy-input"
            className="input-area"
            value={rawInput}
            onChange={(event) => setRawInput(event.target.value)}
            placeholder='Example: A->B, A->C or ["A->B", "A->C"]'
            spellCheck="false"
            rows="16"
          />

          <div className="action-row">
            <div className="button-group">
              <button type="submit" className="primary-button" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit to /bfhl'}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setInputMode('auto');
                  setRawInput(EXAMPLE_INPUT);
                }}
              >
                Load example
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setRawInput('')}
              >
                Clear
              </button>
            </div>
            <p className="helper-text">
              Last request size: <strong>{submittedCount}</strong> item(s)
            </p>
          </div>

          {error ? (
            <div className="error-banner" role="alert">
              {error}
            </div>
          ) : null}
        </form>

        <section className="results-column">
          <div className="card">
            <div className="section-header">
              <div>
                <h2>Response</h2>
                <p className="helper-text">
                  Identity metadata, summary metrics, hierarchies, and validation details.
                </p>
              </div>
            </div>

            {result ? (
              <div className="response-stack">
                <div className="identity-grid">
                  <article className="identity-item">
                    <span className="label">User ID</span>
                    <code>{result.user_id}</code>
                  </article>
                  <article className="identity-item">
                    <span className="label">Email</span>
                    <code>{result.email_id}</code>
                  </article>
                  <article className="identity-item">
                    <span className="label">Roll Number</span>
                    <code>{result.college_roll_number}</code>
                  </article>
                </div>

                <Summary summary={result.summary} />

                <div className="hierarchy-stack">
                  <div className="section-header">
                    <div>
                      <h2>Hierarchies</h2>
                      <p className="helper-text">
                        Cyclic groups return an empty tree by specification.
                      </p>
                    </div>
                    <span className="status-pill">{result.hierarchies.length} group(s)</span>
                  </div>

                  {result.hierarchies.length > 0 ? (
                    <div className="hierarchy-grid">
                      {result.hierarchies.map((hierarchy) => (
                        <article key={`${hierarchy.root}-${hierarchy.depth ?? 'cycle'}`} className="card hierarchy-card">
                          <div className="hierarchy-header">
                            <div>
                              <p className="eyebrow">Root</p>
                              <h3>{hierarchy.root}</h3>
                            </div>
                            <span
                              className={`badge ${hierarchy.has_cycle ? 'badge-cycle' : 'badge-tree'}`}
                            >
                              {hierarchy.has_cycle ? 'Cycle detected' : `Depth ${hierarchy.depth}`}
                            </span>
                          </div>

                          {hierarchy.has_cycle ? (
                            <p className="helper-text">
                              This component contains a cycle, so the API returns <code>{'{}'}</code>{' '}
                              for the tree.
                            </p>
                          ) : (
                            <TreeView tree={hierarchy.tree} />
                          )}
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="empty-state">No hierarchies returned yet.</p>
                  )}
                </div>

                <InvalidList
                  invalidEntries={result.invalid_entries}
                  duplicateEdges={result.duplicate_edges}
                />
              </div>
            ) : (
              <p className="empty-state">
                Submit a request to see the formatted API response here.
              </p>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

export default App;
