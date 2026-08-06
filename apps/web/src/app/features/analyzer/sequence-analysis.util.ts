import {
  CANONICAL_BASES,
  IUPAC_AMBIGUOUS_BASES,
  MAX_SEQUENCE_INPUT_SIZE,
  ParsedSequence,
  SequenceAnalysis
} from './analyzer.models';

const validBases = new Set<string>([...CANONICAL_BASES, ...IUPAC_AMBIGUOUS_BASES]);
const complementMap: Record<string, string> = {
  A: 'T', T: 'A', G: 'C', C: 'G',
  R: 'Y', Y: 'R', S: 'S', W: 'W', K: 'M', M: 'K',
  B: 'V', V: 'B', D: 'H', H: 'D', N: 'N'
};

export function parseSequence(input: string): ParsedSequence {
  const exceedsLimit = input.length > MAX_SEQUENCE_INPUT_SIZE;
  const source = exceedsLimit ? input.slice(0, MAX_SEQUENCE_INPUT_SIZE) : input;
  const firstNonWhitespace = source.search(/\S/);
  const isFasta = firstNonWhitespace >= 0 && source[firstNonWhitespace] === '>';
  let header: string | null = null;
  const skippedPositions = new Set<number>();

  if (isFasta) {
    const lineEnd = source.indexOf('\n', firstNonWhitespace);
    const headerEnd = lineEnd === -1 ? source.length : lineEnd;
    header = source.slice(firstNonWhitespace + 1, headerEnd).replace(/\r$/, '').trim() || null;
    for (let index = firstNonWhitespace; index < headerEnd; index++) skippedPositions.add(index);
  }

  let sequence = '';
  const invalidCharacters: ParsedSequence['invalidCharacters'] = [];
  for (let index = 0; index < source.length; index++) {
    if (skippedPositions.has(index)) continue;
    const character = source[index];
    if (/\s/.test(character)) continue;
    const normalized = character.toUpperCase();
    sequence += normalized;
    if (!validBases.has(normalized)) invalidCharacters.push({ character, position: index + 1 });
  }

  return { header, sequence, format: isFasta ? 'fasta' : 'plain', invalidCharacters, inputLength: input.length, exceedsLimit };
}

export function analyzeSequence(parsed: ParsedSequence): SequenceAnalysis | null {
  if (!parsed.sequence || parsed.invalidCharacters.length || parsed.exceedsLimit) return null;
  const counts = { A: 0, T: 0, G: 0, C: 0 };
  for (const base of parsed.sequence) {
    if (base in counts) counts[base as keyof typeof counts]++;
  }
  const length = parsed.sequence.length;
  const percentage = (count: number) => (count / length) * 100;
  const gcCount = counts.G + counts.C;
  const atCount = counts.A + counts.T;
  const ambiguousCount = length - gcCount - atCount;
  const gcPercentage = percentage(gcCount);
  const classification = gcPercentage < 40 ? 'Lower GC content' : gcPercentage > 60 ? 'Higher GC content' : 'Balanced GC content';
  const classificationNote = classification === 'Lower GC content'
    ? 'This sequence has a relatively AT-rich composition. Interpret in the context of organism, region, and assay.'
    : classification === 'Higher GC content'
      ? 'This sequence has a relatively GC-rich composition. Laboratory and computational handling may require context-specific care.'
      : 'GC and AT content are within a broad intermediate range. This is a descriptive composition label only.';
  const complement = [...parsed.sequence].map(base => complementMap[base]).join('');
  return {
    header: parsed.header,
    sequence: parsed.sequence,
    length,
    bases: {
      A: { base: 'A', count: counts.A, percentage: percentage(counts.A) },
      T: { base: 'T', count: counts.T, percentage: percentage(counts.T) },
      G: { base: 'G', count: counts.G, percentage: percentage(counts.G) },
      C: { base: 'C', count: counts.C, percentage: percentage(counts.C) }
    },
    ambiguousCount,
    gcCount,
    gcPercentage,
    atCount,
    atPercentage: percentage(atCount),
    reverse: [...parsed.sequence].reverse().join(''),
    complement,
    reverseComplement: [...complement].reverse().join(''),
    approximateMolecularWeightDa: length * 330,
    classification,
    classificationNote
  };
}

export function formatSequenceGroups(sequence: string, groupSize = 10, groupsPerLine = 5): Array<{ position: number; groups: string[] }> {
  const lines: Array<{ position: number; groups: string[] }> = [];
  const lineSize = groupSize * groupsPerLine;
  for (let start = 0; start < sequence.length; start += lineSize) {
    const groups: string[] = [];
    for (let offset = 0; offset < lineSize && start + offset < sequence.length; offset += groupSize) groups.push(sequence.slice(start + offset, start + offset + groupSize));
    lines.push({ position: start + 1, groups });
  }
  return lines;
}
