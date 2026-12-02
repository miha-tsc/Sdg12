(() => {
  const photos = window.galleryPhotos || [];
  const grid = document.querySelector("#photo-grid");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function render(filter="all") {
    grid.innerHTML = photos.filter(p => filter==="all" || p.tag===filter).map(p => `
      <article class="photo-card"><img src="${esc(p.src)}" alt="${esc(p.title)}" loading="lazy"><div class="photo-copy"><span>${esc(p.place)}</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p><small>${esc(p.author)}</small></div></article>`).join("");
  }
  render();
  document.querySelectorAll(".filter").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b)); render(b.dataset.filter);
  }));
  const menu = document.querySelector(".menu-toggle"), nav = document.querySelector("#main-nav");
  menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open);});
  nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menu.setAttribute("aria-expanded","false");nav.classList.remove("open");}));

  const questions = [
    {q:"Kaj je najboljši prvi korak pred nakupom novega izdelka?",a:["Kupim najcenejšega","Premislim, ali ga res potrebujem","Izberem izdelek z največ embalaže"],correct:1,why:"Preprečevanje nepotrebnega nakupa je učinkovitejše kot ravnanje z odpadkom šele na koncu."},
    {q:"Kaj pomeni ponovno uporabiti izdelek?",a:["Uporabiti ga še enkrat ali za drug namen","Takoj ga zavreči","Kupiti dva nova"],correct:0,why:"Ponovna uporaba podaljša življenjsko dobo izdelka in zmanjša potrebo po novih virih."},
    {q:"Kaj lahko narediš, če se ti pokvari naprava?",a:["Vedno jo takoj zamenjam","Preverim možnost popravila","Odložim jo med mešane odpadke"],correct:1,why:"Popravilo lahko prihrani materiale in energijo, potrebne za izdelavo nove naprave."},
    {q:"Kako lahko zmanjšamo zavrženo hrano?",a:["Načrtujemo obroke in pravilno shranjujemo živila","Kupujemo brez načrta","Zavržemo ostanke takoj po obroku"],correct:0,why:"Načrtovanje nakupov in pravilno shranjevanje pomagata preprečevati nastajanje odpadne hrane."},
    {q:"Kaj je pomembno pri ločevanju odpadkov?",a:["Vse odpadke damo v isti zabojnik","Upoštevamo lokalna navodila za ločevanje","Embalažo odvržemo v naravo"],correct:1,why:"Pravilno ločevanje omogoča ustrezno nadaljnjo obdelavo materialov. Vedno preveri navodila svoje občine."}
  ];
  let qi=0,score=0,answered=false;
  const q=document.querySelector("#question"),answers=document.querySelector("#answers"),feedback=document.querySelector("#feedback"),next=document.querySelector("#next-question");
  function showQuestion(){
    answered=false; const item=questions[qi]; document.querySelector("#question-count").textContent=`VPRAŠANJE ${qi+1} / ${questions.length}`;
    document.querySelector("#quiz-score").textContent=`${score} točk`;q.textContent=item.q;feedback.textContent="";next.disabled=true;next.textContent=qi===questions.length-1?"Pokaži rezultat":"Naprej";
    answers.innerHTML=item.a.map((a,i)=>`<button class="answer" data-index="${i}">${esc(a)}</button>`).join("");
    answers.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>choose(Number(b.dataset.index))));
  }
  function choose(index){
    if(answered)return;answered=true;const item=questions[qi],correct=index===item.correct;if(correct)score++;
    answers.querySelectorAll("button").forEach((b,i)=>{b.disabled=true;if(i===item.correct)b.classList.add("correct");else if(i===index)b.classList.add("wrong");});
    feedback.textContent=(correct?"Pravilno! ":"Ni čisto tako. ")+item.why;document.querySelector("#quiz-score").textContent=`${score} točk`;next.disabled=false;
  }
  next.addEventListener("click",()=>{if(!answered)return;if(qi<questions.length-1){qi++;showQuestion();}else{q.textContent=`Dosegel/-la si ${score} od ${questions.length} točk.`;answers.innerHTML="";feedback.textContent=score===5?"Odlično! Zelo dobro razumeš načela odgovorne porabe.":"Dober začetek! Preberi razlage in poskusi kviz še enkrat.";next.textContent="Ponovi kviz";next.disabled=false;next.onclick=()=>{qi=0;score=0;next.onclick=null;showQuestion();};}});
  showQuestion();

  const checks=[...document.querySelectorAll(".pledge-list input")];
  checks.forEach((c,i)=>{c.checked=localStorage.getItem("sdg12-pledge-"+i)==="1";c.addEventListener("change",()=>{localStorage.setItem("sdg12-pledge-"+i,c.checked?"1":"0");updateProgress();});});
  function updateProgress(){const done=checks.filter(c=>c.checked).length,pct=Math.round(done/checks.length*100);document.querySelector("#progress-text").textContent=`${done} od ${checks.length} izzivov opravljenih`;document.querySelector("#progress-percent").textContent=pct+"%";document.querySelector("#progress-bar").style.width=pct+"%";}
  updateProgress();
})();