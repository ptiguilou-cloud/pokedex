/* Musique de fond en boucle, commune aux jeux des Nutons.
   Le fichier contient une demi-seconde de marge avant et après la boucle : on ne rejoue que le milieu, sans blanc.
   Musique.pret({duree, son}) : duree = longueur de la boucle en secondes, son = () => le son du jeu est-il activé ?
   Un bouton <button data-mus> passe de Douce à Forte, puis à Coupée. */
const Musique=(()=>{
  const CLE='nutons-musique-v1',NOMS=['coupée','douce','forte'],VOL=[0,.1,.2],MARGE=.5;
  let niv=1,o=null,ctx=null,vol=null,src=null,tampon=null,charge=false,geste=false;
  try{const v=localStorage.getItem(CLE);if(v!=null)niv=Math.max(0,Math.min(2,+v||0))}catch{}
  const veut=()=>geste&&niv>0&&!document.hidden&&o.son();
  async function lit(){charge=true;try{
      const r=await fetch('musique.mp3');if(!r.ok)throw 0;const d=await r.arrayBuffer();
      // décodée à 32 kHz pour ménager la mémoire des téléphones
      const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;tampon=await new Promise((ok,non)=>{const p=new O(2,1,32000).decodeAudioData(d,ok,non);p?.then?.(ok,non)});maj()
    }catch{charge=false}}
  function maj(){if(!o)return;const v=veut();if(v&&!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext);vol=ctx.createGain();vol.gain.value=0;vol.connect(ctx.destination)}catch{return}}
    if(v&&!tampon&&!charge)lit();
    if(v&&tampon&&!src){src=ctx.createBufferSource();src.buffer=tampon;src.loop=true;src.loopStart=MARGE;src.loopEnd=MARGE+o.duree;src.connect(vol);src.start(0,MARGE)}
    if(!ctx)return;const t=ctx.currentTime;if(v){ctx.resume();vol.gain.cancelScheduledValues(t);vol.gain.setTargetAtTime(src?VOL[niv]:0,t,.5)}else{vol.gain.cancelScheduledValues(t);vol.gain.setTargetAtTime(0,t,.08);setTimeout(()=>{if(!veut())ctx.suspend()},document.hidden?0:450)}}
  const texte=()=>'Musique '+NOMS[niv];
  document.addEventListener('click',e=>{geste=true;const b=e.target.closest?.('[data-mus]');if(b){niv=(niv+2)%3;try{localStorage.setItem(CLE,niv)}catch{}document.querySelectorAll('[data-mus]').forEach(x=>x.textContent=texte())}setTimeout(maj,0)});
  document.addEventListener('keydown',()=>{geste=true;setTimeout(maj,0)});
  document.addEventListener('visibilitychange',maj);
  return{pret(x){o=x;maj()},texte,etat:()=>({niv,joue:!!src&&veut(),ctx:ctx?.state,volume:vol?.gain.value,duree:tampon?.duration})}
})();
