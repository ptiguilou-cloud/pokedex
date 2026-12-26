/* Lien vers les autres jeux, ajouté dans le menu à côté du bouton de musique */
(()=>{const ID="la-grande-melee";
  try{const k='nutons-jeux-recents',r=JSON.parse(localStorage.getItem(k)||'{}');r[ID]=Date.now();localStorage.setItem(k,JSON.stringify(r))}catch{}
  const pose=()=>document.querySelectorAll('[data-mus]').forEach(m=>{if(m.parentNode.querySelector('.vers-jeux'))return;const a=document.createElement('a');a.className=m.className+' vers-jeux';a.href='../jeux/';a.textContent='Tous les jeux';a.style.cssText='text-decoration:none;display:inline-flex;align-items:center;justify-content:center';m.after(a)});
  new MutationObserver(pose).observe(document.documentElement,{childList:true,subtree:true});pose()})();
