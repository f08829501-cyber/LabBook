// Data layer: labs, computers and reservations (kept in localStorage)
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15];   // one-hour slots, lab closes at 16:00
const MAX_HOURS_PER_DAY = 3;
const DAYS_AHEAD = 7;

const LABS = [
  { id: "PA", name: "Programming Lab A", pcs: 20, soft: ["Python", "Java", "VS Code"] },
  { id: "EN", name: "Engineering Lab", pcs: 16, soft: ["MATLAB", "AutoCAD", "Python"] },
  { id: "MM", name: "Multimedia Lab", pcs: 12, soft: ["Photoshop", "Premiere", "Office"] },
  { id: "AI", name: "AI & Data Lab", pcs: 10, soft: ["Python", "Jupyter", "MATLAB"] },
  { id: "LR", name: "Library Research Corner", pcs: 8, soft: ["Office", "SPSS"] },
];

// Even-numbered PCs have every package of the lab; odd ones miss the last one
function pcsOf(lab) {
  return Array.from({ length: lab.pcs }, (_, i) => ({ no: i + 1, soft: i % 2 ? lab.soft.slice(0, -1) : lab.soft }));
}

const Store = {
  key: "labbook.team2.reservations",
  list() { return JSON.parse(localStorage.getItem(this.key) || "[]"); },
  save(all) { localStorage.setItem(this.key, JSON.stringify(all)); },
  add(r) { const all = this.list(); all.push(r); this.save(all); },
  update(code, patch) { this.save(this.list().map(r => (r.code === code ? { ...r, ...patch } : r))); },
  // reservations that occupy a PC during the given hour (cancelled and no-show free the PC)
  at(lab, day, hour) {
    return this.list().filter(r => r.lab === lab && r.day === day && !["cancelled", "noshow"].includes(r.status)
      && hour >= r.start && hour < r.start + r.hours);
  },
};

// YYYY-MM-DD in local time (toISOString would use UTC and shift late-evening dates)
function localDay(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function addDays(day, n) { const d = new Date(day + "T12:00"); d.setDate(d.getDate() + n); return localDay(d); }
function newCode() { return "R-" + Math.random().toString(36).slice(2, 6).toUpperCase(); }
const hh = h => String(h).padStart(2, "0") + ":00";
const el = id => document.getElementById(id);

// Demo data so the timetable is not empty on first visit
function seedDemo() {
  if (Store.list().length) return;
  const today = localDay(), out = [];
  let n = 11;
  const rnd = () => (n = (n * 9301 + 49297) % 233280) / 233280;
  LABS.forEach(lab => [0, 1].forEach(off => HOURS.forEach(h => {
    const full = lab.id === "AI" && off === 0 && h >= 10 && h <= 11;
    const busy = full ? lab.pcs : Math.floor(rnd() * lab.pcs * 0.75);
    for (let p = 1; p <= busy; p++) {
      out.push({ code: newCode(), student: String(444010000 + p * 37 + h), lab: lab.id, pc: p, day: addDays(today, off),
        start: h, hours: 1, status: off === 0 && h < 10 && rnd() > 0.3 ? "in" : "booked" });
    }
  })));
  Store.save(out);
}
