import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {renderProof} from './index.mjs';

const line = (wffstr, jstr = '') => ({wffstr, jstr, location: []});
const count = (html, fragment) => html.split(fragment).length - 1;

test('renders checker rows directly and leaves input intact', () => {
  const proof = [line('A', 'Pr'), line('B', 'Pr'), line('A∧B', '∧I 1,2')];
  const original = JSON.stringify(proof);
  const html = renderProof(proof);
  assert.equal(JSON.stringify(proof), original);
  assert.match(html, />3<\/th>.*A∧B.*∧I 1,2/);
  assert.equal(count(html, 'fitch-html-header'), 1);
  assert.equal(count(html, 'Premise.'), 2);
  assert.doesNotMatch(html, />Pr</);
  assert.equal(count(renderProof(proof, {numprems: 0}), 'fitch-html-header'), 0);
});

test('starts and ends nested and adjacent sibling subproofs separately', () => {
  const proof = [line('A', 'Pr'), [
    line('B', 'Hyp'), [line('C', 'Hyp')], [line('D', 'Hyp')], line('E'),
  ], [line('F', 'Hyp')], line('G')];
  const html = renderProof(proof);
  assert.equal(count(html, 'Start of subproof.'), 4);
  assert.equal(count(html, 'End of subproof.'), 4);
  assert.equal(count(html, 'fitch-html-gap'), 4);
  assert.equal(count(html, 'fitch-html-header'), 5);
  assert.match(html, />7<\/th>.*G/);
  assert.doesNotMatch(html, />Hyp</);
});

test('preserves textbook schema display labels, ellipses, and symbolic citations', () => {
  const proof = JSON.parse(readFileSync(new URL('./examples/exists-elim.json', import.meta.url), 'utf8'));
  const html = renderProof(proof);
  assert.match(html, />m<\/th>.*∃xA/);
  assert.match(html, />i<\/th>.*Start of subproof\. Assumption\. /);
  assert.match(html, /Intermediate lines omitted/);
  assert.match(html, />j<\/th>.*End of subproof\./);
  assert.match(html, />∃E m, i–j</);
  assert.equal(count(html, 'fitch-html-header'), 1);
  assert.equal(count(html, 'class="fitch-html-number"></th>'), 2);
});

test('escapes markup in every caller-supplied field', () => {
  const html = renderProof([{line: '<b>', wffstr: '<i>A</i> & B', jstr: '"C"'}], {label: 'x"y'});
  assert.match(html, /aria-label="x&quot;y"/);
  assert.match(html, /&lt;b&gt;.*&lt;i&gt;A&lt;\/i&gt; &amp; B.*&quot;C&quot;/);
  assert.doesNotMatch(html, /<b>|<i>/);
});

test('validates proof shape and honors an explicit premise count', () => {
  assert.throws(() => renderProof({proof: []}), TypeError);
  assert.throws(() => renderProof([{}]), TypeError);
  assert.throws(() => renderProof([[]]), TypeError);
  assert.throws(() => renderProof([[line('A')]], {numprems: 1}), RangeError);
  assert.match(renderProof([line('A'), line('B')], {numprems: 1}), /Premise\. /);
});
