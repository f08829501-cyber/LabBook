// Feature 2: Reserve a PC – filter by software, pick a free computer, rules checked on submit
let chosenPc = null;
const labOf = id => LABS.find(l => l.id === id);

function openReserve(lab, day, hour) {
  el("lab").value = lab; el("day").value = day; el("start").value = hour;
  fillSoftware(); listPcs(); showPage("reserve");
}
function fillSoftware() {
  el("soft").innerHTML = `<option value="">Any</option>` + labOf(el("lab").value).soft.map(s => `<option>${s}</option>`).join("");
}
function busyPcs(lab, day, start, hours) {
  const set = new Set();
  for (let h = start; h < start + hours; h++) Store.at(lab, day, h).forEach(r => set.add(r.pc));
  return set;
}
function listPcs() {
  const lab = labOf(el("lab").value), soft = el("soft").value;
  const start = +el("start").value, hours = +el("dur").value;
  const busy = busyPcs(lab.id, el("day").value, start, hours);
  const free = pcsOf(lab).filter(p => !busy.has(p.no) && (!soft || p.soft.includes(soft)));
  chosenPc = null; el("go").disabled = true;
  el("pcs").innerHTML = free.length
    ? `<p class="hint">${free.length} matching computers are free from ${hh(start)} to ${hh(start + hours)}</p><div class="pcs">`
      + free.map(p => `<button type="button" class="pc" data-no="${p.no}">PC ${p.no}<small>${p.soft.join(" · ")}</small></button>`).join("") + "</div>"
    : `<p class="hint warn">No free computer matches. Try another hour or lab.</p>`;
  el("pcs").querySelectorAll(".pc").forEach(b => {
    b.onclick = () => {
      el("pcs").querySelectorAll(".pc").forEach(x => x.classList.remove("sel"));
      b.classList.add("sel"); chosenPc = +b.dataset.no; el("go").disabled = false;
    };
  });
}
function say(text, ok) { el("msg").textContent = text; el("msg").className = "msg " + (ok ? "ok" : "bad"); }

function reserve(e) {
  e.preventDefault();
  const sid = el("sid").value.trim(), lab = el("lab").value, day = el("day").value;
  const start = +el("start").value, hours = +el("dur").value, today = localDay();
  if (!/^\d{8,9}$/.test(sid)) return say("Student ID must be 8 or 9 digits.");
  if (day < today || day > addDays(today, DAYS_AHEAD)) return say(`You can reserve from today up to ${DAYS_AHEAD} days ahead.`);
  if (start + hours > 16) return say("The lab closes at 16:00 – choose an earlier start.");
  if (day === today && start <= new Date().getHours()) return say("This hour has already started.");
  if (busyPcs(lab, day, start, hours).has(chosenPc)) { listPcs(); return say("Someone just took this PC – please pick another."); }
  const used = Store.list().filter(r => r.student === sid && r.day === day && !["cancelled", "noshow"].includes(r.status))
    .reduce((sum, r) => sum + r.hours, 0);
  if (used + hours > MAX_HOURS_PER_DAY) return say(`Daily limit is ${MAX_HOURS_PER_DAY} hours – you already have ${used}.`);
  const r = { code: newCode(), student: sid, lab, pc: chosenPc, day, start, hours, status: "booked" };
  Store.add(r);
  say(`Reserved! Code ${r.code} · ${labOf(lab).name}, PC ${r.pc}, ${hh(start)}–${hh(start + hours)}`, true);
  listPcs(); renderMine(); renderTimetable();
}

function renderMine() {
  const sid = el("sid").value.trim();
  const mine = Store.list().filter(r => r.student === sid && r.status === "booked" && r.day >= localDay());
  el("mine").innerHTML = !sid ? `<li class="empty">Enter your student ID to see your reservations.</li>`
    : mine.length ? mine.map(r => `<li><b>${r.code}</b> ${labOf(r.lab).name} · PC ${r.pc}<br>`
      + `<small>${r.day} · ${hh(r.start)}–${hh(r.start + r.hours)}</small><button data-c="${r.code}">Cancel</button></li>`).join("")
    : `<li class="empty">No upcoming reservations.</li>`;
  el("mine").querySelectorAll("button").forEach(b => {
    b.onclick = () => { Store.update(b.dataset.c, { status: "cancelled" }); renderMine(); listPcs(); renderTimetable(); };
  });
}
