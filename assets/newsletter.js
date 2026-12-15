// Newsletter signup (Cloudflare Worker noon-newsletter). Messages follow the page language set by i18n.js.
(()=>{
  const API='https://noon-newsletter.noontech-hola.workers.dev/subscribe';
  const M={
    ok:{en:'Thanks! You are on the list.',fr:'Merci ! Tu es inscrit·e.',es:'¡Gracias! Ya estás en la lista.',it:'Grazie! Sei nella lista.',nl:'Bedankt! Je staat op de lijst.',de:'Danke! Du bist eingetragen.'},
    confirm:{en:'Almost done! Check your inbox and click the link to confirm.',fr:'Presque fini ! Ouvre l’e-mail reçu et clique sur le lien pour confirmer.',es:'¡Casi listo! Abre el correo que te hemos enviado y pulsa el enlace para confirmar.',it:'Quasi fatto! Apri l’email ricevuta e clicca sul link per confermare.',nl:'Bijna klaar! Open de e-mail die je kreeg en klik op de link om te bevestigen.',de:'Fast geschafft! Öffne die E-Mail und klicke auf den Link, um zu bestätigen.'},
    already:{en:'This address is already subscribed.',fr:'Cette adresse est déjà inscrite.',es:'Esta dirección ya está suscrita.',it:'Questo indirizzo è già iscritto.',nl:'Dit adres is al ingeschreven.',de:'Diese Adresse ist bereits eingetragen.'},
    bad_email:{en:'Please enter a valid email address.',fr:'Saisis une adresse e-mail valide.',es:'Introduce un correo electrónico válido.',it:'Inserisci un indirizzo email valido.',nl:'Vul een geldig e-mailadres in.',de:'Bitte gib eine gültige E-Mail-Adresse ein.'},
    no_consent:{en:'Please tick the box to agree.',fr:'Coche la case pour donner ton accord.',es:'Marca la casilla para dar tu consentimiento.',it:'Spunta la casella per dare il consenso.',nl:'Vink het vakje aan om akkoord te gaan.',de:'Bitte setze das Häkchen, um zuzustimmen.'},
    error:{en:'Something went wrong. Please try again later.',fr:'Un problème est survenu. Réessaie plus tard.',es:'Algo ha fallado. Inténtalo más tarde.',it:'Qualcosa è andato storto. Riprova più tardi.',nl:'Er ging iets mis. Probeer het later opnieuw.',de:'Etwas ist schiefgelaufen. Bitte versuche es später noch einmal.'}
  };
  const t=k=>{const l=document.documentElement.lang;return (M[k]||M.error)[l]||(M[k]||M.error).en};
  document.querySelectorAll('form.nl-form').forEach(f=>{
    const msg=f.querySelector('.nl-msg'),btn=f.querySelector('button');
    const say=(k,good)=>{msg.textContent=t(k);msg.className='nl-msg '+(good?'good':'bad')};
    f.addEventListener('submit',async e=>{
      e.preventDefault();
      const email=f.email.value.trim();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return say('bad_email');
      if(!f.consent.checked)return say('no_consent');
      btn.disabled=true;
      try{
        const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,consent:true,lang:document.documentElement.lang,source:f.dataset.source||location.pathname,website:f.website.value})});
        const d=await r.json().catch(()=>({}));
        if(r.ok&&d.ok){say(d.already?'already':d.confirm?'confirm':'ok',true);f.reset()}else say(d.error||'error');
      }catch{say('error')}finally{btn.disabled=false}
    });
  });
})();
