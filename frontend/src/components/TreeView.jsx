function TreeNode({ label, branch, path }) {
  const children = Object.entries(branch);

  return (
    <li className="tree-node">
      <div className="tree-label">
        <code>{label}</code>
      </div>

      {children.length > 0 ? (
        <ul className="tree-children">
          {children.map(([childLabel, childBranch]) => (
            <TreeNode
              key={`${path}-${childLabel}`}
              label={childLabel}
              branch={childBranch}
              path={`${path}-${childLabel}`}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function TreeView({ tree }) {
  const entries = Object.entries(tree);

  if (entries.length === 0) {
    return <p className="empty-state compact">No tree data available.</p>;
  }

  return (
    <ul className="tree-root">
      {entries.map(([label, branch]) => (
        <TreeNode key={label} label={label} branch={branch} path={label} />
      ))}
    </ul>
  );
}

export default TreeView;
