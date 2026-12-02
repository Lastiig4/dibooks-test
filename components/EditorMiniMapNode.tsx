import type { MiniMapNodeProps } from "@xyflow/react";
import {NodeMarkerShape} from './EditorNodeVisuals';
export default function EditorMiniMapNode({ id, x, y, width, height, color, selected, onClick }: MiniMapNodeProps) {
 const size=Math.max(24,Math.min(width,height));
 return <g onClick={onClick?event=>onClick(event,id):undefined}>
  {selected&&<circle cx={x+width/2} cy={y+height/2} r={size*.65} fill="none" stroke="#fbbf24" strokeWidth={size*.08}/>}
  <g transform={`translate(${x+(width-size)/2} ${y+(height-size)/2}) scale(${size/100})`}><NodeMarkerShape color={color||'#94a3b8'}/></g>
 </g>;
}
