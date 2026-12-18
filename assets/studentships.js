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
  fetch("data/studentships.json?v=" + DATA_V).then(r => r.json()).then(items => {
    list.innerHTML = items.map(s => {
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
          <p class="ss-apply"><a class="btn" href="${FORM}">Apply for ${esc(s.code)}</a></p>
        </div>
      </li>`;
    }).join("");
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
    // Deep link: apply.html#NG2701 opens that project
    const m = location.hash.match(/^#(NG\d{4})$/i);
    if (m) {
      const b = list.querySelector(`[aria-controls="ss-${m[1].toUpperCase()}"]`);
      if (b) { b.click(); setTimeout(() => b.scrollIntoView({ block: "start" }), 50); }
    }
  }).catch(() => { list.innerHTML = '<li class="project-row"><p>The project list could not be loaded. Please refresh the page.</p></li>'; });
})();
