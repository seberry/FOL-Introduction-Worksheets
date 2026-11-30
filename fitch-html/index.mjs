// Fitch notation and nested proof data follow the Open Logic Project's checker.
// This static renderer is an independent implementation.
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function collectRows(proof, scope, numprems, rows) {
  for (const [index, item] of proof.entries()) {
    if (Array.isArray(item)) {
      collectRows(item, [...scope, index], 0, rows);
      continue;
    }
    if (!item || typeof item.wffstr !== 'string' || typeof item.jstr !== 'string') {
      throw new TypeError('Each proof row needs string fields wffstr and jstr.');
    }
    if (item.line !== undefined && item.line !== null &&
        typeof item.line !== 'string' && !Number.isInteger(item.line)) {
      throw new TypeError('A line label must be a string, an integer, or null.');
    }
    const premise = scope.length === 0 && index < numprems;
    const assumption = scope.length > 0 && index === 0;
    const justification = item.jstr.trim();
    const headerLabel = (premise && justification === 'Pr') || (assumption && justification === 'Hyp');
    rows.push({
      scope,
      line: item.line === undefined ? rows.length + 1 : item.line,
      formula: item.wffstr,
      citation: headerLabel ? '' : item.jstr,
      premise,
      assumption,
      separator: (premise && index === numprems - 1) || assumption,
    });
  }
}

function commonDepth(first, second) {
  let depth = 0;
  while (depth < first.length && depth < second.length && first[depth] === second[depth]) depth++;
  return depth;
}

const rail = '<span class="fitch-html-rail" aria-hidden="true"></span>';
const spoken = text => text ? '<span class="fitch-html-sr">' + text + '</span>' : '';

function renderRow(row, previous, next) {
  const depth = row.scope.length;
  const previousDepth = commonDepth(previous?.scope ?? [], row.scope);
  const closes = depth - commonDepth(row.scope, next?.scope ?? []);
  const gap = previous && previousDepth < previous.scope.length
    ? '<tr class="fitch-html-gap" aria-hidden="true"><td></td><td><div class="fitch-html-scopes">' +
      rail.repeat(previousDepth + 1) + '</div></td><td></td></tr>'
    : '';
  const label = row.line === null ? '' : escapeHtml(row.line);
  const role = row.premise ? 'Premise. ' : row.assumption ? 'Assumption. ' : '';
  const start = previousDepth < depth ? 'Start of subproof. '.repeat(depth - previousDepth) : '';
  const formula = row.formula === '⋮'
    ? '<span aria-hidden="true">⋮</span>' + spoken('Intermediate lines omitted.')
    : escapeHtml(row.formula);
  const end = closes ? spoken(' End of subproof.'.repeat(closes)) : '';
  // Put the closing cue after the citation in reading order.
  return gap + '<tr class="fitch-html-row">' +
    '<th scope="row" class="fitch-html-number">' + label + '</th>' +
    '<td><div class="fitch-html-scopes">' + rail.repeat(depth) +
    '<div class="fitch-html-content"><span class="fitch-html-formula' +
    (row.separator ? ' fitch-html-header' : '') + '">' + spoken(start + role) + formula +
    '</span></div></div></td>' +
    '<td class="fitch-html-citation">' + escapeHtml(row.citation) + end + '</td></tr>';
}

/** Render the verifier's nested JSON proof as a read-only HTML table. */
export function renderProof(proof, {numprems, label = 'Fitch proof'} = {}) {
  if (!Array.isArray(proof)) throw new TypeError('A proof must be a nested array of rows.');
  const firstSubproof = proof.findIndex(Array.isArray);
  const topLevelLines = firstSubproof < 0 ? proof.length : firstSubproof;
  if (numprems === undefined) {
    numprems = 0;
    while (numprems < topLevelLines) {
      const justification = proof[numprems]?.jstr;
      if (typeof justification !== 'string' || justification.trim() !== 'Pr') break;
      numprems++;
    }
  }
  if (!Number.isInteger(numprems) || numprems < 0 || numprems > topLevelLines) {
    throw new RangeError('numprems must count leading rows before the first subproof.');
  }
  const rows = [];
  collectRows(proof, [], numprems, rows);
  if (!rows.length) throw new TypeError('A proof needs at least one row.');
  return '<table class="fitch-html" aria-label="' + escapeHtml(label) + '">\n' +
    '<thead class="fitch-html-sr"><tr><th scope="col">Line</th>' +
    '<th scope="col">Formula</th><th scope="col">Justification</th></tr></thead>\n' +
    '<tbody>\n' +
    rows.map((row, index) => renderRow(row, rows[index - 1], rows[index + 1])).join('\n') +
    '\n</tbody>\n</table>';
}
