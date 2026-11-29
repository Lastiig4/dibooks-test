export type ManuscriptAction = { type: string; key: string; variableId?: string; amount?: number; textValue?: string };
export type ManuscriptNode = { id: string; data: {
  type: string; label: string; text?: string; textHtml?: string; sceneInfo?: string;
  chapterNumber?: string; chapterTitle?: string; chapterSubtitle?: string;
  imageUrl?: string; imageAlt?: string; imageCaption?: string; videoFileName?: string;
  choices?: {label: string; targetNodeId?: string; effects?: ManuscriptAction[]}[];
  conditionTrueTargetNodeId?: string; conditionFalseTargetNodeId?: string;
  conditionKey?: string; conditionVariableId?: string; conditionOperator?: string; conditionValue?: string | number | boolean;
  miniGameSuccessTargetNodeId?: string; miniGameFailTargetNodeId?: string; miniGameType?: string;
  functionActions?: ManuscriptAction[]; effectKind?: string; effectStart?: string; effectEnd?: string;
} };
export type ManuscriptRoute = { label: string; target?: string };
export function manuscriptRoutes(node: ManuscriptNode, edges: {source:string;target:string}[]): ManuscriptRoute[] {
  const d = node.data;
  if (d.type === 'scratchpad' || d.type === 'effect') return [];
  if (d.type === 'choice') return (d.choices ?? []).map((c,i)=>({label:c.label || `Keuze ${i+1}`,target:c.targetNodeId}));
  if (d.type === 'condition') return [{label:'Waar',target:d.conditionTrueTargetNodeId},{label:'Onwaar',target:d.conditionFalseTargetNodeId}];
  if (d.type === 'minigame') return [{label:'Succes',target:d.miniGameSuccessTargetNodeId},{label:'Mislukt',target:d.miniGameFailTargetNodeId}];
  return edges.filter(e=>e.source===node.id).map((e,i)=>({label:`Vervolg ${i+1}`,target:e.target}));
}
// Each node occurs once, even when routes merge or loop back.
export function buildManuscript(nodes: ManuscriptNode[], edges: {source:string;target:string}[], startId: string | null) {
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const routes=new Map(nodes.map(n=>[n.id,manuscriptRoutes(n,edges)]));
  const seen=new Set<string>();
  const connected: ManuscriptNode[]=[];
  const walk=(first:string, output:ManuscriptNode[])=>{
    const stack=[first];
    while(stack.length){const id=stack.pop()!;const node=byId.get(id);
      if(!node||seen.has(id)||['scratchpad','effect'].includes(node.data.type))continue;
      seen.add(id);output.push(node);
      for(const r of [...(routes.get(id)??[])].reverse())if(r.target)stack.push(r.target);
    }
  };
  if(startId)walk(startId,connected);
  const disconnected: ManuscriptNode[]=[];
  for(const n of nodes)if(!seen.has(n.id))walk(n.id,disconnected);
  const notes=nodes.filter(n=>['scratchpad','effect'].includes(n.data.type));
  return {connected,disconnected,notes,routes};
}

export function manuscriptText(html: string | undefined, plain = '') {
  if (!html) return plain.replaceAll('[[NIEUWE_PAGINA]]','\n— Nieuwe pagina —\n');
  // Parse as inert text; never inject authored HTML into the overview.
  if(typeof DOMParser==='undefined')return plain;
  const doc=new DOMParser().parseFromString(html,'text/html');
  doc.querySelectorAll('script,style,iframe,object').forEach(n=>n.remove());
  doc.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));
  doc.querySelectorAll('p,div,section,h1,h2,h3,h4,li,blockquote').forEach(n=>n.append('\n\n'));
  return (doc.body.textContent??'').replaceAll('[[NIEUWE_PAGINA]]','\n— Nieuwe pagina —\n').replace(/\n{3,}/g,'\n\n').trim();
}

/** Follow only the selected branch; graph-wide reachability stays separate. */
export function manuscriptReadingRoute(nodes: ManuscriptNode[], routes: Map<string, ManuscriptRoute[]>, startId: string | null, selections: Record<string, number>) {
  const byId = new Map(nodes.map(n => [n.id, n]));
  const seen = new Set<string>();
  const result: ManuscriptNode[] = [];
  let id = startId;
  while (id && !seen.has(id)) {
    const node = byId.get(id);
    if (!node || ['effect', 'scratchpad'].includes(node.data.type)) break;
    seen.add(id); result.push(node);
    const options = routes.get(id) ?? [];
    const selected = selections[id] ?? 0;
    id = options[selected]?.target ?? null;
  }
  return result;
}

/** Find a path for a search result, without simulating story variables. */
export function manuscriptPathTo(routes: Map<string, ManuscriptRoute[]>, startId: string | null, target: string): Record<string, number> | null {
  if (!startId) return null;
  const previous = new Map<string, {id: string; index: number}>();
  const seen = new Set([startId]);
  const queue = [startId];
  for (let i=0;i<queue.length;i++) {
    const id=queue[i];
    if (id===target) {
      const selected: Record<string,number> = {};
      let cursor=target;
      while(cursor!==startId){const parent=previous.get(cursor)!;selected[parent.id]=parent.index;cursor=parent.id;}
      return selected;
    }
    (routes.get(id)??[]).forEach((r,index)=>{if(r.target&&!seen.has(r.target)){seen.add(r.target);previous.set(r.target,{id,index});queue.push(r.target);}});
  }
  return null;
}
