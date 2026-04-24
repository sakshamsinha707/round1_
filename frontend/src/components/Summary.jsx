function Summary({ summary }) {
  return (
    <section className="summary-card">
      <div className="section-header">
        <div>
          <h2>Summary</h2>
          <p className="helper-text">High-level counts returned by the API.</p>
        </div>
      </div>

      <div className="summary-grid">
        <article className="summary-item">
          <span className="label">Total Trees</span>
          <strong>{summary.total_trees}</strong>
        </article>
        <article className="summary-item">
          <span className="label">Total Cycles</span>
          <strong>{summary.total_cycles}</strong>
        </article>
        <article className="summary-item">
          <span className="label">Largest Tree Root</span>
          <strong>{summary.largest_tree_root || 'N/A'}</strong>
        </article>
      </div>
    </section>
  );
}

export default Summary;
