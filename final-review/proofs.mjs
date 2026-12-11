// Worked answers for the published practice problems in index.html.
// Use the nested proof rows accepted by the shared Fitch renderer and verifier.
export const proofs = {
  'conditional-elimination': {
    label: 'Proof using conditional elimination twice',
    lines: [
      { wffstr: "P → (Q → S)", jstr: "Pr" },
      { wffstr: "P", jstr: "Pr" },
      { wffstr: "Q", jstr: "Pr" },
      { wffstr: "Q → S", jstr: "→E 1,2" },
      { wffstr: "S", jstr: "→E 4,3" }
    ],
  },
  'three-rules': {
    label: 'Proof using conjunction and conditional rules',
    lines: [
      { wffstr: "P → (Q ∧ R)", jstr: "Pr" },
      { wffstr: "P", jstr: "Pr" },
      { wffstr: "S", jstr: "Pr" },
      { wffstr: "Q ∧ R", jstr: "→E 1,2" },
      { wffstr: "R", jstr: "∧E 4" },
      { wffstr: "R ∧ S", jstr: "∧I 5,3" }
    ],
  },
  'conditional-introduction': {
    label: 'Proof by conditional introduction',
    lines: [
      { wffstr: "P → Q", jstr: "Pr" },
      { wffstr: "Q → R", jstr: "Pr" },
      [
        { wffstr: "P ∧ S", jstr: "Hyp" },
        { wffstr: "P", jstr: "∧E 3" },
        { wffstr: "Q", jstr: "→E 1,4" },
        { wffstr: "R", jstr: "→E 2,5" }
      ],
      { wffstr: "(P ∧ S) → R", jstr: "→I 3-6" }
    ],
  },
  'proof-by-cases': {
    label: 'Proof by disjunction elimination',
    lines: [
      { wffstr: "T ∨ U", jstr: "Pr" },
      { wffstr: "T → V", jstr: "Pr" },
      { wffstr: "U → V", jstr: "Pr" },
      [
        { wffstr: "T", jstr: "Hyp" },
        { wffstr: "V", jstr: "→E 2,4" }
      ],
      [
        { wffstr: "U", jstr: "Hyp" },
        { wffstr: "V", jstr: "→E 3,6" }
      ],
      { wffstr: "V", jstr: "∨E 1,4-5,6-7" }
    ],
  },
  'biconditional-introduction': {
    label: 'Proof by biconditional introduction',
    lines: [
      { wffstr: "L ↔ M", jstr: "Pr" },
      [
        { wffstr: "M", jstr: "Hyp" },
        { wffstr: "L", jstr: "↔E 1,2" }
      ],
      [
        { wffstr: "L", jstr: "Hyp" },
        { wffstr: "M", jstr: "↔E 1,4" }
      ],
      { wffstr: "M ↔ L", jstr: "↔I 2-3,4-5" }
    ],
  },
  'negation-introduction': {
    label: 'Proof by negation introduction',
    lines: [
      { wffstr: "F → G", jstr: "Pr" },
      { wffstr: "F → ¬G", jstr: "Pr" },
      [
        { wffstr: "F", jstr: "Hyp" },
        { wffstr: "G", jstr: "→E 1,3" },
        { wffstr: "¬G", jstr: "→E 2,3" },
        { wffstr: "⊥", jstr: "¬E 4,5" }
      ],
      { wffstr: "¬F", jstr: "¬I 3-6" }
    ],
  },
  'indirect-proof': {
    label: 'Indirect proof of H',
    lines: [
      { wffstr: "¬H → J", jstr: "Pr" },
      { wffstr: "¬J", jstr: "Pr" },
      [
        { wffstr: "¬H", jstr: "Hyp" },
        { wffstr: "J", jstr: "→E 1,3" },
        { wffstr: "⊥", jstr: "¬E 4,2" }
      ],
      { wffstr: "H", jstr: "IP 3-5" }
    ],
  },
  'explosion': {
    label: 'Proof using explosion',
    lines: [
      { wffstr: "A", jstr: "Pr" },
      { wffstr: "¬A", jstr: "Pr" },
      { wffstr: "⊥", jstr: "¬E 1,2" },
      { wffstr: "B", jstr: "X 3" }
    ],
  },
  'existential-introduction': {
    label: 'Proof by existential introduction',
    lines: [
      { wffstr: "∀x(F(x) ∧ G(x))", jstr: "Pr" },
      { wffstr: "F(a) ∧ G(a)", jstr: "∀E 1" },
      { wffstr: "G(a)", jstr: "∧E 2" },
      { wffstr: "∃x G(x)", jstr: "∃I 3" }
    ],
  },
  'universal-introduction': {
    label: 'Proof by universal introduction',
    lines: [
      { wffstr: "∀x(F(x) ∧ G(x))", jstr: "Pr" },
      { wffstr: "F(a) ∧ G(a)", jstr: "∀E 1" },
      { wffstr: "G(a)", jstr: "∧E 2" },
      { wffstr: "G(a) ∨ H(a)", jstr: "∨I 3" },
      { wffstr: "∀x(G(x) ∨ H(x))", jstr: "∀I 4" }
    ],
  },
  'existential-elimination': {
    label: 'Proof by existential elimination',
    lines: [
      { wffstr: "∃x(P(x) ∧ (P(x) → Q(a)))", jstr: "Pr" },
      [
        { wffstr: "P(b) ∧ (P(b) → Q(a))", jstr: "Hyp" },
        { wffstr: "P(b)", jstr: "∧E 2" },
        { wffstr: "P(b) → Q(a)", jstr: "∧E 2" },
        { wffstr: "Q(a)", jstr: "→E 4,3" }
      ],
      { wffstr: "Q(a)", jstr: "∃E 1,2-5" }
    ],
  },
};
