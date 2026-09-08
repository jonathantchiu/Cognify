const LETTER_INDEX = { a: 0, b: 1, c: 2, d: 3 }
const normalize = (s) => s?.replace(/^[A-Da-d][.):\s]+/, '').trim().toLowerCase()

// The model is told to echo the exact choice text, but be forgiving about
// "B", "b)", or minor whitespace/case differences.
export function findCorrectChoice(q) {
  if (q.choices.includes(q.answer)) return q.answer
  const idx = LETTER_INDEX[q.answer?.trim().toLowerCase()]
  if (idx !== undefined && q.choices[idx]) return q.choices[idx]
  const norm = normalize(q.answer)
  return q.choices.find((c) => normalize(c) === norm) ?? q.choices[0]
}
