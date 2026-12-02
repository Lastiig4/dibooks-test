"use client";
import {NodeTypeIcon} from "./EditorNodeVisuals";
import {useEffect,useMemo,useRef,useState} from 'react';
import {buildManuscript,manuscriptReadingRoute,manuscriptPathTo,manuscriptText,type ManuscriptNode} from '@/lib/manuscript';

export default function ManuscriptModal({nodes,edges,startId,colors,labels,onClose,onOpenNode}:{
 nodes:ManuscriptNode[];edges:{source:string;target:string}[];startId:string|null;
 colors:Record<string,string>;labels:Record<string,string>;onClose:()=>void;onOpenNode:(id:string)=>void;
}){
 const dialog=useRef<HTMLDialogElement>(null);
 const blocks=useRef(new Map<string,HTMLElement>());
 const [query,setQuery]=useState('');
 const [active,setActive]=useState<string|null>(null);
 const [selections,setSelections]=useState<Record<string,number>>({});
 const [pendingJump,setPendingJump]=useState<string|null>(null);
 const [showNotes,setShowNotes]=useState(false);
 const model=useMemo(()=>buildManuscript(nodes,edges,startId),[nodes,edges,startId]);
 const readingRoute=useMemo(()=>manuscriptReadingRoute(nodes,model.routes,startId,selections),[nodes,model,startId,selections]);
 const byId=useMemo(()=>new Map(nodes.map(n=>[n.id,n])),[nodes]);
 const texts=useMemo(()=>new Map(nodes.map(n=>[n.id,manuscriptText(n.data.textHtml,n.data.text)])),[nodes]);
 useEffect(()=>{const d=dialog.current,previous=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow;document.body.style.overflow='hidden';d?.showModal();return()=>{d?.close();document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus();};},[]);
 const jump=(id:string)=>{setActive(id);const el=blocks.current.get(id);el?.scrollIntoView({block:'start',behavior:'auto'});el?.focus({preventScroll:true});};
 useEffect(()=>{if(!pendingJump)return;const el=blocks.current.get(pendingJump);if(el){jump(pendingJump);setPendingJump(null);}},[pendingJump,readingRoute,showNotes]);
 const reveal=(id:string)=>{if(['effect','scratchpad'].includes(byId.get(id)?.data.type??''))setShowNotes(true);else {const path=manuscriptPathTo(model.routes,startId,id);if(path)setSelections(current=>({...current,...path}));}setPendingJump(id);};
 const targetName=(id?:string)=>id ? byId.get(id)?.data.label || 'Ontbrekende node' : 'Geen bestemming';
 const matches=query.trim()?nodes.filter(n=>(n.data.label+' '+texts.get(n.id)).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())):[];
 const renderNode=(n:ManuscriptNode)=>{
  const d=n.data,color=colors[d.type]||'#94a3b8',routes=model.routes.get(n.id)??[];
  return <article key={n.id} ref={el=>{if(el)blocks.current.set(n.id,el);else blocks.current.delete(n.id);}} tabIndex={-1} className={'relative my-8 scroll-mt-5 border-l-[4px] py-3 pl-5 pr-2 outline-none sm:pl-8 '+(active===n.id?'bg-blue-500/5':'')} style={{borderColor:color}}>
   <span aria-hidden className="absolute -left-1 top-0 h-[4px] w-6" style={{backgroundColor:color}}/><span aria-hidden className="absolute -left-1 bottom-0 h-[4px] w-6" style={{backgroundColor:color}}/>
   <header className="mb-4 flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-widest text-neutral-400">{labels[d.type]||d.type}{n.id===startId?' · Start':''}</p><h3 className="mt-1 flex items-center gap-2 text-lg font-bold"><NodeTypeIcon type={d.type} size={18}/>{d.label}</h3></div><button type="button" onClick={()=>onOpenNode(n.id)} className="rounded-lg border border-white/15 px-3 py-2 text-xs text-blue-200">Open node</button></header>
   {d.sceneInfo&&<p className="mb-4 text-sm text-neutral-400">{d.sceneInfo}</p>}
   {d.type==='chapter'&&<h4 className="mb-4 text-xl font-bold">{[d.chapterNumber,d.chapterTitle,d.chapterSubtitle].filter(Boolean).join(' · ')}</h4>}
   {texts.get(n.id)&&<p className="whitespace-pre-wrap break-words text-base leading-8 text-neutral-100">{texts.get(n.id)}</p>}
   {['text','special','illustration','scratchpad'].includes(d.type)&&!texts.get(n.id)&&<p className="text-neutral-500">Nog geen tekst.</p>}
   {['image','illustration'].includes(d.type)&&<p className="mt-4 rounded-lg bg-white/5 p-3 text-sm text-neutral-300">Afbeelding: {d.imageCaption||d.imageAlt||(d.imageUrl?'Aanwezig':'Nog niet ingesteld')}</p>}
   {d.type==='cutscene'&&<p className="text-neutral-300">Video: {d.videoFileName||d.label}</p>}
   {d.type==='minigame'&&<p className="text-neutral-300">Minigame: {d.miniGameType||'Nog niet ingesteld'}</p>}
   {d.type==='condition'&&<p className="text-neutral-300">Voorwaarde: {d.conditionKey||d.conditionVariableId||'Nog geen variabele'} · {d.conditionOperator} {String(d.conditionValue??'')}</p>}
   {d.type==='function'&&<ul className="space-y-2 text-sm text-neutral-300">{(d.functionActions??[]).map((a,i)=><li key={i}>{a.key||a.variableId} · {a.type} {a.textValue??a.amount??''}</li>)}</ul>}
   {d.type==='effect'&&<p className="text-neutral-300">Effect: {d.effectKind==='fog'?'Mist':d.effectKind==='shake'?'Schudden':d.effectKind==='alarm'?'Alarmlichten':'Niet ingesteld'} · {targetName(d.effectStart)} → {targetName(d.effectEnd)}</p>}
   {(routes.length>1||d.type==='choice')&&<label className="mt-5 block text-sm font-semibold text-orange-200">Kies welke route je wilt lezen<select value={selections[n.id]??0} onChange={e=>{setSelections(current=>({...current,[n.id]:Number(e.target.value)}));setActive(n.id);}} className="mt-2 block w-full max-w-full rounded-lg border border-orange-300/30 bg-[#161a24] p-3 text-white">{!routes.length&&<option value={0}>Geen keuzes ingesteld</option>}{routes.map((r,i)=><option key={i} value={i}>{r.label}{!r.target||!byId.has(r.target)?' — geen geldige bestemming':''}</option>)}</select><span className="mt-2 block text-xs font-normal text-neutral-400">De geselecteerde route staat hieronder. Wisselen verandert alleen dit overzicht.</span></label>}
   {!!routes.length&&routes.length<=1&&d.type!=='choice'&&<nav aria-label={'Routes vanuit '+d.label} className="mt-5 flex flex-wrap gap-2">{routes.map((r,i)=>r.target&&byId.has(r.target)?<button key={i} type="button" onClick={()=>reveal(r.target!)} className="max-w-full break-words rounded-lg border border-white/15 px-3 py-2 text-left text-sm text-blue-200">{r.label} → {targetName(r.target)}</button>:<span key={i} className="text-sm text-amber-200">{r.label}: {targetName(r.target)}</span>)}</nav>}
   {!routes.length&&!['scratchpad','effect'].includes(d.type)&&<p className="mt-5 text-xs text-neutral-500">Einde van deze route</p>}
  </article>;
 };
 return <dialog ref={dialog} aria-labelledby="manuscript-title" onCancel={e=>{e.preventDefault();onClose();}} className="fixed inset-0 m-auto h-[94dvh] w-[calc(100%_-_1rem)] max-w-6xl overflow-hidden rounded-2xl border border-white/15 bg-[#0b0e15] p-0 text-white backdrop:bg-black/80">
  <div className="flex h-full flex-col"><header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4"><div><h2 id="manuscript-title" className="text-xl font-bold">Tekstoverzicht</h2><p className="text-xs text-neutral-400">{nodes.length} nodes · alleen lezen</p></div><button autoFocus type="button" onClick={onClose} className="rounded-lg bg-white/10 px-4 py-2">Sluiten</button></header>
  <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-8"><div className="mx-auto max-w-3xl">
   <p className="mb-5 text-sm leading-6 text-neutral-400">Lees vanaf de start-node. Kies bij een vertakking een route in de dropdown: alleen die route verschijnt eronder, gevolgd door het gezamenlijke vervolg. Standaard zie je de eerste optie. Bij IF en minigames kies je zelf een uitkomst; variabelen worden niet uitgevoerd. Lussen worden één keer getoond.</p>
   <label className="block text-sm">Zoek titel of tekst<input value={query} onChange={e=>setQuery(e.target.value)} className="mt-2 w-full rounded-lg border border-white/15 bg-white/5 p-3" placeholder="Zoek in je boek…"/></label>
   {query.trim()&&<div className="mt-3 max-h-44 overflow-auto rounded-lg bg-white/5 p-3"><p role="status" className="mb-2 text-xs text-neutral-400">{matches.length} resultaten</p>{matches.map(n=><button type="button" className="block py-2 text-left text-sm text-blue-200" key={n.id} onClick={()=>reveal(n.id)}>{n.data.label}</button>)}</div>}
   {!nodes.length&&<p className="mt-8 text-neutral-400">Plaats eerst een node om je boek hier te lezen.</p>}
   {!!nodes.length&&!model.connected.length&&<p className="mt-6 text-amber-200">Geen geldige start-node. De verhaalnodes staan hieronder bij niet-verbonden nodes.</p>}
   {readingRoute.map(renderNode)}
   {!!model.disconnected.length&&<section className="mt-10 border-t border-white/15 pt-6"><h3 className="text-xl font-bold text-amber-200">Niet bereikbaar vanaf de start</h3>{model.disconnected.map(renderNode)}</section>}
   {!!model.notes.length&&<section className="mt-10 border-t border-white/15 pt-6"><button type="button" onClick={()=>setShowNotes(!showNotes)} aria-expanded={showNotes} className="rounded-lg bg-white/10 px-4 py-3">{showNotes?'Verberg':'Toon'} kladblokken en effectregels ({model.notes.length})</button>{showNotes&&model.notes.map(renderNode)}</section>}
  </div></div></div>
 </dialog>;
}
