// Advertised studentships on Apply > For students. Data: data/studentships.json
// Fields: code, title, department, institution, supervisors [{name, affiliation, external}], summary [], profile []
// Paragraphs starting "li:" are bullet points.
(function () {
  const list = document.getElementById("studentship-list");
  if (!list) return;
  const FORM = "https://standrews.eu.qualtrics.com/jfe/form/SV_0iVVLyFMrRfpXiC";
  function paras(arr) {
    let html = "", ul = [];
    const flush = () => { if (ul.length) { html += "<ul class=\"plain\">" + ul.map(t => `<li>${esc(t)}</li>`).join("") + "</ul>"; ul = []; } };
    arr.forEach(t => { if (t.startsWith("li:")) ul.push(t.slice(3)); else { flush(); html += `<p>${esc(t)}</p>`; } });
    flush();
    return html;
  }
  let items = [], inst = null, query = "";
  // Contact button: lead supervisor's email if known, otherwise the NETGAIN inbox
  function contact(s) {
    const subj = encodeURIComponent(`NETGAIN studentship ${s.code} enquiry`);
    return s.contact
      ? ` <a class="btn btn-ghost" href="mailto:${esc(s.contact)}?subject=${subj}">Contact lead supervisor</a>`
      : ` <a class="btn btn-ghost" href="mailto:netgain@st-andrews.ac.uk?subject=${subj}">Ask about this project</a>`;
  }
  function row(s) {
    const lead = s.supervisors[0];
    const team = s.supervisors.map(p => `<li>${esc(p.name)}, ${esc(p.affiliation)}</li>`).join("");
    return `
      <li class="project-row inst-${s.institution}">
        <button class="project-toggle" aria-expanded="false" aria-controls="ss-${s.code}">
          <span class="project-title"><span><span class="ss-code">${esc(s.code)}</span> ${esc(s.title)}</span></span>
          <span class="project-team">Lead supervisor ${esc(lead.name)}, ${esc(lead.affiliation)}</span>
        </button>
        <div class="project-summary ss-body" id="ss-${s.code}" hidden>
          <h4>Supervisory team</h4><ul class="plain">${team}</ul>
          <h4>Based in</h4><p>${esc(s.department)}</p>
          <h4>Project summary</h4>${paras(s.summary)}
          <h4>Student profile</h4>${paras(s.profile)}
          <p class="ss-apply"><a class="btn" href="${FORM}">Apply for ${esc(s.code)}</a>${contact(s)}</p>
        </div>
      </li>`;
  }
  function matches(s) {
    if (inst && s.institution !== inst) return false;
    if (!query) return true;
    const hay = [s.code, s.title, s.department, ...s.supervisors.map(p => p.name + " " + p.affiliation), ...s.summary, ...s.profile].join(" ").toLowerCase();
    return query.toLowerCase().split(/\s+/).every(w => hay.includes(w));
  }
  function render() {
    const shown = items.filter(matches);
    list.innerHTML = shown.length ? shown.map(row).join("") : '<li class="project-row"><p class="count">No studentships match.</p></li>';
    list.querySelectorAll(".project-toggle").forEach(b => b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") !== "true";
      list.querySelectorAll('.project-toggle[aria-expanded="true"]').forEach(o => {
        if (o === b) return;
        o.setAttribute("aria-expanded", "false");
        document.getElementById(o.getAttribute("aria-controls")).hidden = true;
        o.closest(".project-row").classList.remove("open");
      });
      b.setAttribute("aria-expanded", open);
      document.getElementById(b.getAttribute("aria-controls")).hidden = !open;
      b.closest(".project-row").classList.toggle("open", open);
      if (open) history.replaceState(null, "", "#" + b.getAttribute("aria-controls").slice(3));
    }));
    const c = document.getElementById("ss-count");
    if (c) c.textContent = shown.length === items.length ? `${items.length} studentships` : `${shown.length} of ${items.length}`;
  }
  fetch("data/studentships.json?v=" + DATA_V).then(r => r.json()).then(data => {
    items = data;
    const chips = document.getElementById("ss-insts");
    if (chips) Object.entries(INSTITUTIONS).forEach(([k, v]) => {
      if (!items.some(s => s.institution === k)) return;
      const b = document.createElement("button");
      b.type = "button"; b.textContent = v; b.className = "chip inst-" + k;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        inst = inst === k ? null : k;
        chips.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", x === b && inst !== null));
        render();
      });
      chips.appendChild(b);
    });
    const search = document.getElementById("ss-search");
    if (search) search.addEventListener("input", e => { query = e.target.value.trim(); render(); });
    render();
    // Deep link: apply.html#NG2701 opens that project
    const m = location.hash.match(/^#(NG\d{4})$/i);
    if (m) {
      const b = list.querySelector(`[aria-controls="ss-${m[1].toUpperCase()}"]`);
      if (b) { b.click(); setTimeout(() => b.scrollIntoView({ block: "start" }), 50); }
    }
  }).catch(() => { list.innerHTML = '<li class="project-row"><p>The project list could not be loaded. Please refresh the page.</p></li>'; });
})();
