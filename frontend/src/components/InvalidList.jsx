function renderList(items) {
  if (items.length === 0) {
    return <p className="empty-state compact">None</p>;
  }

  return (
    <ul className="token-list">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="token">
          <code>{item}</code>
        </li>
      ))}
    </ul>
  );
}

function InvalidList({ invalidEntries, duplicateEdges }) {
  return (
    <section className="list-grid">
      <article className="card list-card">
        <div className="section-header">
          <div>
            <h2>Invalid Entries</h2>
            <p className="helper-text">Rejected during validation.</p>
          </div>
          <span className="status-pill">{invalidEntries.length}</span>
        </div>
        {renderList(invalidEntries)}
      </article>

      <article className="card list-card">
        <div className="section-header">
          <div>
            <h2>Duplicate Edges</h2>
            <p className="helper-text">Only the first occurrence is used.</p>
          </div>
          <span className="status-pill">{duplicateEdges.length}</span>
        </div>
        {renderList(duplicateEdges)}
      </article>
    </section>
  );
}

export default InvalidList;
