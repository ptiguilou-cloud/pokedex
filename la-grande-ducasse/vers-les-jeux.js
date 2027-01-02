/* Bouton « Tous les jeux » : ramène au menu des jeux des Nutons. Il se place dans le menu du jeu, avec son style. */
(()=>{const ID="la-grande-ducasse", VERS="../jeux/", OU=[["#howto", "ghost"], ["#nav > button:last-of-type", ""]];
  try{const k='nutons-jeux-recents',r=JSON.parse(localStorage.getItem(k)||'{}');r[ID]=Date.now();localStorage.setItem(k,JSON.stringify(r))}catch{}
  const pose=()=>{for(const[sel,cl] of OU)document.querySelectorAll(sel).forEach(m=>{
    if(m.classList.contains('vers-jeux')||(m.nextElementSibling&&m.nextElementSibling.classList.contains('vers-jeux')))return;
    const b=document.createElement('button');b.type='button';b.className=(cl?cl+' ':'')+'vers-jeux';b.textContent='Tous les jeux';
    b.title='Revenir au menu des jeux des Nutons';
    b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();location.href=VERS},true);m.after(b)})};
  new MutationObserver(pose).observe(document.documentElement,{childList:true,subtree:true});pose()})();
