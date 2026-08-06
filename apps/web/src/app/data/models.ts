export type ProjectStatus = 'Active' | 'Planning' | 'Review' | 'Completed';
export interface Project { id: string; code: string; name: string; description: string; status: ProjectStatus; progress: number; samples: number; members: string[]; updated: string; accent: string; }
export type SampleStatus = 'Sequenced' | 'Processing' | 'Quality check' | 'Stored';
export interface Sample { id: string; donor: string; type: string; organism: string; tissue: string; collected: string; quality: number; status: SampleStatus; project: string; storage: string; reads: string; }
export interface Activity { icon: string; title: string; detail: string; time: string; }
