// One player per page. Only a deliberate click starts an audio request.
(function(){
 const base=new URL("audio/",document.currentScript.src);
 const codes=["en","fr","es","it","nl","de"];
 const voice=["Listen","Écouter","Escuchar","Ascolta","Luister","Anhören"];
 const duo=["Play dialogue","Écouter le dialogue","Escuchar el diálogo","Ascolta il dialogo","Dialoog beluisteren","Dialog anhören"];
 const stop=["Stop","Arrêter","Parar","Ferma","Stoppen","Stoppen"];
 const retry=["Try again","Réessayer","Reintentar","Riprova","Opnieuw","Erneut versuchen"];
 const label=words=>words[codes.indexOf(document.getElementById("site-language").value)]||words[0];
 const poses=new URL("poses/",document.currentScript.src);
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const cache=new Map();
 function prepare(name){
  if(cache.has(name))return;
  const frames=[0,1,2].map(n=>{
   const image=new Image();
   image.src=new URL(name+n+".webp",poses);
   return image;
  });
  cache.set(name,frames);
 }
 function actor(img,name){
  if(!img)return null;
  prepare(name);
  const original=img.src,frames=cache.get(name);
  return {
   draw(level,time){
    if(!frames.every(f=>f.complete&&f.naturalWidth))return;
    if(img.src!==frames[level].src)img.src=frames[level].src;
    const pulse=level?Math.sin(time/130):0;
    img.style.setProperty("--nod",(-1.5*level+pulse).toFixed(1)+"px");
    img.classList.add("voicing");
   },
   rest(){
    if(img.src!==original)img.src=original;
    img.classList.remove("voicing");
    img.style.removeProperty("--nod");
   }
  };
 }
 function animate(session,slug,exchange){
  const {player,button}=session;
  const timing=window.KukuMouths?.[slug]||"";
  const lines=exchange?.root.querySelectorAll(".line");
  const cast=exchange?[
   actor(lines[0].querySelector("img"),"clara"),
   actor(lines[1].querySelector("img"),"bruno"),
   actor(exchange.bird.querySelector("img"),"kuku")
  ]:[actor(button.closest(".kk-card,.wl-card")?.querySelector("img")||
            document.getElementById("char-img"),slug)];
  let phase=-1,previous=-1;
  if(exchange)exchange.answer.open=false;
  session.rest=()=>cast.forEach(a=>a?.rest());
  function frame(){
   if(current!==session||player.paused)return;
   const ms=player.currentTime*1000;
   const speaker=!exchange?0:ms>=exchange.audio.kuku?2:ms>=exchange.audio.bruno?1:0;
   if(speaker!==phase){
    session.rest();
    phase=speaker;
    if(exchange){
     lines.forEach((line,i)=>line.classList.toggle("speaking",i===phase));
     if(phase===1)exchange.answer.open=true;
     if(phase===2){
      exchange.bird.hidden=false;
      exchange.bird.scrollIntoView({block:"nearest"});
     }
    }
   }
   const index=Math.floor(ms/40);
   if(index!==previous){
    previous=index;
    if(reduced.matches)session.rest();
    else cast[phase]?.draw(Number(timing[index]||0),ms);
   }
   session.tick=requestAnimationFrame(frame);
  }
  player.onwaiting=player.onpause=()=>{
   if(current!==session)return;
   cancelAnimationFrame(session.tick);
   previous=-1;
   session.rest();
  };
  player.onplaying=()=>{cancelAnimationFrame(session.tick);frame()};
 }
 let current=null;
 function reset(error=false){
  if(!current)return;
  const {player,button,tick}=current;
  current.rest();
  current=null;
  player.pause();
  cancelAnimationFrame(tick);
  button.setAttribute("aria-pressed","false");
  button.textContent=label(error?retry:button.words);
  button.setAttribute("aria-label",button.textContent+" · "+button.getAttribute("aria-label").split(" · ").pop());
  document.querySelectorAll(".speaking").forEach(e=>e.classList.remove("speaking"));
  const bird=document.querySelector(".interjection");
  if(bird)bird.hidden=true;
 }
 function make(slug,name,exchange){
  const button=document.createElement("button");
  button.className="listen";button.type="button";button.translate=false;
  button.words=exchange?duo:voice;
  button.textContent=label(button.words);
  button.setAttribute("aria-pressed","false");
  button.setAttribute("aria-label",button.textContent+" · "+name);
  function warm(){
   (exchange?["clara","bruno","kuku"]:[slug]).forEach(prepare);
  }
  button.addEventListener("pointerenter",warm,{once:true});
  button.addEventListener("focus",warm,{once:true});
  button.onclick=()=>{
   const same=current&&current.button===button;
   reset();if(same)return;
   const player=new Audio(new URL(slug+".mp3",base));
   const session=current={player,button};
   button.textContent=label(stop);
   button.setAttribute("aria-label",button.textContent+" · "+name);
   button.setAttribute("aria-pressed","true");
   player.onended=()=>{if(current===session)reset()};
   player.onerror=()=>{if(current===session)reset(true)};
   animate(session,slug,exchange);
   player.play().catch(()=>{if(current===session)reset(true)});
  };
  return button;
 }
 window.KukuSound={make,stop:()=>reset()};
 window.addEventListener("pagehide",()=>reset());
 document.addEventListener("visibilitychange",()=>{if(document.hidden)reset()});
 document.getElementById("site-language").addEventListener("change",()=>{
  reset();
  document.querySelectorAll(".listen").forEach(b=>{
   b.textContent=label(b.words);
   b.setAttribute("aria-label",b.textContent+" · "+b.getAttribute("aria-label").split(" · ").pop());
  });
 });
 document.querySelectorAll("[data-voice]").forEach(node=>{
  node.appendChild(make(node.dataset.voice,node.dataset.voice));
 });
})();
