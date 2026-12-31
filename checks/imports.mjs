// Calls visit(node, name) for every import, re-export, dynamic import and require in a file.
export const onImport = (visit) => {
  const source = (n) => n.source && visit(n, n.source.value);
  return {
    ImportDeclaration: source,
    ExportNamedDeclaration: source,
    ExportAllDeclaration: source,
    ImportExpression: source,
    CallExpression: (n) => n.callee.name === 'require' && visit(n, n.arguments[0]?.value),
  };
};
