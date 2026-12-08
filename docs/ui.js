const $ = id => document.getElementById(id);
function el(tag, text, cls) { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
function kpis(box, items) { box.replaceChildren(...items.map(([label, value]) => { const c = el("div", null, "card kpi"); c.append(el("span", label, "soft"), el("b", value)); return c; })); }
function bars(box, items, format) {
  const max = Math.max(...items.map(i => i[1]), 1);
  box.replaceChildren(...items.map(([name, value]) => {
    const row = el("div", null, "row"), track = el("div", null, "track"), fill = el("div", null, "fill");
    fill.style.width = 100 * value / max + "%"; track.append(fill); row.title = `${name}: ${format(value)}`;
    row.append(el("span", name), track, el("span", format(value))); return row; }));
  if (!items.length) box.append(el("p", "Nothing matches these filters.", "soft"));
}
function group(rows, key, value = () => 1) { const m = new Map(); rows.forEach(r => m.set(r[key], (m.get(r[key]) || 0) + value(r))); return [...m].sort((a, b) => b[1] - a[1]); }
function filters(box, rows, fields, draw) {
  fields.forEach(([key, name]) => { const l = el("label", name), s = el("select"); s.dataset.key = key;
    s.append(new Option("All", ""), ...[...new Set(rows.map(r => r[key]))].sort().map(v => new Option(v, v))); s.onchange = apply; l.append(s); box.append(l); });
  function apply() { draw(rows.filter(r => [...box.querySelectorAll("select")].every(s => !s.value || r[s.dataset.key] === s.value))); }
  apply();
}
