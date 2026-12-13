// Start-up: navigation, drop-down lists and first render
function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("on", p.id === id));
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.page === id));
  if (id === "timetable") renderTimetable();
  if (id === "supervisor") renderSupervisor();
}

seedDemo();
const startDay = localDay();
["ttDate", "day", "svDate"].forEach(id => { el(id).value = startDay; });
el("day").min = startDay;
el("day").max = addDays(startDay, DAYS_AHEAD);
const labOptions = LABS.map(l => `<option value="${l.id}">${l.name}</option>`).join("");
el("lab").innerHTML = labOptions;
el("svLab").innerHTML = labOptions;
el("start").innerHTML = HOURS.map(h => `<option value="${h}">${hh(h)}</option>`).join("");

document.querySelectorAll("nav button").forEach(b => { b.onclick = () => showPage(b.dataset.page); });
el("ttDate").onchange = renderTimetable;
el("lab").onchange = () => { fillSoftware(); listPcs(); };
["day", "start", "dur", "soft"].forEach(id => { el(id).onchange = listPcs; });
el("sid").oninput = renderMine;
el("form").onsubmit = reserve;
["svLab", "svDate"].forEach(id => { el(id).onchange = renderSupervisor; });

fillSoftware(); listPcs(); renderMine(); renderTimetable();
