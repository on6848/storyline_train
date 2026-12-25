"use strict";

const ODPT_BASE = "https://api.odpt.org/api/v4";
const KEIO_RAILWAY = "odpt.Railway:Keio.Keio";
const WEEKDAY_CALENDAR = "odpt.Calendar:Weekday";
const TYPE_META = {
  "各停": { color: "#737b84", rank: 0 },
  "快速": { color: "#2472b5", rank: 1 },
  "区間急行": { color: "#238b57", rank: 2 },
  "急行": { color: "#d16b1f", rank: 3 },
  "特急": { color: "#d60049", rank: 4 },
  "京王ライナー": { color: "#7544a5", rank: 5 },
  "その他": { color: "#4b5560", rank: 1 }
};

const DEMO_STATIONS = [
  ["京王八王子", "KO34"], ["北野", "KO33"], ["長沼", "KO32"], ["平山城址公園", "KO31"],
  ["南平", "KO30"], ["高幡不動", "KO29"], ["聖蹟桜ヶ丘", "KO27"], ["分倍河原", "KO25"],
  ["府中", "KO24"], ["東府中", "KO23"], ["調布", "KO18"], ["つつじヶ丘", "KO14"],
  ["千歳烏山", "KO12"], ["桜上水", "KO08"], ["明大前", "KO06"], ["笹塚", "KO04"], ["新宿", "KO01"]
].map((d, i) => ({ id: d[1], name: d[0], code: d[1], index: i }));

function stop(station, arrival, departure = arrival) { return { station, arrival, departure }; }
const DEMO_TRAINS = [
  { id: "5102", type: "各停", origin: "京王八王子", destination: "新宿", stops: [stop("京王八王子","07:00","07:00"),stop("北野","07:04","07:05"),stop("長沼","07:07"),stop("平山城址公園","07:10"),stop("南平","07:13"),stop("高幡不動","07:17","07:19"),stop("聖蹟桜ヶ丘","07:23"),stop("分倍河原","07:28"),stop("府中","07:31","07:33"),stop("東府中","07:36"),stop("調布","07:43","07:47"),stop("つつじヶ丘","07:51"),stop("千歳烏山","07:55"),stop("桜上水","08:00"),stop("明大前","08:04"),stop("笹塚","08:08"),stop("新宿","08:13")] },
  { id: "0702", type: "特急", origin: "京王八王子", destination: "新宿", stops: [stop("京王八王子","07:12","07:12"),stop("北野","07:16"),stop("高幡不動","07:23"),stop("聖蹟桜ヶ丘","07:27"),stop("分倍河原","07:31"),stop("府中","07:34","07:35"),stop("調布","07:43","07:45"),stop("明大前","07:55"),stop("新宿","08:02")] },
  { id: "5204", type: "各停", origin: "京王八王子", destination: "新宿", stops: [stop("京王八王子","07:20","07:20"),stop("北野","07:24"),stop("長沼","07:27"),stop("平山城址公園","07:30"),stop("南平","07:33"),stop("高幡不動","07:37","07:39"),stop("聖蹟桜ヶ丘","07:43"),stop("分倍河原","07:48"),stop("府中","07:51","07:54"),stop("東府中","07:57"),stop("調布","08:04","08:08"),stop("つつじヶ丘","08:12"),stop("千歳烏山","08:16"),stop("桜上水","08:21"),stop("明大前","08:25"),stop("笹塚","08:29"),stop("新宿","08:34")] },
  { id: "1704", type: "急行", origin: "高尾山口", destination: "新宿", stops: [stop("北野","07:35"),stop("高幡不動","07:42"),stop("聖蹟桜ヶ丘","07:46"),stop("分倍河原","07:50"),stop("府中","07:53","07:55"),stop("調布","08:04","08:06"),stop("つつじヶ丘","08:10"),stop("千歳烏山","08:14"),stop("桜上水","08:19"),stop("明大前","08:23"),stop("笹塚","08:27"),stop("新宿","08:32")] },
  { id: "0706", type: "特急", origin: "京王八王子", destination: "新宿", stops: [stop("京王八王子","07:42"),stop("北野","07:46"),stop("高幡不動","07:53"),stop("聖蹟桜ヶ丘","07:57"),stop("分倍河原","08:01"),stop("府中","08:04","08:05"),stop("調布","08:13","08:15"),stop("明大前","08:25"),stop("新宿","08:32")] },
  { id: "5306", type: "各停", origin: "京王八王子", destination: "新宿", stops: [stop("京王八王子","07:48"),stop("北野","07:52"),stop("長沼","07:55"),stop("平山城址公園","07:58"),stop("南平","08:01"),stop("高幡不動","08:05"),stop("聖蹟桜ヶ丘","08:09"),stop("分倍河原","08:14"),stop("府中","08:17","08:19"),stop("東府中","08:22"),stop("調布","08:29","08:33"),stop("つつじヶ丘","08:37"),stop("千歳烏山","08:41"),stop("桜上水","08:46"),stop("明大前","08:50"),stop("笹塚","08:54"),stop("新宿","08:59")] },
  { id: "2808", type: "区間急行", origin: "京王八王子", destination: "新宿", stops: [stop("京王八王子","08:02"),stop("北野","08:06"),stop("高幡不動","08:13"),stop("聖蹟桜ヶ丘","08:17"),stop("分倍河原","08:21"),stop("府中","08:24"),stop("東府中","08:27"),stop("調布","08:34","08:36"),stop("つつじヶ丘","08:40"),stop("千歳烏山","08:44"),stop("桜上水","08:49"),stop("明大前","08:53"),stop("笹塚","08:57"),stop("新宿","09:02")] }
];

const state = { stations: DEMO_STATIONS, trains: DEMO_TRAINS, source: "demo", hiddenTypes: new Set(), selected: null };
const el = id => document.getElementById(id);

function minutes(value) {
  if (!value || !/^\d{1,2}:\d{2}$/.test(value)) return null;
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}
function hhmm(value) {
  const h = Math.floor(value / 60), m = value % 60;
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
}
function localName(uri) { return decodeURIComponent(String(uri || "").split(":").pop().split(".").pop()); }
function typeName(uri) {
  const raw = String(uri || "");
  const map = [["Local","各停"],["Rapid","快速"],["SemiExpress","区間急行"],["Express","急行"],["SemiSpecialExpress","区間急行"],["SpecialExpress","特急"],["KeioLiner","京王ライナー"]];
  return (map.find(([key]) => raw.includes(key)) || [null,"その他"])[1];
}
function svgNode(tag, attrs = {}) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([k,v]) => node.setAttribute(k, v));
  return node;
}
function addText(parent, text, attrs) { const node = svgNode("text", attrs); node.textContent = text; parent.appendChild(node); return node; }

function normalizedTrainsFromOdpt(rows, stations) {
  const stationByUri = new Map(stations.map(s => [s.uri, s]));
  return rows.map(row => {
    const events = row["odpt:trainTimetableObject"] || [];
    const byStation = new Map();
    events.forEach(event => {
      const arrivalUri = event["odpt:arrivalStation"];
      const departureUri = event["odpt:departureStation"];
      const uri = arrivalUri || departureUri;
      const st = stationByUri.get(uri);
      if (!st) return;
      const old = byStation.get(uri) || { station: st.name, uri, arrival: null, departure: null };
      old.arrival = event["odpt:arrivalTime"] || old.arrival;
      old.departure = event["odpt:departureTime"] || old.departure;
      if (!old.arrival) old.arrival = old.departure;
      if (!old.departure) old.departure = old.arrival;
      byStation.set(uri, old);
    });
    const stops = [...byStation.values()].sort((a,b) => minutes(a.arrival) - minutes(b.arrival));
    return {
      id: row["odpt:trainNumber"] || localName(row["owl:sameAs"]),
      type: typeName(row["odpt:trainType"]),
      origin: localName((row["odpt:originStation"] || [])[0]) || stops[0]?.station,
      destination: localName((row["odpt:destinationStation"] || [])[0]) || stops.at(-1)?.station,
      stops
    };
  }).filter(train => train.stops.length >= 2);
}

async function fetchOdpt(token) {
  const railwayUrl = `${ODPT_BASE}/odpt:Railway?owl:sameAs=${encodeURIComponent(KEIO_RAILWAY)}&acl:consumerKey=${encodeURIComponent(token)}`;
  const timetableUrl = `${ODPT_BASE}/odpt:TrainTimetable?odpt:railway=${encodeURIComponent(KEIO_RAILWAY)}&odpt:calendar=${encodeURIComponent(WEEKDAY_CALENDAR)}&acl:consumerKey=${encodeURIComponent(token)}`;
  const [railwayRes, timetableRes] = await Promise.all([fetch(railwayUrl), fetch(timetableUrl)]);
  if (!railwayRes.ok || !timetableRes.ok) throw new Error(`ODPT API error (${railwayRes.status}/${timetableRes.status})`);
  const [railways, rows] = await Promise.all([railwayRes.json(), timetableRes.json()]);
  const order = railways[0]?.["odpt:stationOrder"] || [];
  let stations = order.map((item, i) => ({
    id: localName(item["odpt:station"]), uri: item["odpt:station"],
    name: item["odpt:stationTitle"]?.ja || localName(item["odpt:station"]), code: item["odpt:stationCode"] || "", index: i
  }));
  if (!stations.length) throw new Error("京王線の駅順を取得できませんでした");
  if (stations[0].name === "新宿") stations.reverse();
  stations.forEach((s,i) => s.index = i);
  const trains = normalizedTrainsFromOdpt(rows, stations).filter(train => {
    const indices = train.stops.map(stop => stations.findIndex(s => s.name === stop.station)).filter(i => i >= 0);
    return indices.length >= 2 && indices.at(-1) > indices[0];
  });
  if (!trains.length) throw new Error("新宿方面の列車を抽出できませんでした");
  return { stations, trains };
}

function visibleData() {
  const start = minutes(el("startTime").value), end = minutes(el("endTime").value);
  const trains = state.trains.filter(train => !state.hiddenTypes.has(train.type)).filter(train => {
    const times = train.stops.flatMap(s => [minutes(s.arrival), minutes(s.departure)]).filter(Number.isFinite);
    return Math.max(...times) >= start && Math.min(...times) <= end;
  });
  const usedNames = new Set(trains.flatMap(t => t.stops.map(s => s.station)));
  const stations = state.stations.filter(s => usedNames.has(s.name));
  return { start, end, trains, stations };
}

function findConnections(trains, maxGap) {
  const byStation = new Map();
  trains.forEach(train => train.stops.forEach(stop => {
    if (!byStation.has(stop.station)) byStation.set(stop.station, []);
    byStation.get(stop.station).push({ train, stop });
  }));
  const sessions = [], seen = new Set();
  byStation.forEach((calls, station) => {
    calls.forEach(from => calls.forEach(to => {
      if (from.train.id === to.train.id) return;
      const gap = minutes(to.stop.departure) - minutes(from.stop.arrival);
      const fromRank = (TYPE_META[from.train.type] || TYPE_META["その他"]).rank;
      const toRank = (TYPE_META[to.train.type] || TYPE_META["その他"]).rank;
      if (gap < 1 || gap > maxGap || toRank <= fromRank) return;
      const fromLater = from.train.stops.filter(s => minutes(s.departure) > minutes(from.stop.departure)).map(s => s.station);
      const toLater = new Set(to.train.stops.filter(s => minutes(s.departure) > minutes(to.stop.departure)).map(s => s.station));
      if (!fromLater.some(name => toLater.has(name))) return;
      const key = `${station}|${from.train.id}|${to.train.id}`;
      if (seen.has(key)) return;
      seen.add(key);
      sessions.push({ id: key, station, from: from.train, to: to.train, fromStop: from.stop, toStop: to.stop, gap });
    }));
  });
  return sessions;
}

function renderLegend(trains) {
  const types = [...new Set(state.trains.map(t => t.type))];
  el("typeLegend").replaceChildren(...types.map(type => {
    const button = document.createElement("button");
    button.className = `legend-item${state.hiddenTypes.has(type) ? " off" : ""}`;
    button.innerHTML = `<span class="legend-line" style="background:${(TYPE_META[type] || TYPE_META["その他"]).color}"></span>${type}`;
    button.onclick = () => { state.hiddenTypes.has(type) ? state.hiddenTypes.delete(type) : state.hiddenTypes.add(type); render(); };
    return button;
  }));
}

function render() {
  const { start, end, trains, stations } = visibleData();
  const sessions = findConnections(trains, Number(el("connectionGap").value));
  renderLegend(trains);
  el("trainCount").textContent = trains.length;
  el("sessionCount").textContent = sessions.length;
  el("stationCount").textContent = stations.length;
  el("emptyState").hidden = trains.length > 0;
  el("chartScroller").hidden = trains.length === 0;
  if (!trains.length) return;

  const margin = { top: 70, right: 45, bottom: 30, left: 72 };
  const width = Math.max(1120, stations.length * 92 + margin.left + margin.right);
  const height = Math.max(740, (end - start) * 8 + margin.top + margin.bottom);
  const svg = el("chart"); svg.replaceChildren(); svg.setAttribute("viewBox", `0 0 ${width} ${height}`); svg.setAttribute("width", width); svg.setAttribute("height", height);
  const x = name => margin.left + stations.findIndex(s => s.name === name) * ((width - margin.left - margin.right) / Math.max(1, stations.length - 1));
  const y = time => margin.top + (time - start) / Math.max(1, end - start) * (height - margin.top - margin.bottom);

  for (let time = Math.ceil(start / 5) * 5; time <= end; time += 5) {
    const major = time % 30 === 0;
    svg.appendChild(svgNode("line", { x1: margin.left, x2: width-margin.right, y1:y(time), y2:y(time), class:`grid-line${major ? " hour-line" : ""}` }));
    if (major) addText(svg, hhmm(time), { x: margin.left-12, y:y(time)+4, class:"axis-label", "text-anchor":"end" });
  }
  stations.forEach(station => {
    const px = x(station.name);
    svg.appendChild(svgNode("line", { x1:px, x2:px, y1:margin.top-8, y2:height-margin.bottom, class:"station-line" }));
    addText(svg, station.name, { x:px, y:27, class:"station-label" });
    addText(svg, station.code || "", { x:px, y:44, class:"station-code" });
  });

  if (el("showSessions").checked) sessions.forEach(session => {
    const px = x(session.station), y1 = y(minutes(session.fromStop.arrival)), y2 = y(minutes(session.toStop.departure));
    if (!Number.isFinite(px) || y2 < margin.top || y1 > height-margin.bottom) return;
    const group = svgNode("g", { "data-session":session.id });
    const rect = svgNode("rect", { x:px-17, y:Math.min(y1,y2)-5, width:34, height:Math.max(16,Math.abs(y2-y1)+10), rx:8, class:`session-band${state.selected?.id === session.id ? " selected" : ""}` });
    group.appendChild(rect);
    group.appendChild(svgNode("line", { x1:px, x2:px, y1, y2, class:"session-link" }));
    addText(group, `${session.gap}分`, { x:px+21, y:(y1+y2)/2+3, class:"session-label" });
    rect.addEventListener("mouseenter", e => tooltip(e, `<b>${session.station}で接続待ち</b><br>${session.from.type} ${session.from.id} → ${session.to.type} ${session.to.id}<br>${session.fromStop.arrival}着／${session.toStop.departure}発（${session.gap}分）`));
    rect.addEventListener("mousemove", moveTooltip); rect.addEventListener("mouseleave", hideTooltip);
    rect.addEventListener("click", e => { e.stopPropagation(); state.selected = session; render(); showSessionDetail(session); });
    svg.appendChild(group);
  });

  trains.forEach(train => {
    const points = train.stops.map(stop => ({...stop, px:x(stop.station), py:y(minutes(stop.arrival))})).filter(p => p.px >= margin.left && Number.isFinite(p.py));
    if (points.length < 2) return;
    const meta = TYPE_META[train.type] || TYPE_META["その他"];
    const selectedTrainIds = state.selected ? new Set([state.selected.from?.id, state.selected.to?.id, state.selected.id]) : null;
    const dimmed = selectedTrainIds && !selectedTrainIds.has(train.id);
    const d = points.map((p,i) => `${i ? "L" : "M"}${p.px},${p.py}`).join(" ");
    const path = svgNode("path", { d, stroke:meta.color, class:`train-path${dimmed ? " dimmed" : ""}${state.selected?.id === train.id ? " selected" : ""}`, "data-train":train.id });
    path.addEventListener("mouseenter", e => tooltip(e, `<b>${train.type} ${train.id}</b><br>${train.origin} → ${train.destination}`));
    path.addEventListener("mousemove", moveTooltip); path.addEventListener("mouseleave", hideTooltip);
    path.addEventListener("click", e => { e.stopPropagation(); state.selected = train; render(); showTrainDetail(train, sessions); });
    svg.appendChild(path);
    points.forEach(p => svg.appendChild(svgNode("circle", { cx:p.px, cy:p.py, r:2.8, fill:meta.color, class:`stop-dot${dimmed ? " dimmed" : ""}` })));
    if (el("showLabels").checked) addText(svg, train.id, { x:points[0].px+5, y:points[0].py-5, fill:meta.color, class:`train-label${dimmed ? " dimmed" : ""}` });
  });
  svg.onclick = () => { state.selected = null; render(); resetDetail(); };
}

function tooltip(event, html) { const tip = el("tooltip"); tip.innerHTML = html; tip.hidden = false; moveTooltip(event); }
function moveTooltip(event) { const tip = el("tooltip"); tip.style.left = `${event.clientX+14}px`; tip.style.top = `${event.clientY+14}px`; }
function hideTooltip() { el("tooltip").hidden = true; }
function showTrainDetail(train, sessions) {
  const related = sessions.filter(s => s.from.id === train.id || s.to.id === train.id);
  el("detail").innerHTML = `<p class="eyebrow">TRAIN ${train.id}</p><h2>${train.type}　${train.origin} → ${train.destination}</h2><div class="detail-grid"><div><small>停車駅</small><strong>${train.stops.length}駅</strong></div><div><small>表示中の接続</small><strong>${related.length}件</strong></div><div><small>運転時刻</small><strong>${train.stops[0].departure}–${train.stops.at(-1).arrival}</strong></div></div><div class="stops-list">${train.stops.map(s => `<span>${s.station} ${s.departure || s.arrival}</span>`).join("")}</div>`;
}
function showSessionDetail(s) {
  el("detail").innerHTML = `<p class="eyebrow">CONNECTION SESSION</p><h2>${s.station}で${s.gap}分接続</h2><p>先行する${s.from.type}から、後続の${s.to.type}へ接続できるダイヤです。</p><div class="detail-grid"><div><small>到着列車</small><strong>${s.from.type} ${s.from.id}</strong></div><div><small>到着</small><strong>${s.fromStop.arrival}</strong></div><div><small>接続列車</small><strong>${s.to.type} ${s.to.id}</strong></div><div><small>発車</small><strong>${s.toStop.departure}</strong></div></div>`;
}
function resetDetail() { el("detail").innerHTML = `<p class="eyebrow">SELECTION</p><h2>列車または接続を選択</h2><p>列車線をクリックすると停車時刻を、接続帯をクリックすると接続関係を確認できます。</p>`; }

el("connectionGap").oninput = e => { el("gapValue").textContent = `${e.target.value}分`; render(); };
el("applyView").onclick = render;
el("showSessions").onchange = render;
el("showLabels").onchange = render;
el("loadDemo").onclick = () => { Object.assign(state,{stations:DEMO_STATIONS,trains:DEMO_TRAINS,source:"demo",selected:null}); el("dataStatus").textContent="デモダイヤ"; render(); resetDetail(); };
el("loadOdpt").onclick = async () => {
  const token = el("token").value.trim();
  if (!token) { el("dataStatus").textContent = "トークンを入力してください"; return; }
  const button = el("loadOdpt"); button.disabled = true; button.textContent = "取得中…"; el("dataStatus").textContent = "ODPTへ接続中";
  try {
    const data = await fetchOdpt(token);
    Object.assign(state,{...data,source:"odpt",selected:null});
    el("dataStatus").textContent = "ODPT 列車時刻表";
    el("scopeText").textContent = "京王線・新宿方面（ODPT）";
    render(); resetDetail();
  } catch (error) {
    console.error(error); el("dataStatus").textContent = error.message;
  } finally { button.disabled = false; button.textContent = "ODPTから取得"; }
};

render();
