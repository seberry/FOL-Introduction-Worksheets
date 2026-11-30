# Fitch proofs in HTML

Render a nested Fitch proof as a read-only HTML table. The same JSON structure
works with the Python checker in Logic Grading Facilitator. There are no
third-party runtime dependencies. Students can open the generated HTML offline.

## Render a diagram

    node fitch-html/render.mjs fitch-html/examples/exists-elim.json --standalone > proof.html

Omit `--standalone` to get the table and its scoped stylesheet for insertion
into an existing page. For several diagrams on a page, include the stylesheet
once and insert each table. Use `--label` to give the table an accessible
name, such as `--label "Existential elimination schema"`.

Agents can also import `renderProof(proof, {numprems, label})` from
`index.mjs` to generate a table and include `fitch.css` separately.

## Input

- The top-level array is the proof. A nested array is a subproof. Every row
  has `wffstr` and `jstr` strings. Use `"Pr"` for premises and `"Hyp"`
  for assumptions. The renderer uses the Fitch separator and gives these
  rows screen-reader labels. Their visible justification cells are blank.
- The optional `line` field is a display label. Omit it for sequential
  numbering or set it to `null` for a blank label. A schematic label may
  be a string such as `"m"`. The Python checker resolves numeric citations
  by proof order.
- The optional `--numprems N` override corresponds to the checker's
  separate `numprems` argument. The renderer otherwise counts leading
  `Pr` rows. A textbook rule schema generally has zero proof premises.
- For diagrams of schemas, use `{"line":null,"wffstr":"⋮","jstr":""}` for
  omitted lines. Symbolic citations and ellipses are display conventions.
  Run the Python checker separately on concrete proofs.

The renderer escapes formula and citation text for HTML and preserves the
supplied notation, including spaces and argument parentheses. For a narrow
edit, preserve the surrounding handout wording and replace only the diagram.
Use original or published examples. Keep draft quiz solutions and student
data out of teaching pages and fixtures.

Run the renderer checks from the repository root.

    node --test fitch-html/index.test.mjs

## Credit

Fitch layout and the nested proof representation follow the
[Open Logic Project Fitch checker](https://github.com/OpenLogicProject/fitch-checker),
originally written by Kevin C. Klement. This renderer was implemented
independently. The upstream editor and its stylesheet are GPL-3.0.

The existential elimination example retypesets the schema from
[*forall x: Calgary*, §36.5](https://forallx.openlogicproject.org/forallxyyc.pdf#page=316)
by P. D. Magnus, Tim Button, Robert Trueman, and Richard Zach, under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It uses the
course's blank visible assumption justification.
