// One family of heraldic silhouettes. The small sizes keep broad negative spaces.
const emblems={
  home:'<path d="M3 33V18l-1-2v-5l3 1v3h3v-4h3v5l-2 3v10h3V12h-2L20 2l10 10h-2v17h3V19l-2-3v-5h3v4h3v-3l3-1v5l-1 2v15h2v3H24v-8q-4-7-8 0v8H1v-3zM18 14h4v6h-4z" fill-rule="evenodd"/><path d="M19 2V0h10l-3 2 3 2h-7"/>',
  battle:'<path d="M3 3l8 2 18 20-4 4L5 11zM23 31l8-8 4-1-1 4-8 8-4 1zm6 1 3-3 6 6-3 3z"/><path d="M37 3l-8 2-7 8 5 5 8-7zm-24 19-3 3 5 5 3-4zM17 31l-8-8-4-1 1 4 8 8 4 1zm-6 1-3-3-6 6 3 3z"/><path d="M6 6l20 20M34 6l-9 9" stroke="#382739" fill="none" stroke-width="1.5"/>',
  deck:'<path d="M6 11L16 5 8 28 3 15zM12 9l14-6 2 5-13 4-4 16-4-2zm4 4 17-4 5 23-20 5-5-22zm9 2-1 7-5 3 6 1 4 6v-7l5-4h-6z" fill-rule="evenodd"/>',
  gacha:'<path d="M4 13Q1 6 13 6h14q12 0 9 7l-1 4H24l-4-5-4 5H5zm-1 7h11l6 9 6-9h11l-1 14H4zm17-4 3 4-3 5-3-5z"/><path d="M10 7v9m20-9v9m0 4v14M10 20v14" stroke="#392738" stroke-width="2"/>',
  grow:'<path d="M20 2 30 13 20 31 10 13zm-4 27q-11-2-13-14 9 3 13 14zm8 0q11-2 13-14-9 3-13 14zM3 28l14 4 3 4 3-4 14-4-4 6-13 4-13-4z"/><path d="M12 13h16M20 4l-4 9 4 14 4-14z" fill="none" stroke="#392738" stroke-width="1.5"/>',
  crest:'<path d="M3 11l9 7 8-12 8 12 9-7-5 16H8zm6 18h22v3H9zM20 14l-3 6 3 4 3-4z" fill-rule="evenodd"/><circle cx="3" cy="8" r="2"/><circle cx="37" cy="8" r="2"/><circle cx="20" cy="3" r="2"/>',
  swap:'<path d="M14 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14M2 33v-4q1-8 12-8 4 0 7 2-6 3-6 10zm26-21a5 5 0 1 1 0 10 5 5 0 0 1 0-10m-10 21q0-9 10-9t10 9z"/>'
};
function crest(key){
  return '<svg class="insignia" viewBox="0 0 40 40" focusable="false" fill="currentColor" aria-hidden="true">'+emblems[key]+'</svg>';
}

// Restrict the gesture to a sheet's title bar. Scrolling lists and battlefield
// gestures retain native pointer handling.
function enableSheets(){
  const sheets='dialog:is(.courtSheet,#cardDialog,#matchGuide,#shareDialog)';
  let hold=null;
  document.addEventListener('pointerdown',ev=>{
    if(!ev.isPrimary||ev.button!==0||ev.target.closest('button,select,input,a,form'))return;
    const header=ev.target.closest(sheets+'>header');
    if(!header)return;
    const panel=header.parentElement;
    if(!panel.open)return;
    try{header.setPointerCapture(ev.pointerId);}catch{return;}
    hold={header,panel,id:ev.pointerId,y:ev.clientY};
  });
  document.addEventListener('pointermove',ev=>{
    if(!hold||ev.pointerId!==hold.id)return;
    hold.panel.style.translate='0 '+Math.max(0,ev.clientY-hold.y)+'px';
  });
  function release(ev){
    if(!hold||(ev.pointerId!=null&&ev.pointerId!==hold.id))return;
    const {panel,y}=hold;
    hold=null;
    const offset=panel.style.translate;
    panel.style.removeProperty('translate');
    if(!panel.open)return;
    if(ev.type==='pointerup'&&ev.clientY-y>Math.min(78,panel.offsetHeight*.2))panel.close();
    else if(offset&&!reducedEffects)panel.animate([{translate:offset},{translate:'0 0'}],{duration:175,easing:'ease-out'});
  }
  for(const type of ['pointercancel','pointerup','lostpointercapture'])document.addEventListener(type,release,true);
  window.addEventListener('blur',release);
}
enableSheets();
