import { Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { Activity, Project, Sample } from './models';

const PROJECTS: Project[] = [
  { id:'p1', code:'ONCO-24', name:'Pan-cancer atlas', description:'Multi-omics signatures across twelve solid tumor cohorts.', status:'Active', progress:72, samples:284, members:['AK','MS','JL'], updated:'12 min ago', accent:'#2dd4bf' },
  { id:'p2', code:'NEURO-08', name:'Rare variant discovery', description:'Whole-genome analysis for inherited neurodegenerative disease.', status:'Review', progress:89, samples:148, members:['AK','CN'], updated:'2 hr ago', accent:'#38bdf8' },
  { id:'p3', code:'MICRO-17', name:'Coastal microbiome', description:'Longitudinal metagenomic survey of marine microbial communities.', status:'Planning', progress:34, samples:96, members:['MS','DR','EK'], updated:'Yesterday', accent:'#a78bfa' },
  { id:'p4', code:'IMMUNE-31', name:'T-cell response map', description:'Single-cell RNA-seq profiling after immune checkpoint therapy.', status:'Active', progress:58, samples:412, members:['JL','AK','DR'], updated:'2 days ago', accent:'#22d3ee' }
];
const SAMPLES: Sample[] = [
  {id:'GF-2026-0184',donor:'DNR-4092',type:'RNA',organism:'H. sapiens',tissue:'Liver tumor',collected:'Aug 05, 2026',quality:9.4,status:'Sequenced',project:'Pan-cancer atlas',storage:'FZ-02 · R4 · B12',reads:'84.2M'},
  {id:'GF-2026-0183',donor:'DNR-4091',type:'DNA',organism:'H. sapiens',tissue:'Whole blood',collected:'Aug 05, 2026',quality:8.8,status:'Processing',project:'Rare variant discovery',storage:'FZ-01 · R2 · B08',reads:'—'},
  {id:'GF-2026-0182',donor:'SITE-C14',type:'Metagenome',organism:'Environmental',tissue:'Seawater',collected:'Aug 04, 2026',quality:7.6,status:'Quality check',project:'Coastal microbiome',storage:'FZ-03 · R1 · B03',reads:'31.8M'},
  {id:'GF-2026-0181',donor:'DNR-4089',type:'scRNA',organism:'H. sapiens',tissue:'PBMC',collected:'Aug 04, 2026',quality:9.1,status:'Sequenced',project:'T-cell response map',storage:'FZ-02 · R5 · B17',reads:'122.4M'},
  {id:'GF-2026-0180',donor:'DNR-4088',type:'RNA',organism:'H. sapiens',tissue:'Lung tumor',collected:'Aug 03, 2026',quality:6.9,status:'Stored',project:'Pan-cancer atlas',storage:'FZ-02 · R4 · B11',reads:'—'},
  {id:'GF-2026-0179',donor:'SITE-C13',type:'Metagenome',organism:'Environmental',tissue:'Sediment',collected:'Aug 02, 2026',quality:8.2,status:'Processing',project:'Coastal microbiome',storage:'FZ-03 · R1 · B02',reads:'—'}
];
@Injectable({providedIn:'root'}) export class MockProjectRepository { private projects=[...PROJECTS]; list():Observable<Project[]>{return of([...this.projects]).pipe(delay(550));} create(name:string,description:string):Observable<Project>{const p:Project={id:`mock-${Date.now()}-${this.projects.length+1}`,code:`NEW-${String(this.projects.length+1).padStart(2,'0')}`,name,description,status:'Planning',progress:4,samples:0,members:['AK'],updated:'Just now',accent:'#2dd4bf'};this.projects.unshift(p);return of(p).pipe(delay(700));}}
@Injectable({providedIn:'root'}) export class MockSampleRepository { list():Observable<Sample[]>{return of([...SAMPLES]).pipe(delay(500));}}
@Injectable({providedIn:'root'}) export class MockActivityRepository { list():Activity[]{return [{icon:'sequence',title:'Sequencing completed',detail:'48 samples · Pan-cancer atlas',time:'12m'},{icon:'sample',title:'New samples accessioned',detail:'Batch GF-2026-0180—0184',time:'1h'},{icon:'pipeline',title:'Variant calling finished',detail:'NEURO-08 · 99.7% successful',time:'3h'},{icon:'member',title:'Maya joined a project',detail:'T-cell response map',time:'Yesterday'}];}}
