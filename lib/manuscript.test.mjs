import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildManuscript} from './manuscript.ts';
const n=(id,type='text',rest={})=>({id,data:{type,label:id,...rest}});
test('manuscript follows start, branch routes and loops once; retains disconnected and private nodes',()=>{
 const nodes=[n('orphan'),n('start','choice',{choices:[{label:'Links',targetNodeId:'left'},{label:'Rechts',targetNodeId:'right'}]}),n('left'),n('right'),n('end'),n('note','scratchpad'),n('fx','effect')];
 const edges=[{source:'left',target:'end'},{source:'right',target:'end'},{source:'end',target:'start'},{source:'start',target:'orphan'}];
 const result=buildManuscript(nodes,edges,'start');
 assert.deepEqual(result.connected.map(n=>n.id),['start','left','end','right']);
 assert.deepEqual(result.disconnected.map(n=>n.id),['orphan']);assert.deepEqual(result.notes.map(n=>n.id),['note','fx']);
 assert.deepEqual(result.routes.get('start').map(r=>r.target),['left','right']);
});
test('condition and minigame targets drive traversal and missing targets stay visible',()=>{
 const result=buildManuscript([n('a','condition',{conditionTrueTargetNodeId:'b',conditionFalseTargetNodeId:'missing'}),n('b','minigame',{miniGameSuccessTargetNodeId:'end',miniGameFailTargetNodeId:'end'}),n('end')],[],'a');
 assert.deepEqual(result.connected.map(n=>n.id),['a','b','end']);assert.equal(result.routes.get('a')[1].target,'missing');
});
test('missing start never hides content and long chains do not recurse',()=>{
 const nodes=Array.from({length:12000},(_,i)=>n(String(i)));
 const edges=nodes.slice(1).map((n,i)=>({source:String(i),target:n.id}));
 const result=buildManuscript(nodes,edges,null);assert.equal(result.connected.length,0);assert.equal(result.disconnected.length,nodes.length);
});

import {manuscriptReadingRoute,manuscriptPathTo} from './manuscript.ts';
test('dropdown switches full branch and keeps shared continuation once',()=>{
 const nodes=[n('a','choice',{choices:[{label:'A',targetNodeId:'left'},{label:'B',targetNodeId:'right'}]}),n('left'),n('right'),n('end')];
 const model=buildManuscript(nodes,[{source:'left',target:'end'},{source:'right',target:'end'}],'a');
 assert.deepEqual(manuscriptReadingRoute(nodes,model.routes,'a',{}).map(n=>n.id),['a','left','end']);
 assert.deepEqual(manuscriptReadingRoute(nodes,model.routes,'a',{a:1}).map(n=>n.id),['a','right','end']);
 assert.deepEqual(manuscriptPathTo(model.routes,'a','right'),{a:1});
});
test('nested route selections, cycles, and missing targets remain bounded',()=>{
 const nodes=[n('a','choice',{choices:[{label:'A',targetNodeId:'b'},{label:'Missing',targetNodeId:'missing'}]}),n('b','condition',{conditionTrueTargetNodeId:'c',conditionFalseTargetNodeId:'end'}),n('c'),n('end')];
 const model=buildManuscript(nodes,[{source:'c',target:'a'}],'a');
 assert.deepEqual(manuscriptReadingRoute(nodes,model.routes,'a',{}).map(n=>n.id),['a','b','c']);
 assert.deepEqual(manuscriptReadingRoute(nodes,model.routes,'a',{b:1}).map(n=>n.id),['a','b','end']);
 assert.deepEqual(manuscriptReadingRoute(nodes,model.routes,'a',{a:1}).map(n=>n.id),['a']);
 assert.deepEqual(manuscriptPathTo(model.routes,'a','end'),{b:1,a:0});
 assert.equal(manuscriptPathTo(model.routes,'a','unreachable'),null);
});
