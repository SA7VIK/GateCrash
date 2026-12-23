/* Names a script uses but nobody declares, and names it declares but never uses. Called by names.mjs.
   The parser is the one inside Node, hence: node --expose-internals tests/scope.cjs file.js … */
const { Parser } = require('internal/deps/acorn/acorn/dist/acorn'), fs = require('node:fs');
const out = {};
for (const f of process.argv.slice(2)) { const src = fs.readFileSync(f, 'utf8'), tree = Parser.parse(src, { ecmaVersion: 'latest', sourceType: /\bimport\s*[{'"]|^export /m.test(src) && !/^\{/m.test(src) ? 'module' : 'script', locations: true });
  const root = { up: null, names: new Map(), fn: true }, refs = [];
  const put = (sc, id, kind) => { if (!sc.names.has(id.name)) sc.names.set(id.name, { line: id.loc.start.line, kind, used: 0 }); };
  const bind = (p, sc, kind) => { if (!p) return; if (p.type === 'Identifier') put(sc, p, kind); else if (p.type === 'ObjectPattern') p.properties.forEach(q => bind(q.type === 'RestElement' ? q.argument : q.value, sc, kind)); else if (p.type === 'ArrayPattern') p.elements.forEach(q => bind(q, sc, kind)); else if (p.type === 'AssignmentPattern') bind(p.left, sc, kind); else if (p.type === 'RestElement') bind(p.argument, sc, kind); };
  /* the default values and computed keys inside a pattern are ordinary code */
  const inside = (p, sc) => { if (!p) return; if (p.type === 'ObjectPattern') p.properties.forEach(q => { if (q.computed) walk(q.key, sc); inside(q.type === 'RestElement' ? q.argument : q.value, sc); }); else if (p.type === 'ArrayPattern') p.elements.forEach(q => inside(q, sc)); else if (p.type === 'AssignmentPattern') { walk(p.right, sc); inside(p.left, sc); } else if (p.type === 'RestElement') inside(p.argument, sc); else if (p.type !== 'Identifier') walk(p, sc); };
  const hoist = (list, sc) => list.forEach(n => { const d = n.type?.startsWith('Export') ? n.declaration : n; if (!d) return; if (d.type === 'VariableDeclaration' && d.kind !== 'var') d.declarations.forEach(x => bind(x.id, sc, 'local')); if ((d.type === 'FunctionDeclaration' || d.type === 'ClassDeclaration') && d.id) put(sc, d.id, 'local'); if (d.type === 'ImportDeclaration') d.specifiers.forEach(x => put(sc, x.local, 'local')); });
  const vars = (n, sc) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(x => vars(x, sc)); if (/Function/.test(n.type)) return; if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(x => bind(x.id, sc, 'local')); for (const k in n) if (k !== 'loc') vars(n[k], sc); };
  const kid = (up, fn) => ({ up, names: new Map(), fn });
  function walk(n, sc) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(x => walk(x, sc));
    switch (n.type) {
      case 'Program': hoist(n.body, sc); vars(n.body, sc); return walk(n.body, sc);
      case 'BlockStatement': case 'StaticBlock': { const s = kid(sc); hoist(n.body, s); return walk(n.body, s); }
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': { const s = kid(sc, true); if (n.type === 'FunctionExpression' && n.id) s.names.set(n.id.name, { used: 1 }); if (n.type !== 'ArrowFunctionExpression') s.names.set('arguments', { used: 1 }); n.params.forEach(p => bind(p, s, 'param')); n.params.forEach(p => inside(p, s)); if (n.body.type === 'BlockStatement') { hoist(n.body.body, s); vars(n.body.body, s); return walk(n.body.body, s); } return walk(n.body, s); }
      case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': { const s = kid(sc); const d = n.init || n.left; if (d?.type === 'VariableDeclaration') hoist([d], s); for (const k of ['init', 'left', 'right', 'test', 'update', 'body']) walk(n[k], s); return; }
      case 'SwitchStatement': { walk(n.discriminant, sc); const s = kid(sc); n.cases.forEach(c => hoist(c.consequent, s)); return n.cases.forEach(c => { walk(c.test, s); walk(c.consequent, s); }); }
      case 'CatchClause': { const s = kid(sc); bind(n.param, s, 'param'); return walk(n.body, s); }
      case 'VariableDeclarator': inside(n.id, sc); return walk(n.init, sc);
      case 'ClassDeclaration': case 'ClassExpression': walk(n.superClass, sc); return walk(n.body, sc);
      case 'MemberExpression': walk(n.object, sc); return n.computed ? walk(n.property, sc) : undefined;
      case 'Property': case 'MethodDefinition': case 'PropertyDefinition': if (n.computed) walk(n.key, sc); return walk(n.value, sc);
      case 'LabeledStatement': return walk(n.body, sc); case 'BreakStatement': case 'ContinueStatement': return;
      case 'ImportDeclaration': case 'MetaProperty': return; case 'ExportSpecifier': return walk(n.local, sc);
      /* x = 1 alone is not a use of x */
      case 'AssignmentExpression': if (n.left.type === 'Identifier') refs.push([n.left, sc, n.operator !== '=']); else walk(n.left, sc); return walk(n.right, sc);
      case 'Identifier': return void refs.push([n, sc, true]); }
    for (const k in n) if (k !== 'loc' && k !== 'type') walk(n[k], sc); }
  const scopes = new Set(); const reg = kid; walk(tree, root);
  const free = {}; for (const [id, sc, use] of refs) { let s = sc; while (s && !s.names.has(id.name)) s = s.up; if (s) { scopes.add(s); if (use) s.names.get(id.name).used++; } else (free[id.name] ??= []).push(id.loc.start.line); }
  /* every scope there is, reached from the references; a scope nobody refers to has nothing worth listing */
  let grow = true; while (grow) { grow = false; for (const [, sc] of refs) for (let s = sc; s; s = s.up) if (!scopes.has(s)) { scopes.add(s); grow = true; } }
  const idle = []; for (const s of scopes) for (const [k, v] of s.names) if (!v.used && v.kind === 'local') idle.push([k, v.line]);
  out[f] = { free, idle, top: [...root.names.keys()] }; }
console.log(JSON.stringify(out));
