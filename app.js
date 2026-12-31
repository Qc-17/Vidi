(() => {
  const STORAGE_KEY = "vidi-movies-v1";
  const $ = (id) => document.getElementById(id);
  const dialog = $("movie-dialog");
  const form = $("movie-form");
  let movies = loadMovies();
  let sortMode = "recent";

  function loadMovies() {
    try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(data) ? data : []; }
    catch { return []; }
  }
  function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(movies)); }
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
  }
  function dateLabel(movie) {
    const fmt = value => new Intl.DateTimeFormat("it-IT", {day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(value + "T12:00:00Z"));
    return movie.mode === "range" ? fmt(movie.from) + " – " + fmt(movie.to) : fmt(movie.date);
  }
  function render() {
    const query = $("search").value.trim().toLocaleLowerCase("it");
    const visible = movies.filter(m => [m.title,m.actors,m.plot,m.notes].join(" ").toLocaleLowerCase("it").includes(query));
    visible.sort((a,b) => sortMode === "rating" ? (b.rating ?? -1) - (a.rating ?? -1) : sortMode === "oldest" ? dateKey(a)-dateKey(b) : dateKey(b)-dateKey(a));
    $("film-count").textContent = movies.length;
    const rated = movies.filter(m => m.rating !== null && m.rating !== undefined);
    $("average-rating").textContent = rated.length ? (rated.reduce((sum,m)=>sum+m.rating,0)/rated.length).toFixed(1).replace(".",",") : "—";
    $("result-count").textContent = visible.length + (visible.length === 1 ? " titolo" : " titoli");
    $("empty-state").classList.toggle("hidden", movies.length > 0);
    $("movie-list").classList.toggle("hidden", visible.length === 0);
    if (!movies.length) return;
    if (!visible.length) {
      $("movie-list").innerHTML = '<div class="empty-state"><div class="empty-icon">⌕</div><h3>Nessun film trovato</h3><p>Prova con un altro titolo o nome.</p></div>';
      $("movie-list").classList.remove("hidden");
      return;
    }
    $("movie-list").innerHTML = visible.map(m => `
      <article class="movie-card">
        <div class="movie-main">
          <div class="movie-meta"><span class="movie-date">${escapeHTML(dateLabel(m))}</span>${m.mode === "range" ? '<span class="period-tag">Periodo indicativo</span>' : ""}</div>
          <h3>${escapeHTML(m.title)}</h3>
          ${m.rating !== null && m.rating !== undefined ? `<div class="movie-rating">★ ${String(m.rating).replace(".",",")}<span> / 10</span></div>` : ""}
          ${m.actors ? `<p class="movie-actors"><strong>Cast · </strong>${escapeHTML(m.actors)}</p>` : ""}
          ${m.plot ? `<p class="movie-plot"><strong>Trama · </strong>${escapeHTML(m.plot)}</p>` : ""}
          ${m.notes ? `<p class="movie-notes">${escapeHTML(m.notes)}</p>` : ""}
        </div>
        <div class="card-actions"><button class="icon-button" data-edit="${escapeHTML(m.id)}" aria-label="Modifica ${escapeHTML(m.title)}" title="Modifica">✎</button><button class="icon-button" data-delete="${escapeHTML(m.id)}" aria-label="Elimina ${escapeHTML(m.title)}" title="Elimina">⌫</button></div>
      </article>`).join("");
  }
  function dateKey(m) { return new Date((m.mode === "range" ? m.to : m.date) + "T00:00:00").getTime(); }
  function setMode(mode) {
    const range = mode === "range";
    $("single-date").classList.toggle("hidden", range);
    $("range-date").classList.toggle("hidden", !range);
    $("watch-date").required = !range;
    $("date-from").required = range;
    $("date-to").required = range;
    $("date-help").textContent = range ? "Indica un intervallo massimo di 30 giorni." : "Inserisci il giorno in cui hai visto il film.";
  }
  function openForm(movie) {
    form.reset();
    $("form-error").textContent = "";
    $("movie-id").value = movie?.id || "";
    $("dialog-title").textContent = movie ? "Modifica film" : "Aggiungi un film";
    $("rating").value = movie?.rating ?? 7;
    $("rating-output").textContent = movie?.rating == null ? "Nessun voto" : movie.rating + "/10";
    $("title").value = movie?.title || "";
    $("actors").value = movie?.actors || "";
    $("plot").value = movie?.plot || "";
    $("notes").value = movie?.notes || "";
    const mode = movie?.mode || "single";
    form.querySelector('input[name="date-mode"][value="' + mode + '"]').checked = true;
    $("watch-date").value = movie?.date || "";
    $("date-from").value = movie?.from || "";
    $("date-to").value = movie?.to || "";
    setMode(mode);
    dialog.showModal();
  }
  function closeForm() { dialog.close(); }
  $("open-form").addEventListener("click", () => openForm());
  $("empty-add").addEventListener("click", () => openForm());
  $("close-form").addEventListener("click", closeForm);
  $("cancel-form").addEventListener("click", closeForm);
  dialog.addEventListener("click", event => { if (event.target === dialog) closeForm(); });
  form.querySelectorAll('input[name="date-mode"]').forEach(radio => radio.addEventListener("change", () => setMode(radio.value)));
  $("rating").addEventListener("input", () => $("rating-output").textContent = $("rating").value === "0" ? "Nessun voto" : $("rating").value + "/10");
  $("search").addEventListener("input", render);
  document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
    sortMode = button.dataset.sort;
    document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === button));
    render();
  }));
  $("movie-list").addEventListener("click", event => {
    const edit = event.target.closest("[data-edit]");
    const remove = event.target.closest("[data-delete]");
    if (edit) { const movie = movies.find(m => m.id === edit.dataset.edit); if (movie) openForm(movie); }
    if (remove) {
      const movie = movies.find(m => m.id === remove.dataset.delete);
      if (movie && confirm('Eliminare "' + movie.title + '" dal diario?')) {
        movies = movies.filter(m => m.id !== movie.id); persist(); render();
      }
    }
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    $("form-error").textContent = "";
    const title = $("title").value.trim();
    const mode = form.querySelector('input[name="date-mode"]:checked').value;
    if (!title) { $("form-error").textContent = "Inserisci il titolo del film."; return; }
    const dates = mode === "range" ? {from:$("date-from").value,to:$("date-to").value} : {date:$("watch-date").value};
    if (mode === "range") {
      if (!dates.from || !dates.to) { $("form-error").textContent = "Inserisci entrambe le date del periodo."; return; }
      const days = (Date.parse(dates.to+"T00:00:00Z")-Date.parse(dates.from+"T00:00:00Z"))/86400000;
      if (days < 0) { $("form-error").textContent = "La data finale non può precedere quella iniziale."; return; }
      if (days > 30) { $("form-error").textContent = "Il periodo non può superare 30 giorni."; return; }
    } else if (!dates.date) { $("form-error").textContent = "La data di visione è obbligatoria."; return; }
    const id = $("movie-id").value || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
    const rating = Number($("rating").value);
    const movie = {id,title,mode,...dates,rating:rating === 0 ? null : rating,actors:$("actors").value.trim(),plot:$("plot").value.trim(),notes:$("notes").value.trim()};
    const index = movies.findIndex(m => m.id === id);
    if (index >= 0) movies[index] = movie; else movies.push(movie);
    persist(); render(); closeForm();
  });
  render();
})();