// Feature 3: Supervisor dashboard – check-in, no-show and usage numbers
const STATUS = { booked: "Waiting", in: "Checked in", noshow: "No-show" };

function renderSupervisor() {
  const lab = el("svLab").value, day = el("svDate").value;
  const rows = Store.list().filter(r => r.lab === lab && r.day === day && r.status !== "cancelled")
    .sort((a, b) => a.start - b.start || a.pc - b.pc);
  const checked = rows.filter(r => r.status === "in").length;
  const perHour = HOURS.map(h => rows.filter(r => h >= r.start && h < r.start + r.hours).length);
  const peak = Math.max(...perHour);

  el("tTotal").textContent = rows.length;
  el("tIn").textContent = rows.length ? Math.round((checked / rows.length) * 100) + "%" : "0%";
  el("tPeak").textContent = peak ? hh(HOURS[perHour.indexOf(peak)]) : "–";

  el("svTable").innerHTML = `<tr><th>Time</th><th>PC</th><th>Student</th><th>Code</th><th>Status</th><th></th></tr>`
    + (rows.length ? rows.map(r => `<tr><td>${hh(r.start)}–${hh(r.start + r.hours)}</td><td>PC ${r.pc}</td><td>${r.student}</td>`
      + `<td>${r.code}</td><td><span class="st ${r.status}">${STATUS[r.status]}</span></td><td>`
      + (r.status === "booked" ? `<button data-c="${r.code}" data-s="in">Check in</button><button class="ghost" data-c="${r.code}" data-s="noshow">No-show</button>` : "")
      + `</td></tr>`).join("")
      : `<tr><td colspan="6" class="empty">No reservations for this lab on this day.</td></tr>`);
  el("svTable").querySelectorAll("button").forEach(b => {
    b.onclick = () => { Store.update(b.dataset.c, { status: b.dataset.s }); renderSupervisor(); };
  });
}
