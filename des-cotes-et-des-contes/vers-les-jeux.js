/* Lien vers les autres jeux, ajouté en bas du menu */
(()=>{const ID="des-cotes-et-des-contes";
  try{const k='nutons-jeux-recents',r=JSON.parse(localStorage.getItem(k)||'{}');r[ID]=Date.now();localStorage.setItem(k,JSON.stringify(r))}catch{}
  const a=document.createElement('a');a.className='lig';a.href='../jeux/';a.innerHTML='Tous les jeux<small>Les autres jeux des Nutons</small>';document.getElementById('volet').append(a)})();
