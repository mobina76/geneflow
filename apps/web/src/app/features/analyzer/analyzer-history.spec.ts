import { AnalysisHistoryEntry } from './analyzer.models';
import { deserializeHistory, serializeHistory } from './analyzer.services';

const entry = (id: string): AnalysisHistoryEntry => ({
  id, analyzedAt: '2026-08-07T00:00:00.000Z', label: `Sequence ${id}`, format: 'fasta',
  length: 120, gcPercentage: 52.5, atPercentage: 47.5, ambiguousCount: 0,
  classification: 'Balanced GC content'
});

describe('analyzer history serialization', () => {
  it('serializes and restores typed summary metadata', () => {
    expect(deserializeHistory(serializeHistory([entry('one')]))).toEqual([entry('one')]);
  });

  it('keeps only the five most recent entries', () => {
    const entries = ['1', '2', '3', '4', '5', '6'].map(entry);
    expect(deserializeHistory(serializeHistory(entries)).map(item => item.id)).toEqual(['1', '2', '3', '4', '5']);
  });

  it('recovers safely from corrupted storage', () => {
    expect(deserializeHistory('{not-json')).toEqual([]);
    expect(deserializeHistory('{"unexpected":true}')).toEqual([]);
  });

  it('discards malformed entries', () => {
    expect(deserializeHistory(JSON.stringify([{ id: 'missing-fields' }]))).toEqual([]);
  });
});
