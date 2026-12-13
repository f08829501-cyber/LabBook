// Feature 1: Lab timetable – free computers per lab and hour (heat map)
function renderTimetable() {
  const day = el("ttDate").value;
  let html = `<tr><th>Lab</th>${HOURS.map(h => `<th>${hh(h)}</th>`).join("")}</tr>`;
  LABS.forEach(lab => {
    html += `<tr><td class="lab"><b>${lab.name}</b><small>${lab.pcs} PCs · ${lab.soft.join(", ")}</small></td>`;
    HOURS.forEach(h => {
      const free = lab.pcs - Store.at(lab.id, day, h).length;
      const level = free === 0 ? 0 : free <= lab.pcs / 4 ? 1 : 2;
      html += `<td><button class="cell l${level}" data-lab="${lab.id}" data-h="${h}" ${free ? "" : "disabled"}>`
        + `${free ? free + " free" : "Full"}</button></td>`;
    });
    html += "</tr>";
  });
  el("grid").innerHTML = html;
  el("grid").querySelectorAll("button.cell").forEach(b => {
    b.onclick = () => openReserve(b.dataset.lab, day, +b.dataset.h);
  });
}
