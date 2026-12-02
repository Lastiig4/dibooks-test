import type {CSSProperties} from 'react';

export const NODE_COLORS: Record<string,string> = {text:'#2563eb',special:'#eab308',chapter:'#e11d48',cutscene:'#16a34a',image:'#0ea5e9',choice:'#f97316',minigame:'#9333ea',function:'#06b6d4',condition:'#14b8a6',illustration:'#f59e0b',effect:'#ec4899',scratchpad:'#f8fafc'};

/** Shared outline vocabulary for node labels, menus and the legend. */
export function NodeTypeIcon({type,size=28,color,className}:{type:string;size?:number;color?:string;className?:string}) {
 const book=<><path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Z"/><path d="M12 5v15"/></>;
 const shapes:Record<string,React.ReactNode>={
 text:book,chapter:<>{book}<path d="M16 4v7l2-1 2 1V4"/></>,special:<>{book}<path d="m18 1 .8 2.2L21 4l-2.2.8L18 7l-.8-2.2L15 4l2.2-.8Z"/></>,
 choice:<><circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="m7 11 10-5M7 13l10 5"/></>,
 minigame:<><path d="M7 7h10c3 0 4 3 5 10 .4 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.4 1-4-2C3 10 4 7 7 7Z"/><path d="M7 10v5M4.5 12.5h5"/><circle cx="16" cy="11" r=".7" fill="currentColor"/><circle cx="19" cy="14" r=".7" fill="currentColor"/></>,
 cutscene:<><rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-4v12l-6-4M7 9l5 3-5 3Z"/></>,
 image:<><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-5 4 4 3-3 5 5"/></>,
 illustration:<><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M11 4v16M5 8h3M5 12h3M5 16h3m5 1 3-5 3 3 2-2"/><circle cx="17" cy="8" r="1"/></>,
 function:<><path d="M15 3h-3c-2 0-3 2-3 4v10c0 2-1 4-3 4H4M5 9h9m2 4 5 7m0-7-5 7"/></>,
 condition:<><path d="m12 2 6 6-6 6-6-6Zm0 12v4M3 22v-4h18v4"/></>,
 effect:<><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/><path d="M20 2v4m-2-2h4"/></>,
 scratchpad:<><path d="M5 3h11l3 3v15H5ZM15 3v5h4M8 11h8M8 15h6"/></>
 };
 return <svg viewBox="0 0 24 24" width={size} height={size} className={className} style={{color:color??NODE_COLORS[type]??'currentColor',flexShrink:0}} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[type]??book}</svg>;
}

/** Currency-like marker; opaque centre keeps paths behind the node. */
export function NodeMarker({color,size=100,style}:{color:string;size?:number;style?:CSSProperties}) {
 return <svg viewBox="0 0 100 100" width={size} height={size} style={style} aria-hidden="true"><NodeMarkerShape color={color}/></svg>;
}
export function NodeMarkerShape({color}:{color:string}) {
 return <>
  <path d="m15 15 15 15m40 40 15 15M85 15 70 30M30 70 15 85" stroke="#172033" strokeWidth="6.5"/>
  <path d="m15 15 15 15m40 40 15 15M85 15 70 30M30 70 15 85" stroke="#cbd5e1" strokeWidth="4.5"/>
  <circle cx="50" cy="50" r="29.5" fill="#101521" stroke="#172033" strokeWidth="1.5"/>
  <circle cx="50" cy="50" r="26.5" fill="none" stroke="#cbd5e1" strokeWidth="4.5"/>
  <circle cx="50" cy="50" r="22" fill={color}/>
 </>;
}
