// One player per page. Only a deliberate click starts an audio request.
(function(){
 const base=new URL("audio/",document.currentScript.src);
 const codes=["en","fr","es","it","nl","de"];
 const voice=["Listen","Écouter","Escuchar","Ascolta","Luister","Anhören"];
 const duo=["Play dialogue","Écouter le dialogue","Escuchar el diálogo","Ascolta il dialogo","Dialoog beluisteren","Dialog anhören"];
 const stop=["Stop","Arrêter","Parar","Ferma","Stoppen","Stoppen"];
 const retry=["Try again","Réessayer","Reintentar","Riprova","Opnieuw","Erneut versuchen"];
 const label=words=>words[codes.indexOf(document.getElementById("site-language").value)]||words[0];
 let current=null;
 function reset(error=false){
  if(!current)return;
  const {player,button,tick}=current;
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
   if(exchange){
    const {root,answer,bird,audio}=exchange;
    const lines=root.querySelectorAll(".line");
    answer.open=false;
    let last=-1;
    function frame(){
     if(current!==session)return;
     const ms=player.currentTime*1000;
     const phase=ms>=audio.kuku?2:ms>=audio.bruno?1:0;
     if(phase!==last){
      last=phase;
      lines.forEach((line,i)=>line.classList.toggle("speaking",i===phase));
      if(phase===1)answer.open=true;
      if(phase===2){bird.hidden=false;bird.scrollIntoView({block:"nearest"})}
     }
     session.tick=requestAnimationFrame(frame);
    }
    player.onplaying=()=>{if(last===-1)frame()};
   }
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
