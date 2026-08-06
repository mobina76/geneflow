export const MAX_SEQUENCE_INPUT_SIZE = 1_000_000;
export const CANONICAL_BASES = ['A', 'T', 'G', 'C'] as const;
export const IUPAC_AMBIGUOUS_BASES = ['R', 'Y', 'S', 'W', 'K', 'M', 'B', 'D', 'H', 'V', 'N'] as const;

export type CanonicalBase = typeof CANONICAL_BASES[number];

export interface InvalidNucleotide {
  character: string;
  position: number;
}

export interface ParsedSequence {
  header: string | null;
  sequence: string;
  format: 'plain' | 'fasta';
  invalidCharacters: InvalidNucleotide[];
  inputLength: number;
  exceedsLimit: boolean;
}

export interface BaseMetric {
  base: CanonicalBase;
  count: number;
  percentage: number;
}

export interface SequenceAnalysis {
  header: string | null;
  sequence: string;
  length: number;
  bases: Record<CanonicalBase, BaseMetric>;
  ambiguousCount: number;
  gcCount: number;
  gcPercentage: number;
  atCount: number;
  atPercentage: number;
  reverse: string;
  complement: string;
  reverseComplement: string;
  approximateMolecularWeightDa: number;
  classification: 'Lower GC content' | 'Balanced GC content' | 'Higher GC content';
  classificationNote: string;
}

export interface AnalysisHistoryEntry {
  id: string;
  analyzedAt: string;
  label: string;
  format: 'plain' | 'fasta';
  length: number;
  gcPercentage: number;
  atPercentage: number;
  ambiguousCount: number;
  classification: SequenceAnalysis['classification'];
}
