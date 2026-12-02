/* All numeric experiment values are read from the exported artifact bundle. */
'use strict';
(() => {
const D=window.BLOG_DATA, $=s=>document.querySelector(s);
if(!D){$('#hero-teaser-svg').textContent='Data could not be loaded. Please serve this folder over HTTP.';return;}
const C={dead:'#CBD5E1',coral:'#C86D5B',slate:'#4A7C9B',sage:'#5B8A72',anchor:'#334155',muted:'#64748B',grid:'#E2E8F0',gray:'#94A3B8',noise:'#E5B8AF'};
const names={office:'Clean OfficeQA',sheet:'SpreadsheetBench',pooled:'Pooled benchmarks'};
const labels={greedy_1rollout:'Greedy',lexicase_1d:'Lexicase',ours_2d_v8:'2D + NPMLE'};
const arms=Object.keys(labels), colors=[C.coral,C.gray,C.slate];
const fmt=(x,n=2)=>Number.isFinite(x)?x.toFixed(n):'—', pct=(x,n=2)=>fmt(x*100,n)+'%', pp=x=>(x>0?'+':'')+fmt(x)+' pp';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=(x,y,t,cls='',extra='')=>`<text x="${x}" y="${y}" class="${cls}" ${extra}>${esc(t)}</text>`;
const line=(x,y,x2,y2,color=C.grid,extra='')=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${color}" ${extra}/>`;
const rect=(x,y,w,h,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const svg=(w,h,body,label)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
const legend=entries=>'<div class="legend">'+entries.map(([n,c])=>`<span><i style="--swatch:${c}"></i>${esc(n)}</span>`).join('')+'</div>';
const pills=(group,items,value)=>`<div class="pills" role="group" aria-label="${group}">${items.map(([v,l])=>`<button type="button" data-group="${group}" data-value="${v}" aria-pressed="${v===value}">${l}</button>`).join('')}</div>`;
const benchItems=[['office','OfficeQA'],['sheet','SpreadsheetBench']];
function row(b,p,m,method,readout){const r=D.v8.find(r=>r.benchmark===b&&r.protocol===p&&r.multiplier===m&&r.method===method&&r.readout===readout);if(!r)throw new Error(`Missing data: ${b}/${p}/${m}/${method}/${readout}`);return r;}
function hero(){let s='';for(const [i,b]of ['office','sheet'].entries()){
 const d=D.online[b],anc=d.anchor.test,values=arms.flatMap(a=>[d.arms[a].in_loop,d.arms[a].val,d.arms[a].test]).concat(anc);
 const lo=Math.floor((Math.min(...values)-.008)*100)/100,hi=Math.ceil((Math.max(...values)+.008)*100)/100;
 const ox=i*460,xs=[ox+55,ox+190,ox+325],y=v=>76+(hi-v)/(hi-lo)*165;
 s+=text(ox+28,22,names[b],'chart-title')+text(ox+28,41,`${d.tasks} sealed test tasks · independent Y-axis`,'tiny');
 s+=line(ox+28,57,ox+49,57,C.anchor,'stroke-dasharray="4 4"')+text(ox+55,60,'Untouched test anchor: '+pct(anc),'tiny');
 s+=rect(ox+50,76,275,y(anc)-76,'#EEF5F1','opacity=".65"')+rect(ox+50,y(anc),275,241-y(anc),'#FBF1EE','opacity=".7"')+text(ox+55,73,'Net generalization gain','tiny',`style="fill:${C.sage}"`)+text(ox+55,255,'Worse than doing nothing','tiny',`style="fill:${C.coral}"`);
 for(let k=0;k<=3;k++){const v=lo+(hi-lo)*k/3;s+=line(ox+50,y(v),ox+325,y(v))+text(ox+43,y(v)+3,pct(v,1),'axis','text-anchor="end"');}
 s+=line(ox+50,y(anc),ox+327,y(anc),C.anchor,'stroke-dasharray="4 4"');
 const labelY=arms.map(a=>({a,y:y(d.arms[a].test)})).sort((a,b)=>a.y-b.y);
 for(let k=1;k<labelY.length;k++)labelY[k].y=Math.max(labelY[k].y,labelY[k-1].y+17);
 for(const [j,a]of arms.entries()){
  const r=d.arms[a],vs=[r.in_loop,r.val,r.test],points=vs.map((v,k)=>[xs[k],y(v)]);s+=`<g class="hero-series" data-hero-arm="${a}">`; 
  s+=`<polyline points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${colors[j]}" stroke-width="${j===2?2.8:1.7}" ${j===1?'stroke-dasharray="5 3"':''}/>`;
  points.forEach(([x,yy])=>s+=circle(x,yy,3.2,colors[j]));
  const ly=labelY.find(p=>p.a===a).y;s+=line(xs[2]+5,y(vs[2]),xs[2]+16,ly,colors[j])+text(xs[2]+21,ly+4,pct(vs[2]),'metric',`style="fill:${colors[j]};font-size:11px"`);
  s+=`<polyline class="hero-hit" data-hero-focus="${a}" points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="transparent" stroke-width="14"/>`;
  if(a==='greedy_1rollout'){const mx=(xs[0]+xs[1])/2,my=(points[0][1]+points[1][1])/2+19;s+=`<g class="hero-detail">`+rect(mx-67,my-13,134,19,'white','rx="3"')+text(mx,my,`${pp(r.shrinkage_pp)} shrinkage`,'tiny',`text-anchor="middle" style="fill:${C.coral}"`)+`</g>`;}
  s+='</g>';
 }
 ['In-loop','Val M=8','Locked test'].forEach((a,j)=>s+=text(xs[j],272,a,'axis','text-anchor="middle"'));
 }const ps=D.paired.filter(p=>p.benchmark==='pooled');
 $('#hero-teaser-svg').innerHTML='<div class="hero-legend" role="group" aria-label="Highlight an evaluator">'+arms.map((a,i)=>`<button type="button" data-hero-focus="${a}"><i style="--swatch:${colors[i]}"></i>${labels[a]}</button>`).join('')+'</div>'+ `<div class="chart-scroll">${svg(920,290,s,'In-loop, independent validation, and sealed test performance. Each benchmark uses an independently labeled Y-axis.')}</div><div class="summary-strip">Pooled sealed test · ${ps.map(p=>`<strong>${pp(p.delta_pp)}</strong> vs. ${p.comparison} (two-sided p = ${fmt(p.p_two_sided,4)})`).join(' &nbsp; · &nbsp; ')}</div><p class="chart-note">Shading compares sealed-test endpoints with the untouched test anchor. In-loop and Val M=8 scores use the validation split. Hover or focus an evaluator to inspect it.</p>`;
 const host=$('#hero-teaser-svg');
 function highlight(arm){host.querySelectorAll('.hero-series').forEach(g=>{g.style.opacity=!arm||g.dataset.heroArm===arm?'1':'.16';g.querySelectorAll('.hero-detail').forEach(t=>t.style.opacity=arm===g.dataset.heroArm?'1':'0');});}
 host.querySelectorAll('[data-hero-focus]').forEach(el=>{el.addEventListener('pointerenter',()=>highlight(el.dataset.heroFocus));el.addEventListener('pointerleave',()=>highlight(null));el.addEventListener('focus',()=>highlight(el.dataset.heroFocus));el.addEventListener('blur',()=>highlight(null));});
}
const state={heat:'office',alloc:'office',budget:2,gate:'npmle',tab:'offline',protocol:'bern_raw'};
function heatmap(){const m=D.matrices[state.heat],rows=m.values.length,cols=m.task_ids.length,ox=44,oy=75,cw=820/cols,ch=10.5;let s=text(ox,22,'TASKS · sorted by observed pass rate','tiny')+text(ox,42,'Harder','tiny')+text(850,42,'Easier','tiny');
 const tc={dead0:C.dead,dead1:C.dead,noise:C.noise,signal:C.sage};
 m.task_types.forEach((t,i)=>{s+=rect(ox+i*cw,53,cw-1,6,tc[t]);if(i%5===0)s+=text(ox+(i+.5)*cw,oy+rows*ch+18,String(i+1),'axis','text-anchor="middle"');});
 const mix=(a,b,t)=>'#'+[0,1,2].map(i=>Math.round(parseInt(a.slice(i*2+1,i*2+3),16)*(1-t)+parseInt(b.slice(i*2+1,i*2+3),16)*t).toString(16).padStart(2,'0')).join('');
 m.values.forEach((r,i)=>{if(i%5===0)s+=text(ox-9,oy+i*ch+8,String(i+1),'axis','text-anchor="end"');r.forEach((v,j)=>{const col=v<.5?mix('#F1F5F9','#B8D0DF',v*2):mix('#B8D0DF',C.slate,(v-.5)*2);s+=rect(ox+j*cw,oy+i*ch,cw-1,ch-1,col,`class="heat-cell" data-row="${i}" data-col="${j}" tabindex="${i===0&&j===0?0:-1}" aria-label="Candidate ${i+1}, task ${j+1}, ${v*8} of 8 successes"`);});});
 s+=`<g id="heat-crosshair" pointer-events="none"></g>`;
 const clean=D.baselines[state.heat],n=clean.always0+clean.always1+clean.mixed;
 $('#heatmap-widget').innerHTML=`<div class="controls">${pills('heat-benchmark',[['office','OfficeQA · 30 × 49'],['sheet','SpreadsheetBench · 26 × 39']],state.heat)}<span class="control-label">8 repeats per cell</span></div>`+legend([['Observed dead-0 / dead-1',C.dead],['Coin-flip noise',C.noise],['Discriminative signal',C.sage]])+`<div class="chart-scroll">${svg(900,oy+rows*ch+38,s,'Candidate-by-task repeated evaluation heatmap')}</div><div class="summary-strip">${cols} tasks: ${m.counts.dead0} dead-0 · ${m.counts.noise} noise · ${m.counts.signal} signal · ${m.counts.dead1} dead-1<br>Separate clean baseline audit: ${pct((clean.always0+clean.always1)/n,1)} observed stable across eight repeats. Matrix colors show 0/8 (light) to 8/8 (dark). Display classification: noise means τ² ≤ 0.005; this grouping is separate from the allocator’s ANOVA labels.</div>`;
 const tip=$('#chart-tooltip'),cells=$('#heatmap-widget').querySelectorAll('.heat-cell');
 function show(cell,event){const i=+cell.dataset.row,j=+cell.dataset.col;$('#heat-crosshair').innerHTML=rect(ox,oy+i*ch,cols*cw,ch,'none','class="focus-guide"')+rect(ox+j*cw,oy,cw,rows*ch,'none','class="focus-guide"');tip.innerHTML=`<strong>Candidate #${i+1}</strong> · mean ${pct(m.candidate_means[i],1)}<br>Task #${j+1} · ${esc(m.task_ids[j])}<br>Class: ${m.task_types[j]}<br>Cell: ${m.values[i][j]*8}/8 · ${pct(m.values[i][j],1)}<br>Within variance σ²: ${fmt(m.within_var[j],5)}<br>Signal τ²: ${fmt(m.tau2[j],5)}`;tip.hidden=false;const box=cell.getBoundingClientRect(),x=event?.clientX??box.x,y=event?.clientY??box.y;tip.style.left=Math.max(8,Math.min(x+14,innerWidth-300))+'px';tip.style.top=Math.max(8,Math.min(y+14,innerHeight-190))+'px';}
 cells.forEach(cell=>{cell.addEventListener('pointermove',e=>show(cell,e));cell.addEventListener('focus',()=>show(cell));cell.addEventListener('pointerleave',hide);cell.addEventListener('blur',hide);cell.addEventListener('keydown',e=>{let i=+cell.dataset.row,j=+cell.dataset.col;if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();i=Math.max(0,Math.min(rows-1,i+(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)));j=Math.max(0,Math.min(cols-1,j+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)));cell.tabIndex=-1;const target=cells[i*cols+j];target.tabIndex=0;target.focus();});});
 function hide(){tip.hidden=true;const g=$('#heat-crosshair');if(g)g.innerHTML='';}
}
function fork(){const f=D.fork,o=f.overall;let s=text(0,20,'Outcome flips','chart-title')+text(330,20,'Bias by fork turn','chart-title');
 [[o.parent1_flip_rate,o.parent1_flips_to_wrong,o.parent1_n,'Parent solved → wrong',C.coral],[o.parent0_flip_rate,o.parent0_flips_to_right,o.parent0_n,'Parent failed → solved',C.sage]].forEach(([rate,k,n,l,c],i)=>{const y=50+i*68;s+=text(0,y,l,'tiny')+rect(0,y+12,240,10,C.grid)+rect(0,y+12,240*rate,10,c)+text(0,y+42,`${pct(rate)} · ${k}/${n} units`,'metric');});
 const turns=Object.entries(f.by_fork_turn);turns.forEach(([t,v],i)=>{const x=334+i*43,h=-v.fork_minus_M8*135;s+=rect(x,58,25,h,C.coral)+text(x+12,48,t,'axis','text-anchor="middle"')+text(x+12,Math.max(77,58+h+15),fmt(v.fork_minus_M8*100,1),'axis','text-anchor="middle"');});s+=line(330,58,640,58)+text(330,190,'Overall '+pp(o.fork_minus_M8*100),'metric')+text(330,210,'LOPO Spearman ρ = '+fmt(f.variants.beta_lopo.spearman,3),'tiny');
 $('#fork-bias-chart').innerHTML=`<div class="chart-scroll">${svg(660,230,s,'Fork outcome flips and negative bias by fork turn')}</div><div class="fork-metrics"><span><strong>−${fmt(D.fork.token_savings_pct,1)}%</strong>Incremental fork tokens</span><span><strong>ρ = ${fmt(f.variants.beta_lopo.spearman,3)}</strong>Candidate-ranking correlation</span></div>`;
}
let allocationFrame=0;
function stopAllocation(){cancelAnimationFrame(allocationFrame);allocationFrame=0;const g=$('#allocation-particles');if(g)g.innerHTML='';const b=$('#allocation-replay');if(b){b.setAttribute('aria-pressed','false');b.textContent='Replay allocation';}}
function allocation(){stopAllocation();const b=state.alloc,mult=[1,2,4,8][state.budget],m=D.matrices[b],ours=row(b,'bern_raw',mult,'v6_2b_npmlepromote','raw_lcb'),lex=row(b,'bern_raw',mult,'lexicase_bandit','raw_mean'),uni=row(b,'bern_raw',mult,'uniform_k','raw_mean');
 const dead=m.task_types.map(t=>t==='dead0'||t==='dead1'),base=m.within_var.map((v,i)=>Math.max(v,1e-9)*(dead[i]?.05:1));
 const deadTotal=base.reduce((s,v,i)=>s+(dead[i]?v:0),0),liveTotal=base.reduce((s,v,i)=>s+(!dead[i]?v:0),0),share=ours.dead_retest_share_mean;
 const weights=base.map((v,i)=>dead[i]?v/deadTotal*share:v/liveTotal*(1-share));const extra=m.task_ids.length*(mult-1),count=weights.map(w=>1+w*extra),high=Math.max(mult,...count),bw=820/count.length;
 let s='';[[0,'1D · equal task coverage',()=>mult],[155,'2D · noise × disagreement weights',i=>count[i]]].forEach(([oy,l,fn])=>{s+=text(40,oy+19,l,'chart-title');m.task_types.forEach((t,i)=>{const h=fn(i)/high*95;const col=dead[i]?C.dead:t==='noise'?C.noise:C.sage;s+=rect(40+i*bw,oy+127-h,bw-2,h,col,`class="alloc-bar" data-task="${i}" tabindex="0" aria-label="Task ${esc(m.task_ids[i])}: ${m.task_types[i]} allocation weight"`);});s+=line(40,oy+128,860,oy+128);});
 s+='<g id="allocation-particles" pointer-events="none"></g>';
 const kpis=[['Selection regret',fmt(ours.regret_pp_mean,3)+' pp',`Uniform ${fmt(uni.regret_pp_mean,3)} · Lexicase ${fmt(lex.regret_pp_mean,3)} pp`],['Top-1 selection',pct(ours.top1_mean,1),`Uniform ${pct(uni.top1_mean,1)} · Lexicase ${pct(lex.top1_mean,1)}`],['Dead-task retests',mult===1?'No retests':pct(share,1),`Uniform ${pct(uni.dead_retest_share_mean,1)} · Lexicase ${pct(lex.dead_retest_share_mean,1)}`],['False-champion lock-in',pct(ours.persistent_false_champion_mean,1),`Uniform ${pct(uni.persistent_false_champion_mean,1)} · Lexicase ${pct(lex.persistent_false_champion_mean,1)}`]];
 $('#alloc-widget').innerHTML=`<div class="controls">${pills('allocation-benchmark',benchItems,b)}<label class="budget-control"><span class="control-label">BUDGET</span><input id="budget-slider" type="range" min="0" max="3" step="1" value="${state.budget}" aria-label="Evaluation budget" aria-valuetext="${mult} times candidate task panel"><output class="budget-value" for="budget-slider">${mult}×CT</output></label><button id="allocation-replay" class="replay-button" type="button" aria-pressed="false">Replay allocation</button></div>`+legend([['Observed dead',C.dead],['Noise',C.noise],['Signal',C.sage]])+`<div class="chart-scroll">${svg(900,300,s,'Equal coverage versus data-derived two-dimensional allocation weights')}</div><div class="replay-status" id="allocation-status" role="status">Weight-based illustration · not a recorded execution replay.</div><div class="kpis">${kpis.map(([l,v,n])=>`<div class="kpi"><div class="kpi-label">${l}</div><div class="kpi-value">${v}</div><div class="kpi-sub">${n}</div></div>`).join('')}</div><p class="chart-note">${mult===1?'Initial screen only: every candidate–task cell receives one observation.':'Weight view: observed within-task variance × disagreement, normalized to the measured dead-task retest share.'} These strips illustrate allocation intensity; they are not per-task execution counts. KPIs use the recorded raw-Bernoulli experiment.</p>`;
 const tip=$('#chart-tooltip');
 $('#alloc-widget').querySelectorAll('.alloc-bar').forEach(el=>{
  const show=e=>{const i=+el.dataset.task;tip.innerHTML=`<strong>Task ${esc(m.task_ids[i])}</strong><br>Class: ${m.task_types[i]}<br>1D total allocation share: ${pct(1/count.length)}<br>2D illustrated total share: ${pct(count[i]/(count.length*mult))}<br>2D extra-budget share: ${mult===1?'No retests':pct(weights[i])}<br>Normalized weights, not actual execution counts.`;tip.hidden=false;const box=el.getBoundingClientRect();tip.style.left=Math.max(8,Math.min((e?.clientX??box.x)+14,innerWidth-300))+'px';tip.style.top=Math.max(8,Math.min((e?.clientY??box.y)+14,innerHeight-190))+'px';};
  el.addEventListener('pointermove',show);el.addEventListener('focus',()=>show());el.addEventListener('pointerleave',()=>tip.hidden=true);el.addEventListener('blur',()=>tip.hidden=true);
 });
 $('#allocation-replay').addEventListener('click',()=>{
  if(allocationFrame){stopAllocation();$('#allocation-status').textContent='Replay stopped · weight-based illustration.';return;}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('#allocation-status').textContent='Reduced motion enabled: inspect the static weights and task tooltips.';return;}
  const button=$('#allocation-replay');button.textContent='Stop replay';button.setAttribute('aria-pressed','true');
  $('#allocation-status').textContent='Playing an 8-second weight illustration; dots are not recorded rollouts.';
  const cdf=[];weights.reduce((sum,w,i)=>(cdf[i]=sum+w),0);const start=performance.now();
  function frame(now){const elapsed=now-start;if(elapsed>=8000){stopAllocation();$('#allocation-status').textContent='Replay complete · weight-based illustration, not measured execution counts.';return;}
   let particles='';for(let j=0;j<12;j++){const age=(elapsed-j*110);if(age<0)continue;const cycle=Math.floor(age/950),t=(age%950)/950,q=((cycle*12+j)*.61803398875)%1;
    const uniform=Math.min(count.length-1,Math.floor(q*count.length)),target=mult===1?uniform:Math.max(0,cdf.findIndex(v=>v>=q));
    [uniform,target].forEach((idx,band)=>{const value=band?count[idx]:mult,ground=band*155+127-value/high*95,yy=band*155+32+(ground-(band*155+32))*t;particles+=circle(40+(idx+.5)*bw,yy,3,dead[idx]?C.gray:band?C.slate:C.coral);});}
   const layer=$('#allocation-particles');if(!layer){stopAllocation();return;}layer.innerHTML=particles;allocationFrame=requestAnimationFrame(frame);
  }allocationFrame=requestAnimationFrame(frame);
 });
 $('#budget-slider').addEventListener('input',e=>{const focus=document.activeElement===e.target;state.budget=+e.target.value;allocation();if(focus)$('#budget-slider').focus();});
}
function gate(){
 const sp=D.sparse,g=state.gate,raw=sp.k.at(-1)/8;
 const estimate=g==='laplace'?raw:g==='eb'?sp.eb_dl:sp.npmle;
 const color=g==='laplace'?C.coral:g==='eb'?C.coral:C.sage;
 const method=g==='laplace'?'v6':g==='eb'?'v7_coupled_ebpromote':'v6_2b_npmlepromote';
 const title=g==='laplace'?'Raw observation':g==='eb'?'EB posterior':'NPMLE posterior';
 const status=g==='laplace'?'Unadjusted empirical score':g==='eb'?'Over-shrunk':'Specialist preserved';
 const dist=g==='npmle'?sp.npmle_mass:g==='eb'?sp.grid.map(v=>Math.exp(-((v-sp.eb_center)**2)/(2*sp.eb_tau2))):sp.grid.map(v=>sp.k.filter(k=>Math.abs(k/8-v)<.0051).length);
 const max=Math.max(...dist);let spark='';dist.forEach((v,i)=>spark+=rect(4+i*3.3,68-v/max*58,2.9,v/max*58,color));spark+=line(4,69,337,69);
 const priorTitle=g==='npmle'?'Learned mixing distribution':g==='eb'?'Gaussian shape from fitted moments':'Observed peer distribution';
 const priorNote=g==='npmle'?'Exact NPMLE mass on the 101-point grid.':g==='eb'?'Illustrative shape; estimates use recorded DL shrinkage.':'Empirical scores of all 30 candidates.';
 let rows='';for(const bench of ['office','sheet']){
  rows+=`<div class="gate-benchmark">${names[bench]}</div>`;
  for(const [protocol,label]of [['bern_raw','Empirical'],['bern_eb','EB'],['bern_npmle','NPMLE']]){
   const before=row(bench,protocol,4,'v6','raw_lcb').persistent_false_champion_mean,after=row(bench,protocol,4,method,'raw_lcb').persistent_false_champion_mean;
   rows+=`<div class="gate-comparison-row"><span>${label}</span><div class="gate-rate-track" role="img" aria-label="${names[bench]}, ${label}: Laplace ${pct(before,1)}, selected gate ${pct(after,1)}"><i class="gate-rate-before" style="width:${before*100}%"></i><i class="gate-rate-after" style="width:${after*100}%;background:${color}"></i>${after===0?`<i class="gate-zero" style="background:${color}"></i>`:''}</div><span class="gate-before-value">${pct(before,1)}</span><strong style="color:${color}">${pct(after,1)}</strong></div>`;
  }
 }
 const notes={laplace:'The raw specialist score is shown without shrinkage. The comparison uses the recorded Laplace-LCB promotion baseline.',eb:'A population-centered estimate pulls the specialist down. The distribution sketch is illustrative; posterior values and failure rates are recorded results.',npmle:'A separate specialist component survives shrinkage, while the promotion gate reduces false-champion persistence. These are two complementary diagnostics.'};
 $('#gate-widget').innerHTML=`<div class="controls">${pills('promotion-gate',[['laplace','Laplace LCB'],['eb','Gaussian EB'],['npmle','NPMLE']],g)}</div>
 <div class="gate-comparison" style="--gate-color:${color}">
 <section class="gate-specialist" aria-label="Sparse specialist diagnostic"><h4>Does the specialist survive?</h4><p class="gate-subtitle">One specialist among 29 peers · observed 7/8</p>
 <div class="gate-score-pair"><div><span>Observed</span><strong class="gate-score-raw">${fmt(raw,3)}</strong></div><span class="gate-score-arrow" aria-hidden="true">→</span><div><span>${title}</span><strong>${fmt(estimate,3)}</strong></div></div>
 <div class="specialist-scale" role="img" aria-label="Observed score ${raw}, ${title} ${estimate}"><div class="specialist-rail"></div><div class="specialist-shift" style="left:${estimate*100}%;width:${(raw-estimate)*100}%"></div><i class="specialist-observed" style="left:${raw*100}%"></i><i class="specialist-estimate" style="left:${estimate*100}%"></i></div>
 <div class="gate-scale-labels"><span>0</span><span>Success probability</span><span>1</span></div>
 <div class="gate-outcome"><strong>${status}</strong><span>${g==='laplace'?'Reference score':fmt(estimate-raw,3)+' from observed'}</span></div>
 <div class="gate-prior"><span>${priorTitle}</span>${svg(342,76,spark,priorTitle)}<p>${priorNote}</p></div>
 </section>
 <section class="gate-rates" aria-label="Online false-champion comparison"><h4>Does the gate avoid false champions?</h4><p class="gate-subtitle">Online false-champion rate · 4×CT · lower is better</p>
 <div class="gate-comparison-row gate-row-header"><span>Truth</span><span></span><span>Laplace</span><span>Selected</span></div>${rows}
 <div class="gate-rate-legend"><span><i></i> Laplace baseline</span><span><i style="background:${color}"></i> Selected gate</span></div>
 </section></div><p class="gate-explanation">${notes[g]}</p>`;
}
const methods=[['uniform_k','raw_mean','Uniform',C.gray],['lexicase_bandit','raw_mean','Lexicase',C.coral],['v6','raw_lcb','2D + Laplace',C.anchor],['v6_2b_npmlepromote','raw_lcb','2D + NPMLE · raw LCB',C.slate],['v6_2b_npmlepromote','eb_dl_lcb1','2D + NPMLE · EB LCB',C.sage]];
function offline(){let s='';const p=state.protocol;for(const [z,b]of ['office','sheet'].entries()){
 const ox=z*460,xs=[ox+55,ox+165,ox+275,ox+385];const rows=D.v8.filter(r=>r.benchmark===b&&r.protocol===p&&methods.some(([m,q])=>m===r.method&&q===r.readout));const max=Math.max(...rows.map(r=>r.regret_pp_ci_high))*1.1,y=v=>255-v/max*190;
 s+=text(ox+40,28,names[b],'chart-title')+text(ox+40,48,'Selection regret (pp) · lower is better','tiny');
 for(let i=0;i<5;i++){const v=max*i/4;s+=line(ox+55,y(v),ox+390,y(v))+text(ox+45,y(v)+3,fmt(v,1),'axis','text-anchor="end"');}
 for(const [mi,[m,r,l,c]]of methods.entries()){const dash=['','6 3','2 3','','7 3 2 3'][mi];const series=[1,2,4,8].map(mult=>row(b,p,mult,m,r));const upper=series.map((q,i)=>[xs[i],y(q.regret_pp_ci_high)]),lower=series.map((q,i)=>[xs[i],y(q.regret_pp_ci_low)]).reverse();s+=`<polygon points="${upper.concat(lower).map(v=>v.join(',')).join(' ')}" fill="${c}" opacity=".09"/>`+`<polyline points="${series.map((q,i)=>[xs[i],y(q.regret_pp_mean)].join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="${dash}"/>`;series.forEach((q,i)=>s+=circle(xs[i],y(q.regret_pp_mean),2.8,c));}
 [1,2,4,8].forEach((v,i)=>s+=text(xs[i],277,v+'×CT','axis','text-anchor="middle"'));
 }
 let table='<div class="table-scroll"><table><thead><tr><th>Benchmark / evaluator</th><th>Regret (pp)</th><th>Top-1</th><th>False champion</th></tr></thead><tbody>';
 for(const b of ['office','sheet'])for(const [m,r,l]of methods){const q=row(b,p,4,m,r);table+=`<tr class="${m==='v6_2b_npmlepromote'?'primary':''}"><td>${names[b]} · ${l}</td><td>${fmt(q.regret_pp_mean,3)}</td><td>${pct(q.top1_mean,1)}</td><td>${pct(q.persistent_false_champion_mean,1)}</td></tr>`;}table+='</tbody></table></div>';
 return `<div class="controls"><label class="control-label">TRUTH MODEL <select id="protocol-select">${['bern_raw','bern_eb','bern_npmle','crossfit_4_4'].map(v=>`<option ${v===p?'selected':''} value="${v}">${v}</option>`).join('')}</select></label><span class="small">200 seeds · shaded 95% CI</span></div>`+'<div class="legend">'+methods.map((v,i)=>`<span><svg width="24" height="8" viewBox="0 0 24 8" aria-hidden="true"><line x1="0" y1="4" x2="24" y2="4" stroke="${v[3]}" stroke-width="2" stroke-dasharray="${['','6 3','2 3','','7 3 2 3'][i]}"/></svg>${v[2]}</span>`).join('')+'</div>'+`<div class="chart-scroll">${svg(920,300,s,'Budget versus regret with bootstrap confidence bands')}</div><p class="table-caption">At 4×CT · ${p} · terminal readouts compared on the same recorded evaluations</p>`+table;
}
function online(){let s='',lo=-3,hi=7,xx=v=>285+(v-lo)/(hi-lo)*350;for(let v=lo;v<=hi;v+=2)s+=line(xx(v),24,xx(v),290)+text(xx(v),315,`${v>0?'+':''}${v}`,'axis','text-anchor="middle"');s+=line(xx(0),24,xx(0),290,C.anchor,'stroke-dasharray="4 4"');
 D.paired.forEach((p,i)=>{const y=47+i*44,col=p.benchmark==='pooled'?C.sage:C.slate;s+=text(10,y-5,names[p.benchmark],'tiny')+text(10,y+10,`Ours − ${p.comparison} · N=${p.tasks}`,'tiny')+line(xx(p.ci_pp[0]),y,xx(p.ci_pp[1]),y,col,'stroke-width="2"')+circle(xx(p.delta_pp),y,4,col)+line(xx(p.ci_pp[0]),y-4,xx(p.ci_pp[0]),y+4,col)+line(xx(p.ci_pp[1]),y-4,xx(p.ci_pp[1]),y+4,col)+text(657,y-3,`${pp(p.delta_pp)} [${fmt(p.ci_pp[0])}, ${fmt(p.ci_pp[1])}]`,'metric','style="font-size:11px"')+text(657,y+13,`two-sided p = ${fmt(p.p_two_sided,4)}${p.p_source==='recomputed'?' (recomputed)':''}`,'tiny');});
 let t='<div class="table-scroll"><table><thead><tr><th>Benchmark / method</th><th>In-loop</th><th>Val M=8</th><th>Shrinkage</th><th>Sealed test</th><th>Δ vs c0</th></tr></thead><tbody>';
 for(const b of ['office','sheet']){const d=D.online[b];t+=`<tr><td>${names[b]} · c0</td><td>—</td><td>${pct(d.anchor.val)}</td><td>—</td><td>${pct(d.anchor.test)}</td><td>0.00 pp</td></tr>`;for(const a of arms){const r=d.arms[a];t+=`<tr class="${a==='ours_2d_v8'?'primary':''}"><td>${names[b]} · ${labels[a]}</td><td>${pct(r.in_loop)}</td><td>${pct(r.val)}</td><td>${pp(r.shrinkage_pp)}</td><td>${pct(r.test)}</td><td>${pp(r.delta_anchor_pp)}</td></tr>`;}}t+='</tbody></table></div><details><summary>Individual seed scores</summary><div class="table-scroll"><table><thead><tr><th>Benchmark / method / seed</th><th>In-loop</th><th>Val M=8</th><th>Test</th><th>Skill chars</th></tr></thead><tbody>';
 for(const b of ['office','sheet'])for(const a of arms)for(const r of D.online[b].arms[a].seeds)t+=`<tr><td>${names[b]} · ${labels[a]} · ${r.seed}</td><td>${pct(r.in_loop)}</td><td>${pct(r.val)}</td><td>${pct(r.test)}</td><td>${r.skill_chars.toLocaleString('en-US')}</td></tr>`;t+='</tbody></table></div></details>';
 return `<p class="chart-note">Paired task-level effects with 95% bootstrap intervals. Each test task is averaged across the three evolved seeds; the empty anchor has one evaluation per task.</p><div class="chart-scroll">${svg(920,340,s,'Paired forest plot of sealed-test improvements')}</div>`+t;
}
function results(){const el=$('#results-tabs');el.innerHTML=`<div class="tabbar" role="tablist" aria-label="Evaluation regime"><button role="tab" id="offline-tab" data-tab="offline" aria-selected="${state.tab==='offline'}" aria-controls="results-panel" tabindex="${state.tab==='offline'?0:-1}">Controlled evaluation · 200 seeds</button><button role="tab" id="online-tab" data-tab="online" aria-selected="${state.tab==='online'}" aria-controls="results-panel" tabindex="${state.tab==='online'?0:-1}">Sealed test · 425 tasks</button></div><div id="results-panel" role="tabpanel" aria-labelledby="${state.tab}-tab">${state.tab==='offline'?offline():online()}</div>`;
 const select=$('#protocol-select');if(select)select.addEventListener('change',e=>{state.protocol=e.target.value;results();$('#protocol-select').focus();});el.querySelectorAll('[role=tab]').forEach(b=>b.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();state.tab=state.tab==='offline'?'online':'offline';results();$('#'+state.tab+'-tab').focus();}}));
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset.group,v=b.dataset.value;
 if(g==='heat-benchmark'){state.heat=v;heatmap();}if(g==='allocation-benchmark'){state.alloc=v;allocation();}if(g==='promotion-gate'){state.gate=v;gate();}if(b.dataset.tab){state.tab=b.dataset.tab;results();}if(g)document.querySelector(`[data-group="${g}"][data-value="${v}"]`)?.focus();
});
$('#copy-bibtex').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#bibtex').textContent);$('#copy-bibtex').textContent='Copied!';$('#copy-status').textContent='BibTeX copied to clipboard.';setTimeout(()=>{$('#copy-bibtex').textContent='Copy BibTeX';},2200);}catch{$('#copy-status').textContent='Select and copy the citation below.';const r=document.createRange();r.selectNodeContents($('#bibtex'));const selection=getSelection();selection.removeAllRanges();selection.addRange(r);}});
hero();heatmap();fork();allocation();gate();results();
if(window.renderMathInElement)renderMathInElement(document.getElementById('article'),{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});
const links=[...document.querySelectorAll('.toc-links a')],sections=links.map(a=>document.querySelector(a.getAttribute('href')));let pending=false;
function spy(){const available=document.documentElement.scrollHeight-innerHeight;$('#reading-progress').style.transform=`scaleX(${available>0?Math.min(1,Math.max(0,scrollY/available)):0})`;let index=0;sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.3)index=i;});links.forEach((a,i)=>{a.classList.toggle('active',i===index);if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});pending=false;}
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(spy);}},{passive:true});spy();
addEventListener('resize',spy);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAllocation();});
window.BLOG_READY=true;
})();
