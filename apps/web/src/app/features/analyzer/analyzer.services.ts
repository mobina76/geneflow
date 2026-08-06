import { Injectable } from '@angular/core';
import { AnalysisHistoryEntry, ParsedSequence, SequenceAnalysis } from './analyzer.models';
import { analyzeSequence } from './sequence-analysis.util';

const HISTORY_KEY = 'geneflow.analyzer.history.v1';

export function deserializeHistory(raw: string | null): AnalysisHistoryEntry[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is AnalysisHistoryEntry =>
      !!item && typeof item === 'object' &&
      typeof item.id === 'string' && typeof item.analyzedAt === 'string' &&
      typeof item.label === 'string' && (item.format === 'plain' || item.format === 'fasta') &&
      typeof item.length === 'number' && typeof item.gcPercentage === 'number' &&
      typeof item.atPercentage === 'number' && typeof item.ambiguousCount === 'number' &&
      ['Lower GC content', 'Balanced GC content', 'Higher GC content'].includes(item.classification)
    ).slice(0, 5);
  } catch { return []; }
}

export function serializeHistory(entries: AnalysisHistoryEntry[]): string { return JSON.stringify(entries.slice(0, 5)); }

@Injectable({ providedIn: 'root' })
export class LocalSequenceAnalysisService {
  analyze(parsed: ParsedSequence): SequenceAnalysis | null { return analyzeSequence(parsed); }
}

@Injectable({ providedIn: 'root' })
export class AnalyzerHistoryStore {
  load(): AnalysisHistoryEntry[] { return deserializeHistory(localStorage.getItem(HISTORY_KEY)); }
  save(entries: AnalysisHistoryEntry[]): void {
    try { localStorage.setItem(HISTORY_KEY, serializeHistory(entries)); } catch { /* Storage may be unavailable; analysis still works. */ }
  }
}
