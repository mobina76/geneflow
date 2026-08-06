import { Component, input } from '@angular/core';

@Component({
  selector: 'gf-logo',
  template: `<span class="logo" [class.compact]="compact()"><img src="logo-mark.svg" alt=""><span>Gene<span>Flow</span></span></span>`,
  styles: [`.logo{display:inline-flex;align-items:center;gap:.65rem;font-weight:760;font-size:1.25rem;letter-spacing:-.04em;color:var(--text-strong)}.logo img{width:2rem;height:2rem}.logo>span>span{color:var(--accent)}.compact>span{display:none}`]
})
export class LogoComponent { readonly compact = input(false); }
