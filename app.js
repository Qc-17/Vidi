(() => {
  const KEY="vidi-movies-v1", THEME_KEY="vidi-theme", $=id=>document.getElementById(id);
  const dialog=$("movie-dialog"),form=$("movie-form");
  let movies=load(),sortMode="recent",viewMode="full",page="diary",calendarDate=new Date(),selectedDate=iso(new Date()),selectedActorKey=null,showAllActors=false;
  function load(){try{const d=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(d)?d.map(m=>({...m,type:m.type||"film"})):[]}catch{return[]}}
  function save(){localStorage.setItem(KEY,JSON.stringify(movies))}
  function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
  function iso(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
  function parseDate(s){return new Date(s+"T12:00:00")}
  function dateKey(m){return m.mode==="range"?m.to:m.date}
  function labelDate(m){const f=s=>new Intl.DateTimeFormat("it-IT",{day:"numeric",month:"short",year:"numeric"}).format(parseDate(s));return m.mode==="range"?f(m.from)+" – "+f(m.to):f(m.date)}
  function onDate(m,d){return m.mode==="range"?m.from<=d&&d<=m.to:m.date===d}
  function typeLabel(m){return m.type==="series"?"Serie":"Film"}
  function render(){const q=$("search").value.trim().toLocaleLowerCase("it");let list=movies.filter(m=>[m.title,m.actors,m.plot,m.notes].join(" ").toLocaleLowerCase("it").includes(q));list.sort((a,b)=>sortMode==="rating"?(b.rating??-1)-(a.rating??-1):sortMode==="oldest"?dateKey(a).localeCompare(dateKey(b)):dateKey(b).localeCompare(dateKey(a)));
    $("film-count").textContent=movies.length;const rated=movies.filter(m=>m.rating!=null);$("average-rating").textContent=rated.length?(rated.reduce((s,m)=>s+m.rating,0)/rated.length).toFixed(1).replace(".",","):"—";$("result-count").textContent=list.length+(list.length===1?" titolo":" titoli");
    $("empty-state").classList.toggle("hidden",movies.length>0);$("movie-list").classList.toggle("hidden",viewMode==="calendar"||!list.length);$("calendar-view").classList.toggle("hidden",viewMode!=="calendar");
    if(viewMode!=="calendar"){if(!list.length){$("movie-list").innerHTML=movies.length?'<div class="empty-state"><i class="bi bi-search"></i><h3>Nessun risultato</h3><p>Modifica la ricerca.</p></div>':""}else{$("movie-list").className="movie-list"+(viewMode==="compact"?" compact-list":"");$("movie-list").innerHTML=list.map(m=>'<article class="movie-card"><div class="movie-main"><div class="movie-meta"><span class="movie-date">'+esc(labelDate(m))+'</span><span class="type-tag">'+typeLabel(m)+'</span>'+(m.mode==="range"?'<span class="period-tag">Periodo</span>':"")+'</div><h3>'+esc(m.title)+'</h3>'+(viewMode==="full"?(m.rating!=null?'<div class="movie-rating">★ '+String(m.rating).replace(".",",")+'<span> / 10</span></div>':"")+(m.actors?'<p class="movie-actors"><strong>Cast · </strong>'+esc(m.actors)+'</p>':"")+(m.plot?'<p class="movie-plot"><strong>Trama · </strong>'+esc(m.plot)+'</p>':"")+(m.notes?'<p class="movie-notes">'+esc(m.notes)+'</p>':""):"")+'</div><div class="card-actions"><button class="icon-button" data-edit="'+esc(m.id)+'" aria-label="Modifica"><i class="bi bi-pencil"></i></button><button class="icon-button" data-delete="'+esc(m.id)+'" aria-label="Elimina"><i class="bi bi-trash3"></i></button></div></article>').join("")}} 
    if(viewMode==="calendar")renderCalendar();renderStats();
  }
  function setView(v){viewMode=v;document.querySelectorAll(".view-button").forEach(b=>b.classList.toggle("active",b.dataset.view===v));render()}
  function setPage(p){page=p;$("diary-page").classList.toggle("active-page",p==="diary");$("stats-page").classList.toggle("active-page",p==="stats");$("diary-page").hidden=p!=="diary";$("stats-page").hidden=p!=="stats";document.querySelectorAll(".nav-button").forEach(b=>b.classList.toggle("active",b.dataset.page===p));if(p==="stats")renderStats()}
  function renderCalendar(){const y=calendarDate.getFullYear(),mo=calendarDate.getMonth(),first=new Date(y,mo,1),offset=(first.getDay()+6)%7,days=new Date(y,mo+1,0).getDate();$("calendar-month").textContent=new Intl.DateTimeFormat("it-IT",{month:"long",year:"numeric"}).format(first);let cells=[];for(let i=0;i<42;i++){const day=i-offset+1,d=new Date(y,mo,day),key=iso(d),inside=day>0&&day<=days,has=inside&&movies.some(m=>onDate(m,key));cells.push('<button class="calendar-day '+(!inside?"outside ":"")+(has?"has-entry ":"")+(key===selectedDate?"selected ":"")+(key===iso(new Date())?"today":"")+'" data-date="'+key+'"><span class="day-number">'+d.getDate()+'</span></button>')}$("calendar-grid").innerHTML=cells.join("");renderCalendarDetail()}
  function renderCalendarDetail(){const d=parseDate(selectedDate),items=movies.filter(m=>onDate(m,selectedDate));$("calendar-detail").innerHTML='<h4>'+new Intl.DateTimeFormat("it-IT",{dateStyle:"full"}).format(d)+'</h4>'+(items.length?items.map(m=>'<div class="calendar-entry"><strong>'+esc(m.title)+'</strong><span>'+typeLabel(m)+(m.mode==="range"?" · periodo":"")+'</span></div>').join(""):'<p class="muted">Nessuna visione registrata in questa data.</p>')}
  function renderStats(){const films=movies.filter(m=>m.type!=="series"),series=movies.filter(m=>m.type==="series"),rated=movies.filter(m=>m.rating!=null),avg=rated.length?rated.reduce((s,m)=>s+m.rating,0)/rated.length:null,best=rated.slice().sort((a,b)=>b.rating-a.rating)[0];$("stat-total").textContent=movies.length;$("stat-films").textContent=films.length;$("stat-series").textContent=series.length;$("stat-average").textContent=avg==null?"—":avg.toFixed(1).replace(".",",")+"/10";$("stat-rated").textContent=rated.length+" titoli valutati";$("stat-best").textContent=best?best.rating+"/10":"—";$("stat-best-title").textContent=best?best.title:"Nessun dato";$("stat-rated-count").textContent=rated.length;
    const years={};movies.forEach(m=>{const y=dateKey(m).slice(0,4);years[y]=(years[y]||0)+1});const entries=Object.entries(years).sort((a,b)=>a[0].localeCompare(b[0])).slice(-8),max=Math.max(1,...entries.map(x=>x[1]));$("year-chart").innerHTML=entries.length?entries.map(([y,n])=>'<div class="bar-row"><span>'+y+'</span><div class="bar-track"><div class="bar-fill" style="width:'+(n/max*100)+'%"></div></div><strong>'+n+'</strong></div>').join(""):'<p class="muted">Aggiungi titoli per visualizzare il grafico.</p>';
    const bands=[["0–2",0,2],["2,5–4",2.5,4],["4,5–6",4.5,6],["6,5–8",6.5,8],["8,5–10",8.5,10]];$("rating-chart").innerHTML=rated.length?bands.map(([name,lo,hi])=>{const n=rated.filter(m=>m.rating>=lo&&m.rating<=hi).length;return '<div class="rating-row"><span>'+name+'</span><div class="bar-track"><div class="bar-fill" style="width:'+(n/rated.length*100)+'%"></div></div><strong>'+n+'</strong></div>'}).join(""):'<p class="muted">Non hai ancora inserito valutazioni.</p>';
    const actorMap=new Map();
    movies.forEach(m=>{
      const seenInTitle=new Set();
      String(m.actors||"").split(",").map(name=>name.trim()).filter(Boolean).forEach(name=>{
        const key=name.toLocaleLowerCase("it");
        if(seenInTitle.has(key))return;
        seenInTitle.add(key);
        const item=actorMap.get(key)||{name,count:0};
        item.count++;
        actorMap.set(key,item);
      });
    });
    const allActors=[...actorMap.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,"it"));
    const actors=showAllActors?allActors:allActors.slice(0,10);
    const actorMax=Math.max(1,...actors.map(x=>x.count));
    $("actor-chart").innerHTML=actors.length?actors.map(x=>'<div class="bar-row actor-row"><button class="actor-trigger'+(selectedActorKey===x.name.toLocaleLowerCase("it")?' selected':'')+'" type="button" data-actor="'+esc(x.name)+'" aria-pressed="'+(selectedActorKey===x.name.toLocaleLowerCase("it")?'true':'false')+'">'+esc(x.name)+'</button><div class="bar-track"><div class="bar-fill" style="width:'+(x.count/actorMax*100)+'%"></div></div><strong>'+x.count+'</strong></div>').join("")+(allActors.length>10?'<button class="actor-expand" type="button" id="toggle-all-actors">'+(showAllActors?"Mostra meno":"Espandi · Mostra tutti ("+allActors.length+")")+'</button>':""):'<p class="muted">Inserisci gli attori nelle schede dei titoli per visualizzare questa statistica.</p>';
    if(selectedActorKey){const actor=actors.find(x=>x.name.toLocaleLowerCase("it")===selectedActorKey);if(actor)renderActorDetail(actor.name);else{$("actor-detail").classList.add("hidden");selectedActorKey=null}}else $("actor-detail").classList.add("hidden");
    const recent=movies.slice().sort((a,b)=>dateKey(b).localeCompare(dateKey(a))).slice(0,5);$("recent-stats").innerHTML=recent.length?recent.map(m=>'<div class="recent-line"><strong>'+esc(m.title)+'</strong><span>'+esc(labelDate(m))+'</span></div>').join(""):'<p class="muted">Non hai ancora registrato titoli.</p>';
  }
  function renderActorDetail(actorName){
    const key=actorName.toLocaleLowerCase("it");
    const titles=movies.filter(m=>String(m.actors||"").split(",").some(name=>name.trim().toLocaleLowerCase("it")===key)).sort((a,b)=>dateKey(b).localeCompare(dateKey(a)));
    $("actor-detail").innerHTML='<div class="actor-detail-heading"><div><span class="eyebrow">FILMOGRAFIA NEL DIARIO</span><h3>'+esc(actorName)+'</h3><p>'+titles.length+' '+(titles.length===1?"titolo":"titoli")+' registrati</p></div><button class="icon-button" type="button" id="close-actor-detail" aria-label="Chiudi elenco"><i class="bi bi-x-lg"></i></button></div><div class="actor-title-list">'+titles.map(m=>'<article class="actor-title"><div><strong>'+esc(m.title)+'</strong><span>'+esc(labelDate(m))+'</span></div><small>'+typeLabel(m)+'</small></article>').join("")+'</div>';
    $("actor-detail").classList.remove("hidden");
  }
  function setDateMode(mode){const range=mode==="range";$("single-date").classList.toggle("hidden",range);$("range-date").classList.toggle("hidden",!range);$("watch-date").required=!range;$("date-from").required=range;$("date-to").required=range;$("date-help").textContent=range?"Indica un intervallo massimo di 30 giorni.":"Inserisci il giorno in cui hai visto il titolo."}
  function openForm(m){form.reset();$("form-error").textContent="";$("movie-id").value=m?.id||"";$("dialog-title").textContent=m?"Modifica titolo":"Aggiungi titolo";$("rating").value=m?.rating??7;$("rating-output").textContent=m?.rating==null?"Nessun voto":m.rating+"/10";$("title").value=m?.title||"";$("actors").value=m?.actors||"";$("plot").value=m?.plot||"";$("notes").value=m?.notes||"";form.querySelector('input[name="type"][value="'+(m?.type||"film")+'"]').checked=true;const mode=m?.mode||"single";form.querySelector('input[name="date-mode"][value="'+mode+'"]').checked=true;$("watch-date").value=m?.date||"";$("date-from").value=m?.from||"";$("date-to").value=m?.to||"";setDateMode(mode);dialog.showModal()}
  $("open-form").addEventListener("click",()=>openForm());$("empty-add").addEventListener("click",()=>openForm());$("close-form").addEventListener("click",()=>dialog.close());$("cancel-form").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
  form.querySelectorAll('[name="date-mode"]').forEach(r=>r.addEventListener("change",()=>setDateMode(r.value)));$("rating").addEventListener("input",()=>{$("rating-output").textContent=$("rating").value==="0"?"Nessun voto":$("rating").value+"/10"});$("search").addEventListener("input",render);
  document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{sortMode=b.dataset.sort;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()}));document.querySelectorAll(".view-button").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));document.querySelectorAll(".nav-button").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.page)));
  $("calendar-prev").addEventListener("click",()=>{calendarDate.setMonth(calendarDate.getMonth()-1);renderCalendar()});$("calendar-next").addEventListener("click",()=>{calendarDate.setMonth(calendarDate.getMonth()+1);renderCalendar()});$("calendar-grid").addEventListener("click",e=>{const b=e.target.closest("[data-date]");if(b){selectedDate=b.dataset.date;calendarDate=parseDate(selectedDate);renderCalendar()}});
  $("export-json").addEventListener("click",()=>{
    const payload={format:"vidi-diary",version:1,exportedAt:new Date().toISOString(),movies};
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json;charset=utf-8"});
    const url=URL.createObjectURL(blob),link=document.createElement("a");
    link.href=url;link.download="vidi-diario-"+iso(new Date())+".json";
    document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
    $("data-message").textContent="Backup JSON scaricato.";
  });
  $("export-pdf").addEventListener("click",()=>{
    if(!window.jspdf?.jsPDF){$("data-message").textContent="La libreria PDF non è disponibile. Controlla la connessione e riprova.";return}
    try{
      const {jsPDF}=window.jspdf,doc=new jsPDF({unit:"mm",format:"a4"});
      const pageWidth=doc.internal.pageSize.getWidth(),pageHeight=doc.internal.pageSize.getHeight(),margin=18,contentWidth=pageWidth-margin*2;
      let y=22;
      const addPage=()=>{doc.addPage();y=20};
      const ensure=(height)=>{if(y+height>pageHeight-18)addPage()};
      const write=(value,size=9,style="normal",color=[55,59,54],gap=4)=>{
        doc.setFont("helvetica",style);doc.setFontSize(size);doc.setTextColor(...color);
        const lines=doc.splitTextToSize(String(value),contentWidth);
        ensure(lines.length*size*.42+gap);
        doc.text(lines,margin,y);y+=lines.length*size*.42+gap;
      };
      doc.setFillColor(25,31,27);doc.rect(0,0,pageWidth,43,"F");
      doc.setFont("helvetica","bold");doc.setFontSize(25);doc.setTextColor(255,255,255);doc.text("vidi.",margin,23);
      doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(205,216,207);doc.text("DIARIO PERSONALE",margin,32);
      doc.setFont("helvetica","bold");doc.setFontSize(10);doc.setTextColor(255,255,255);doc.text(movies.length+" TITOLI",pageWidth-margin,25,{align:"right"});
      y=55;
      write("Le visioni",17,"bold",[32,38,33],7);
      const films=movies.filter(m=>m.type!=="series").length,series=movies.length-films,rated=movies.filter(m=>m.rating!=null);
      write(films+" film  |  "+series+" serie  |  "+rated.length+" valutazioni inserite",9,"normal",[105,111,104],9);
      const sorted=movies.slice().sort((a,b)=>dateKey(a).localeCompare(dateKey(b)));
      sorted.forEach(m=>{
        const date=labelDate(m),meta=date+"   /   "+typeLabel(m)+(m.mode==="range"?" · periodo":"");
        doc.setFont("helvetica","bold");doc.setFontSize(11);
        const titleLines=doc.splitTextToSize(m.title,contentWidth-8),cardHeight=9+titleLines.length*5;
        ensure(cardHeight+7);
        doc.setFillColor(239,242,237);doc.roundedRect(margin,y-4,contentWidth,cardHeight,2,2,"F");
        doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor(83,103,91);doc.text(meta,margin+4,y+2);
        doc.setFont("helvetica","bold");doc.setFontSize(11);doc.setTextColor(30,35,31);
        doc.text(titleLines,margin+4,y+8);y+=cardHeight+3;
        if(m.rating!=null)write("Valutazione: "+String(m.rating).replace(".",",")+"/10",8,"bold",[151,111,50],2);
        if(m.actors)write("Cast: "+m.actors,8,"normal",[85,91,84],2);
        if(m.plot)write(m.plot,8,"normal",[65,70,65],2);
        if(m.notes)write("Note: "+m.notes,8,"italic",[105,105,98],3);
        y+=3;
      });
      const total=doc.internal.getNumberOfPages();
      for(let pageNo=1;pageNo<=total;pageNo++){
        doc.setPage(pageNo);doc.setDrawColor(220,220,214);doc.line(margin,pageHeight-12,pageWidth-margin,pageHeight-12);
        doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor(130,135,128);
        doc.text("vidi.  |  Diario personale",margin,pageHeight-7);
        doc.text(pageNo+" / "+total,pageWidth-margin,pageHeight-7,{align:"right"});
      }
      doc.save("vidi-diario-"+iso(new Date())+".pdf");
      $("data-message").textContent="PDF del diario scaricato.";
    }catch(error){$("data-message").textContent="Non è stato possibile creare il PDF. Riprova."}
  });
  $("import-json").addEventListener("click",()=>$("import-file").click());
  $("import-file").addEventListener("change",async e=>{
    const file=e.target.files?.[0];if(!file)return;
    try{
      const parsed=JSON.parse(await file.text());
      const incoming=Array.isArray(parsed)?parsed:parsed?.format==="vidi-diary"&&Array.isArray(parsed.movies)?parsed.movies:null;
      if(!incoming)throw new Error("Il file non contiene un diario Vidi valido.");
      const valid=incoming.filter(m=>m&&typeof m==="object"&&!Array.isArray(m)&&typeof m.title==="string"&&m.title.trim());
      if(valid.length!==incoming.length)throw new Error("Il file contiene schede non valide. Nessun dato è stato modificato.");
      if(!confirm("L'importazione sostituirà il diario attuale con "+valid.length+" titoli. Continuare?"))return;
      movies=valid.map((m,i)=>{
        const mode=m.mode==="range"?"range":"single";
        const base={id:typeof m.id==="string"&&m.id?m.id:"import-"+Date.now()+"-"+i,title:m.title.trim(),type:m.type==="series"?"series":"film",mode,rating:typeof m.rating==="number"&&m.rating>=0&&m.rating<=10?m.rating:null,actors:typeof m.actors==="string"?m.actors:"",plot:typeof m.plot==="string"?m.plot:"",notes:typeof m.notes==="string"?m.notes:""};
        if(mode==="range"){base.from=typeof m.from==="string"?m.from:"";base.to=typeof m.to==="string"?m.to:"";}
        else base.date=typeof m.date==="string"?m.date:"";
        return base;
      });
      save();render();$("data-message").textContent="Importati "+movies.length+" titoli. Il diario è stato aggiornato.";
    }catch(error){$("data-message").textContent=error instanceof SyntaxError?"Il file non è un JSON valido.":error.message||"Impossibile importare il file."}
    finally{e.target.value=""}
  });
  $("actor-chart").addEventListener("click",e=>{
    if(e.target.closest("#toggle-all-actors")){showAllActors=!showAllActors;renderStats();return}
    const button=e.target.closest("[data-actor]");
    if(button){
      const key=button.dataset.actor.toLocaleLowerCase("it");
      selectedActorKey=selectedActorKey===key?null:key;
      renderStats();
    }
  });
  $("actor-detail").addEventListener("click",e=>{
    if(e.target.closest("#close-actor-detail")){selectedActorKey=null;renderStats()}
  });
  $("movie-list").addEventListener("click",e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit){const m=movies.find(x=>x.id===edit.dataset.edit);if(m)openForm(m)}if(del){const m=movies.find(x=>x.id===del.dataset.delete);if(m&&confirm('Eliminare "'+m.title+'" dal diario?')){movies=movies.filter(x=>x.id!==m.id);save();render()}}});
  form.addEventListener("submit",e=>{e.preventDefault();$("form-error").textContent="";const title=$("title").value.trim(),mode=form.querySelector('[name="date-mode"]:checked').value,type=form.querySelector('[name="type"]:checked').value;const dates=mode==="range"?{from:$("date-from").value,to:$("date-to").value}:{date:$("watch-date").value};if(!title){$("form-error").textContent="Inserisci il titolo.";return}if(mode==="range"){if(!dates.from||!dates.to){$("form-error").textContent="Inserisci entrambe le date.";return}const days=(Date.parse(dates.to+"T00:00:00Z")-Date.parse(dates.from+"T00:00:00Z"))/86400000;if(days<0){$("form-error").textContent="La data finale precede quella iniziale.";return}if(days>30){$("form-error").textContent="Il periodo non può superare 30 giorni.";return}}else if(!dates.date){$("form-error").textContent="La data è obbligatoria.";return}
    const id=$("movie-id").value||(crypto.randomUUID?crypto.randomUUID():String(Date.now())),v=Number($("rating").value),m={id,title,type,mode,...dates,rating:v===0?null:v,actors:$("actors").value.trim(),plot:$("plot").value.trim(),notes:$("notes").value.trim()};const i=movies.findIndex(x=>x.id===id);if(i<0)movies.push(m);else movies[i]=m;save();render();dialog.close()});
  const savedTheme=localStorage.getItem(THEME_KEY);if(savedTheme==="dark"||savedTheme==="light")document.documentElement.dataset.theme=savedTheme;else if(matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.dataset.theme="dark";
  function themeIcon(){const dark=document.documentElement.dataset.theme==="dark";$("theme-toggle").innerHTML=dark?'<i class="bi bi-sun"></i>':'<i class="bi bi-moon-stars"></i>';$("theme-toggle").setAttribute("aria-label",dark?"Attiva tema chiaro":"Attiva tema scuro");document.querySelector('meta[name="theme-color"]').content=dark?"#151815":"#f5f3f0"}
  $("theme-toggle").addEventListener("click",()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==="dark"?"light":"dark";localStorage.setItem(THEME_KEY,document.documentElement.dataset.theme);themeIcon()});themeIcon();render();
  if("serviceWorker" in navigator && location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();