/* Фигуры из частиц собираются один раз, когда карточка входит в видимую область. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvases = [...document.querySelectorAll('canvas[data-thought]')];
  if (!canvases.length) return;
  const states = new Map();
  const drawShape = (ctx, kind) => {
    ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 5;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'lock') {
      ctx.beginPath(); ctx.moveTo(65,73); ctx.lineTo(65,52); ctx.arc(100,52,35,Math.PI,0); ctx.lineTo(135,73); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(49,72,102,69,20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(100,96); ctx.lineTo(100,116); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(129,24); ctx.lineTo(144,13); ctx.moveTo(139,42); ctx.lineTo(157,40); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(37,130); ctx.lineTo(77,130); ctx.lineTo(77,95); ctx.lineTo(117,95); ctx.lineTo(117,60); ctx.lineTo(160,60); ctx.stroke();
      [[37,130,9],[77,95,9],[117,60,9],[160,60,11]].forEach(([x,y,r])=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()});
    }
  };
  function prepare(canvas, assembled) {
    const box=canvas.getBoundingClientRect(); if (!box.width || !box.height) return null;
    const ratio=Math.min(devicePixelRatio||1,2), ctx=canvas.getContext('2d'); if (!ctx) return null;
    canvas.width=Math.round(box.width*ratio); canvas.height=Math.round(box.height*ratio); ctx.setTransform(ratio,0,0,ratio,0,0);
    const side=Math.min(box.width*.42,160), height=side*.8;
    const raster=document.createElement('canvas'); raster.width=200; raster.height=160;
    const source=raster.getContext('2d',{willReadFrequently:true}); drawShape(source,canvas.dataset.thought);
    const pixels=source.getImageData(0,0,200,160).data, points=[];
    for(let y=3;y<157;y+=3) for(let x=3;x<197;x+=3) {
      if(pixels[(y*200+x)*4+3]>128 && Math.random()>.08) {
        points.push({x:(box.width-side)/2+x*side/200,y:(box.height-height)/2+y*height/160,
          sx:Math.random()*box.width,sy:Math.random()*box.height,r:.65+Math.random()*.45,delay:Math.random()*.22});
      }
    }
    if (!points.length) return null;
    const st={ctx,w:box.width,h:box.height,points,done:!!assembled,raf:0,start:0};
    states.set(canvas,st); canvas.parentElement.classList.add('particles-ready');
    paint(st,assembled ? 1 : 0); return st;
  }
  function paint(st, progress) {
    st.ctx.clearRect(0,0,st.w,st.h);
    for(const p of st.points){
      const t=Math.min(1,Math.max(0,(progress-p.delay)/(1-p.delay)));
      const q=1-Math.pow(1-t,3);
      st.ctx.globalAlpha=.55+.4*q; st.ctx.fillStyle='#7d4b90';
      st.ctx.beginPath(); st.ctx.arc(p.sx+(p.x-p.sx)*q,p.sy+(p.y-p.sy)*q,p.r,0,Math.PI*2); st.ctx.fill();
    }
    st.ctx.globalAlpha=1;
  }
  function start(canvas) {
    const st=states.get(canvas); if (!st || st.done || st.raf) return;
    const frame=(now)=>{ if(!st.start) st.start=now; const t=Math.min(1,(now-st.start)/2200); paint(st,t);
      if(t<1) st.raf=requestAnimationFrame(frame); else {st.raf=0;st.done=true;} };
    st.raf=requestAnimationFrame(frame);
  }
  canvases.forEach(canvas=>prepare(canvas,false));
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){start(entry.target); observer.unobserve(entry.target);}}),{threshold:.35});
    canvases.forEach(canvas=>observer.observe(canvas));
  } else canvases.forEach(start);
  let timer; addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>canvases.forEach(canvas=>{
    const old=states.get(canvas); if(!old)return; if(old.raf) cancelAnimationFrame(old.raf);
    const wasRunning=!!old.raf; prepare(canvas,old.done); if(wasRunning) start(canvas);
  }),180)},{passive:true});
})();
