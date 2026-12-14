export function normalizeOutput(value, aligned = false) {
  if (aligned) return String(value).replace(/\r\n/g, "\n").trimEnd();
  return String(value).trim().split('\n').map(line => line.trim().replace(/\s+/g, ' ')).join('\n');
}

export function gradeSubmission(run, source, input, cases) {
  let replay;
  const results = cases.map(({ input: testInput, expected, label, description, aligned }) => {
    const result = run(source, testInput + '\n');
    if (testInput === input) replay = result;
    const { out, err } = result;
    return { label, description, input: testInput, expected, out, err, aligned, ok: !err && normalizeOutput(out, aligned) === normalizeOutput(expected, aligned) };
  });
  return { results, replay: replay ?? run(source, input + '\n') };
}
