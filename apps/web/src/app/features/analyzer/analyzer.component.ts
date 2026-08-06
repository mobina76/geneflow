import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AnalysisHistoryEntry, MAX_SEQUENCE_INPUT_SIZE, SequenceAnalysis } from './analyzer.models';
import { AnalyzerHistoryStore, LocalSequenceAnalysisService } from './analyzer.services';
import { formatSequenceGroups, parseSequence } from './sequence-analysis.util';

const EXAMPLE_SEQUENCE = `>GF_DEMO_001 TP53 exon fragment | research example
ATGGAGGAGCCGCAGTCAGATCCTAGCGTCGAGCCCCCTCTGAGTCAGGAAACATTTTCAG
ACCTATGGAAACTACTTCCTGAAAACAACGTTCTGTCCCCCTTGCCGTCCCAAGCAATGGA
TGATTTGATGCTGTCCCCGGACGATATTGAACAATGGTTCACTGAAGACCCAGGTCCAGAT`;

@Component({
  selector: 'gf-analyzer',
  imports: [FormsModule, DecimalPipe, DatePipe],
  templateUrl: './analyzer.component.html',
  styleUrl: './analyzer.component.scss'
})
export class AnalyzerComponent {
  private readonly analyzer = inject(LocalSequenceAnalysisService);
  private readonly historyStore = inject(AnalyzerHistoryStore);
  readonly maxSize = MAX_SEQUENCE_INPUT_SIZE;
  readonly input = signal('');
  readonly filename = signal<string | null>(null);
  readonly fileSize = signal<number | null>(null);
  readonly fileLoading = signal(false);
  readonly fileError = signal<string | null>(null);
  readonly dragging = signal(false);
  readonly hasAnalyzed = signal(false);
  readonly copied = signal<'sequence' | 'complement' | 'reverse-complement' | null>(null);
  readonly selectedHistory = signal<AnalysisHistoryEntry | null>(null);
  readonly history = signal<AnalysisHistoryEntry[]>(this.historyStore.load());
  readonly parsed = computed(() => parseSequence(this.input()));
  readonly result = signal<SequenceAnalysis | null>(null);
  readonly previewLines = computed(() => this.result() ? formatSequenceGroups(this.result()!.sequence.slice(0, 500)) : []);
  readonly inputCount = computed(() => this.input().length);
  readonly canAnalyze = computed(() => !!this.parsed().sequence && !this.parsed().invalidCharacters.length && !this.parsed().exceedsLimit && !this.fileLoading());
  readonly inputError = computed(() => {
    const parsed = this.parsed();
    if (this.fileError()) return this.fileError();
    if (parsed.exceedsLimit) return `Input exceeds the ${this.formatBytes(this.maxSize)} browser limit.`;
    if (parsed.invalidCharacters.length) return `${parsed.invalidCharacters.length} invalid character${parsed.invalidCharacters.length === 1 ? '' : 's'} detected.`;
    if (this.hasAnalyzed() && !parsed.sequence) return 'Enter a DNA sequence before running analysis.';
    return null;
  });

  analyze(): void {
    this.hasAnalyzed.set(true);
    const result = this.analyzer.analyze(this.parsed());
    this.result.set(result);
    if (!result) return;
    const entry: AnalysisHistoryEntry = {
      id: `analysis-${Date.now()}`,
      analyzedAt: new Date().toISOString(),
      label: result.header || this.filename() || `Untitled sequence · ${result.length.toLocaleString()} bp`,
      format: this.parsed().format,
      length: result.length,
      gcPercentage: result.gcPercentage,
      atPercentage: result.atPercentage,
      ambiguousCount: result.ambiguousCount,
      classification: result.classification
    };
    this.history.update(items => [entry, ...items].slice(0, 5));
    this.historyStore.save(this.history());
  }

  clear(): void {
    this.input.set(''); this.filename.set(null); this.fileSize.set(null); this.fileError.set(null); this.result.set(null);
    this.hasAnalyzed.set(false); this.copied.set(null);
  }

  loadExample(): void { this.clear(); this.input.set(EXAMPLE_SEQUENCE); }

  onDragOver(event: DragEvent): void { event.preventDefault(); this.dragging.set(true); }
  onDragLeave(event: DragEvent): void { event.preventDefault(); this.dragging.set(false); }
  onDrop(event: DragEvent): void {
    event.preventDefault(); this.dragging.set(false);
    const file = event.dataTransfer?.files.item(0); if (file) void this.readFile(file);
  }
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.item(0); if (file) void this.readFile(file);
    input.value = '';
  }
  onDropKey(event: KeyboardEvent, picker: HTMLInputElement): void {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); picker.click(); }
  }

  async copy(kind: 'sequence' | 'complement' | 'reverse-complement', value: string): Promise<void> {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(value); copied = true; }
      else copied = this.fallbackCopy(value);
    } catch { copied = this.fallbackCopy(value); }
    if (copied) {
      this.copied.set(kind);
      setTimeout(() => { if (this.copied() === kind) this.copied.set(null); }, 1800);
    } else this.copied.set(null);
  }

  deleteHistory(id: string): void {
    this.history.update(items => items.filter(item => item.id !== id));
    if (this.selectedHistory()?.id === id) this.selectedHistory.set(null);
    this.historyStore.save(this.history());
  }

  formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  invalidSummary(): string {
    return this.parsed().invalidCharacters.slice(0, 8).map(item => `“${item.character}” at ${item.position.toLocaleString()}`).join(', ');
  }

  private async readFile(file: File): Promise<void> {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !['fasta', 'fa', 'fna', 'txt'].includes(extension)) {
      this.input.set(''); this.result.set(null); this.fileError.set('Unsupported file type. Choose a .fasta, .fa, .fna, or .txt file.'); this.hasAnalyzed.set(true);
      this.filename.set(file.name); this.fileSize.set(file.size);
      return;
    }
    this.fileLoading.set(true); this.fileError.set(null); this.result.set(null); this.hasAnalyzed.set(false);
    this.filename.set(file.name); this.fileSize.set(file.size);
    try { this.input.set(await file.text()); } finally { this.fileLoading.set(false); }
  }

  private fallbackCopy(value: string): boolean {
    const textarea = document.createElement('textarea');
    textarea.value = value; textarea.style.position = 'fixed'; textarea.style.opacity = '0';
    document.body.appendChild(textarea); textarea.select();
    const copied = document.execCommand('copy'); textarea.remove();
    return copied;
  }
}
