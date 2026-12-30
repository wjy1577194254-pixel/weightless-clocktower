// Ticket portraits and instrument engravings for both screens.
export function face(j,trim=true){
 const ears=j?
 '<path fill="#5adac7" d="M36 55C22 49 5 4 19 3q11-2 24 37h12Q66-1 80 3c14 5-2 43-17 52"/><path stroke="#efa8a1" stroke-width="7" d="M33 36 21 11m45 25 12-25"/>':
 '<path fill="#ff9d38" d="M16 61 13 23q1-5 6-2l27 18h9l26-18q5-3 6 2l-3 38"/><path fill="#f78679" stroke="none" d="m21 42-2-14 14 12m46 2 2-14-14 12"/>';
 const hat=j?
 '<path stroke="#11324a" fill="#153c51" d="M19 42c0-24 61-24 61 0l-26 3z"/><path fill="#2b6170" d="M15 42q35-8 70 0-35 15-70 0"/><path fill="#ffd276" d="m50 26 5 6 10-2-10 7-5 6-5-6-10-7 10 2z"/>':
 '<path fill="none" stroke="#853634" stroke-width="6" d="M17 43q33-18 66 0"/><circle cx="35" cy="33" r="14" fill="#ffcf76"/><circle cx="65" cy="33" r="14" fill="#ffcf76"/><g fill="#225571" stroke-width="1.2"><circle cx="35" cy="33" r="10.5"/><circle cx="65" cy="33" r="10.5"/></g><path stroke="#fff5e2" fill="none" d="M28 34q1-7 8-8m22 8q1-7 8-8"/>';
 return '<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="#37243a" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">'+
 (trim?'<circle cx="50" cy="56" r="42" stroke="#edbb77" fill="#173347"/><circle cx="50" cy="56" r="39" stroke="#d88e5b" stroke-width=".8"/>':'')+
 ears+'<path fill="'+(j?'#54d8c0':'#ffa12f')+'" d="M15 57C19 22 81 22 85 57Q94 90 50 91 6 90 15 57Z"/><path fill="#fff3d7" stroke="none" d="'+(j?'M18 67Q20 54 25 52C34 59 37 44 50 44S66 59 75 52Q80 54 82 67C85 98 15 98 18 67Z':'M16 65C21 72 33 67 42 64Q50 61 58 64C67 67 79 72 84 65Q84 89 50 90 16 89 16 65Z')+'"/>'+
 '<g fill="#311d32" stroke="none"><ellipse cx="34" cy="62" rx="5.7" ry="7.8"/><ellipse cx="66" cy="62" rx="5.7" ry="7.8"/><circle fill="white" cx="32" cy="59" r="2.3"/><circle fill="white" cx="64" cy="59" r="2.3"/><ellipse cx="24" cy="71" rx="5.2" ry="2.6" fill="#ffb8a0"/><ellipse cx="76" cy="71" rx="5.2" ry="2.6" fill="#ffb8a0"/></g><ellipse cx="50" cy="69" rx="3.2" ry="2.4" fill="#a33e3c" stroke-width="1.1"/><path d="M43 74q3 6 7 0 4 6 7 0" stroke-width="1.8"/>'+hat+'</svg>'
}
const strokes={
 pause:'M9 6v12M15 6v12',help:'M8 8q0-3 4-3c5 0 5 6 2 7q-2 .5-2 3M12 19v-.5',
 wave:'M5 13q-3-5-.5-6 1-.2 4 4L6 5q-.5-2 2-1l3 6-1-7q1-2 2.5 0l1.5 7 1-5c.7-2 3-2 3 0l-.5 9 2-2q2-2 2 1l-4 6q-4 5-10 0z',
 jump:'M12 19V4M5 11l7-7 7 7M5 19h14',
 dash:'m4 6 7 6-7 6m9-12 7 6-7 6',
 pin:'M12 3v18m-8-5 16-8M4 8l16 8M9 4l3 3 3-3M9 20l3-3 3 3',
 flip:'M3 12a9 9 0 0 1 16-5l1 2m0-5v5h-5M21 12a9 9 0 0 1-16 5l-1-2m0 5v-5h5',
 pair:'M12 20 4 12c-6-6 2-13 8-6 6-7 14 0 8 6z',
 act:'m12 3 3 6 6 3-6 3-3 6-3-6-6-3 6-3 3-6Z',
 slow:'M12 12V6m0 6 4 2M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0',
 gyro:'m6 4 5-2 7 18-5 2zM1 12a11 11 0 0 0 5 8m12-16a9 9 0 0 1 5 8',
 gear:'m10 2h4l.6 3.1 3.4 1.8 2.6-.9 1.6 3.5L20 12l2.2 2.5-1.6 3.5-2.6-.9-3.4 1.8L14 22h-4l-.6-3.1L6 17.1l-2.6.9-1.6-3.5L4 12 1.8 9.5 3.4 6l2.6.9 3.4-1.8ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 back:'M20 12H4m6 6-6-6 6-6',fullscreen:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 sound:'M3 9h4l6-5v16l-6-5H3zm13-1q5 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l6-5v16l-6-5H3zm13 0 6 6m0-6-6 6',
 photo:'M3 7H7l2-3h6l2 3h4v13H3ZM8 13a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
 book:'M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 crown:'M3 6l5 4 4-7 4 7 5-4-2 11H5ZM6 20h12',
 moon:'M15 3a9 9 0 1 0 6 13A10 10 0 0 1 15 3z',sun:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 2v2m10 8h-2M12 22v-2M2 12h2M5 5l1.5 1.5m11 0L19 5M5 19l1.5-1.5m11 0L19 19',star:'m12 2 3 7 7 .75-5.5 5 1.5 7L12 18 6 21.75l1.5-7-5.5-5L9 9z',sea:'M2 10q2-4 5-2t5 0 5 0 5 0M2 16q2-4 5-2t5 0 5 0 5 0'
};
export function icon(name){
 return '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(strokes[name]||strokes.act)+'"/></svg>'
}
export function glyph(j){return icon(['moon','sun','star','sea'][j])}
