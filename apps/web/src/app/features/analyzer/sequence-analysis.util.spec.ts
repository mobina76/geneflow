import { analyzeSequence, parseSequence } from './sequence-analysis.util';

describe('DNA sequence parsing', () => {
  it('parses plain DNA input', () => {
    const parsed = parseSequence('ATGCCGTA');
    expect(parsed.format).toBe('plain');
    expect(parsed.sequence).toBe('ATGCCGTA');
    expect(parsed.header).toBeNull();
  });

  it('parses a FASTA header separately', () => {
    const parsed = parseSequence('>sample_01 human fragment\nATGC\nCGTA');
    expect(parsed.format).toBe('fasta');
    expect(parsed.header).toBe('sample_01 human fragment');
    expect(parsed.sequence).toBe('ATGCCGTA');
  });

  it('normalizes lowercase and ignores whitespace', () => {
    expect(parseSequence(' atg c\n\tcta ').sequence).toBe('ATGCCTA');
  });

  it('accepts all standard IUPAC ambiguous symbols', () => {
    const parsed = parseSequence('ATGCRYSWKMBDHVN');
    expect(parsed.invalidCharacters).toEqual([]);
    expect(parsed.sequence).toBe('ATGCRYSWKMBDHVN');
  });

  it('reports invalid characters with original 1-based positions', () => {
    const parsed = parseSequence('AT X?G');
    expect(parsed.invalidCharacters).toEqual([
      { character: 'X', position: 4 },
      { character: '?', position: 5 }
    ]);
    expect(parsed.sequence).toBe('ATX?G');
  });

  it('returns an empty sequence for empty input', () => {
    expect(parseSequence(' \n\t ').sequence).toBe('');
    expect(analyzeSequence(parseSequence(''))).toBeNull();
  });
});

describe('DNA sequence analysis', () => {
  it('calculates canonical counts and GC percentage', () => {
    const result = analyzeSequence(parseSequence('AATTGGCC'))!;
    expect(result.bases.A.count).toBe(2);
    expect(result.bases.T.count).toBe(2);
    expect(result.bases.G.count).toBe(2);
    expect(result.bases.C.count).toBe(2);
    expect(result.gcCount).toBe(4);
    expect(result.gcPercentage).toBe(50);
    expect(result.atPercentage).toBe(50);
  });

  it('excludes ambiguous symbols from GC and AT counts', () => {
    const result = analyzeSequence(parseSequence('ATGCNNRY'))!;
    expect(result.ambiguousCount).toBe(4);
    expect(result.gcPercentage).toBe(25);
    expect(result.atPercentage).toBe(25);
  });

  it('calculates the complement including IUPAC symbols', () => {
    expect(analyzeSequence(parseSequence('ATGCRYKMBVDHN'))!.complement).toBe('TACGYRMKVBHDN');
  });

  it('calculates the reverse complement', () => {
    expect(analyzeSequence(parseSequence('ATGCCGTA'))!.reverseComplement).toBe('TACGGCAT');
  });
});
