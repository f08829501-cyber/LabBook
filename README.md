# LabBook – Computer Lab PC Reservations

A web app that lets students reserve a computer in a university lab by the hour, and lets lab supervisors manage check-ins.
Built for the Project Management course at Umm Al-Qura University (1447 / 1448 H).

## Main functions
1. **Lab Timetable** – a heat map of free computers for every lab and hour of the day.
2. **Reserve a PC** – filter computers by the software you need (Python, MATLAB, Photoshop…), pick one and reserve 1–2 hours.
   Rules: student ID of 8–9 digits, up to 7 days ahead, max 3 hours per day, no overlapping reservations on the same PC.
3. **Supervisor Dashboard** – today's reservations per lab, check-in / no-show buttons, check-in rate and busiest hour.

## Run it
Open `index.html` in any modern browser. No server or installation is needed; data is stored in the browser (localStorage).

## Files
| File | Purpose |
|---|---|
| `index.html` | Page layout (sidebar + 3 pages) |
| `css/main.css` | Styles |
| `js/store.js` | Labs, computers and reservation storage |
| `js/timetable.js` | Function 1 |
| `js/reserve.js` | Function 2 |
| `js/supervisor.js` | Function 3 |
| `js/main.js` | Navigation and start-up |
