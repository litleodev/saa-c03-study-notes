// Hiển thị dữ liệu do data.js nạp từ thư mục data/ (schema: data/README.md).

// Tiến độ "đã nắm vững" lưu trong localStorage của trình duyệt
const STORE_KEY = "saa-c03-learned";
const learned = new Set(JSON.parse(localStorage.getItem(STORE_KEY) || "[]"));
const saveLearned = () => localStorage.setItem(STORE_KEY, JSON.stringify([...learned]));

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const stars = (n) => "★".repeat(n) + "☆".repeat(3 - n);
const PRIORITY_LABEL = { 3: "Rất hay ra thi", 2: "Hay ra thi", 1: "Nên biết" };

// Gán trong init() khi SAA.ready xong
let SERVICES, PATTERNS, VOCAB, categories, patternGroups;

// ── Pattern helpers ──
// Dịch vụ liên quan tới pattern = các bước có link + danh sách services bổ sung
const patternServiceIds = (p) => new Set([
  ...p.flow.map((st) => st.service).filter(Boolean),
  ...(p.services || [])
]);

const patternsOf = (serviceId) => PATTERNS.filter((p) => patternServiceIds(p).has(serviceId));

function renderFlow(p, currentId) {
  return `<div class="flow">${p.flow.map(({ label, service }) => {
    const cls = "step" + (service && service === currentId ? " current" : "");
    return service ? `<a class="${cls}" href="#${service}">${esc(label)}</a>` : `<span class="${cls} plain">${esc(label)}</span>`;
  }).join('<span class="arrow">→</span>')}</div>`;
}

function renderPatternCard(p, currentId) {
  return `
    <div class="pattern">
      <h3>${esc(p.title)}</h3>
      ${renderFlow(p, currentId)}
      <p>${p.desc}</p>
      ${p.why ? `<div class="why"><span>Vì sao thiết kế như vậy:</span><ul>${p.why.map((w) =>
        `<li><b>${w.choice}:</b> ${w.reason}</li>`).join("")}</ul></div>` : ""}
      <p class="when"><span>Khi nào dùng:</span> ${p.when}</p>
    </div>`;
}

// ── Kiến thức chính: sections[] → items[], hiển thị như tài liệu (mục → mục con) ──
// Viết hoa chữ đầu của đoạn văn (bỏ qua nếu đoạn mở đầu bằng thẻ HTML)
const capFirst = (s) => s.replace(/^\p{Ll}/u, (c) => c.toUpperCase());

function renderKeyPointTable(p) {
  const head = p.columns.map((c) => `<th>${c}</th>`).join("");
  const body = p.rows.map((r) => `<tr>${r.map((cell, i) =>
    `<td data-label="${esc(p.columns[i])}">${i === 0 ? `<b>${cell}</b>` : cell}</td>`
  ).join("")}</tr>`).join("");
  return (p.note ? `<p class="kp-note">${p.note}</p>` : "") +
    `<table class="kp-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

// Gom mọi text của một item (kể cả mục con) để tìm kiếm
const keyPointText = (p) => [
  p.label || "", p.text || "", p.note || "",
  ...(p.list || []), ...(p.columns || []), ...(p.rows || []).flat(),
  ...(p.children || []).map(keyPointText)
].join(" ");

// Item { label?, text?, list?, children? } hoặc bảng { type: "table", label, note?, columns, rows }.
// label thành tiêu đề, nội dung nằm dưới, children là các mục con thụt vào.
function renderKeyPoint(p, depth = 0) {
  const tag = depth ? "h5" : "h4";
  const body = p.type === "table"
    ? renderKeyPointTable(p)
    : (p.text ? `<p>${capFirst(p.text)}</p>` : "") +
      (p.list ? `<ul>${p.list.map((it) => `<li>${it}</li>`).join("")}</ul>` : "");
  return `<div class="kp-item">` +
    (p.label ? `<${tag} class="kp-label">${p.label}</${tag}>` : "") +
    body +
    (p.children ? `<div class="kp-children">${p.children.map((c) => renderKeyPoint(c, depth + 1)).join("")}</div>` : "") +
    `</div>`;
}

function renderSections(sections) {
  return sections.map((sec) =>
    (sec.title ? `<h3 class="kp-section">${esc(sec.title)}</h3>` : "") +
    `<div class="kp">${sec.items.map((p) => renderKeyPoint(p)).join("")}</div>`
  ).join("");
}

// ── Exam tips: { q, a } = "Tình huống → Đáp án", hoặc { text } ──
function renderTips(tips) {
  return `<div class="tips">${tips.map((t) =>
    t.q ? `<p>${t.q} <span class="ans">→ ${t.a}</span></p>` : `<p>${t.text}</p>`
  ).join("")}</div>`;
}

// ── Sidebar ──
function matches(s, q) {
  if (!q) return true;
  const hay = [
    s.name, s.fullName, s.summary,
    ...s.sections.flatMap((sec) => [sec.title || "", ...sec.items.map(keyPointText)]),
    ...s.tips.map((t) => t.text || `${t.q} ${t.a}`),
    ...s.compare.map((c) => `${c.name} ${c.diff}`)
  ].join(" ").toLowerCase();
  return hay.includes(q);
}

function renderNav() {
  const q = $("#search").value.trim().toLowerCase();
  const current = location.hash.slice(1);

  let html = `
    <a class="nav-item top ${current === "" ? "active" : ""}" href="#">📊 Dashboard</a>
    <a class="nav-item top ${current === "patterns" ? "active" : ""}" href="#patterns">🧩 Patterns <span class="meta">${PATTERNS.length}</span></a>`;

  let found = 0;
  for (const cat of categories) {
    const items = SERVICES.filter((s) => s.category === cat && matches(s, q));
    if (!items.length) continue;
    found += items.length;
    html += `<div class="nav-group"><h4>${esc(cat)}</h4>`;
    for (const s of items) {
      const cls = ["nav-item", s.id === current ? "active" : "", learned.has(s.id) ? "done" : ""].join(" ");
      html += `<a class="${cls}" href="#${s.id}"><span class="name">${esc(s.name)}</span><span class="meta">${stars(s.priority)}</span></a>`;
    }
    html += `</div>`;
  }
  if (!found) html += `<p class="subtitle">Không tìm thấy kết quả.</p>`;
  $("#nav").innerHTML = html;
}

function list(items, cls = "") {
  return `<ul class="${cls}">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
}

// ── Từ vựng (data/vocab.js) ──
const renderVocabList = (items) => `
  <dl class="vocab-list">${items.map((v) => `
    <div class="vocab-item">
      <dt lang="en">${esc(v.term)}</dt>
      <dd>${esc(v.meaning)}</dd>
      <dd class="ex" lang="en">${esc(v.example)}</dd>
      ${v.hint ? `<dd class="hint">💡 ${esc(v.hint)}</dd>` : ""}
    </div>`).join("")}</dl>`;

const vocabOf = (serviceId) =>
  VOCAB.flatMap((g) => g.items).filter((v) => (v.services || []).includes(serviceId));

function renderVocab() {
  const total = VOCAB.reduce((n, g) => n + g.items.length, 0);
  return `
    <aside class="vocab" aria-label="Từ vựng hay gặp trong đề" tabindex="0">
      <h2>Từ vựng hay gặp trong đề <span class="badge">${total}</span></h2>
      ${VOCAB.map((g) => `<h3>${esc(g.group)}</h3>${renderVocabList(g.items)}`).join("")}
    </aside>`;
}

// ── Pages ──
function renderDashboard() {
  const total = SERVICES.length;
  const done = SERVICES.filter((s) => learned.has(s.id)).length;
  const must = SERVICES.filter((s) => s.priority === 3);
  const mustDone = must.filter((s) => learned.has(s.id)).length;

  const catRows = categories.map((cat) => {
    const items = SERVICES.filter((s) => s.category === cat);
    const d = items.filter((s) => learned.has(s.id)).length;
    const pct = Math.round((d / items.length) * 100);
    return `<div class="cat-row"><a href="#${items[0].id}">${esc(cat)}</a><div class="bar"><div style="width:${pct}%"></div></div><span>${d}/${items.length}</span></div>`;
  }).join("");

  const nextUp = SERVICES.filter((s) => !learned.has(s.id)).sort((a, b) => b.priority - a.priority).slice(0, 6);

  $("#content").innerHTML = `
    <div class="dash-head">
    <h1>Dashboard</h1>
    <p class="subtitle">Ghi chú kiến thức cho kỳ thi AWS Certified Solutions Architect – Associate (SAA-C03)</p>
    </div>

    <div class="dash-main">
    <div class="stats">
      <div class="stat"><div class="num">${done}/${total}</div><div class="label">Dịch vụ đã nắm vững</div></div>
      <div class="stat"><div class="num">${mustDone}/${must.length}</div><div class="label">Mục ★★★ đã nắm vững</div></div>
      <div class="stat"><div class="num">${Math.round((done / total) * 100)}%</div><div class="label">Tổng tiến độ</div></div>
      <div class="stat"><div class="num"><a href="#patterns">${PATTERNS.length}</a></div><div class="label">Patterns kiến trúc</div></div>
    </div>

    <h2>Tiến độ theo nhóm</h2>
    ${catRows}

    <h2>Nên học tiếp</h2>
    ${nextUp.length ? list(nextUp.map((s) => `<a href="#${s.id}">${esc(s.name)}</a> <span class="badge">${stars(s.priority)}</span> — ${esc(s.summary)}`)) : "<p>Bạn đã đánh dấu nắm vững toàn bộ. Chúc thi tốt! 🎉</p>"}

    <h2>Cấu trúc đề thi SAA-C03</h2>
    <ul class="domain-list">
      <li><strong>30%</strong> Design Secure Architectures</li>
      <li><strong>26%</strong> Design Resilient Architectures</li>
      <li><strong>24%</strong> Design High-Performing Architectures</li>
      <li><strong>20%</strong> Design Cost-Optimized Architectures</li>
    </ul>
    <p class="subtitle">65 câu (50 câu tính điểm + 15 câu thử nghiệm không tính điểm), 130 phút, điểm đậu 720/1000.
    Luôn đối chiếu với exam guide chính thức của AWS vì nội dung có thể được cập nhật.</p>

    <h2>Ký hiệu mức độ</h2>
    ${list([3, 2, 1].map((p) => `<span class="badge">${stars(p)}</span> ${PRIORITY_LABEL[p]}`))}
    </div>
    ${renderVocab()}
  `;
}

function renderPatternsPage() {
  const sections = patternGroups.map((g) => `
    <h2>${esc(g)}</h2>
    ${PATTERNS.filter((p) => p.group === g).map((p) => renderPatternCard(p)).join("")}
  `).join("");

  $("#content").innerHTML = `
    <h1>Patterns kiến trúc</h1>
    <p class="subtitle">Những nhóm dịch vụ thường đi cùng nhau. Đề thi SAA hay mô tả tình huống và hỏi kiến trúc phù hợp,
    nên nhớ các pattern này giúp nhận ra đáp án nhanh hơn. Bấm vào từng dịch vụ để xem chi tiết.</p>
    ${sections}
  `;
}

function renderService(s) {
  const idx = SERVICES.indexOf(s);
  const prev = SERVICES[idx - 1];
  const next = SERVICES[idx + 1];
  const isDone = learned.has(s.id);
  const patterns = patternsOf(s.id);
  const vocab = vocabOf(s.id);

  const compare = s.compare.length
    ? `<h2>Dễ nhầm với</h2><table><tr><th>Dịch vụ</th><th>Khác biệt</th></tr>${s.compare.map((c) => `<tr><td><strong>${c.name}</strong></td><td>${c.diff}</td></tr>`).join("")}</table>`
    : "";

  const patternHtml = patterns.length
    ? `<h2>Thường đi kèm (Patterns)</h2>${patterns.map((p) => renderPatternCard(p, s.id)).join("")}`
    : "";

  $("#content").innerHTML = `
    <div class="detail-full detail-head">
      <div class="detail-title">
        <h1>${esc(s.name)}</h1>
        <span class="subtitle">${esc(s.fullName)} · ${esc(s.category)}</span>
        <span class="badge">${stars(s.priority)} ${PRIORITY_LABEL[s.priority]}</span>
      </div>
      <p class="summary">${s.summary}</p>
    </div>

    <div class="detail-main">
      <h2>Kiến thức chính</h2>
      ${renderSections(s.sections)}
      ${patternHtml}
    </div>

    <div class="detail-side">
      ${vocab.length ? `<h2>Từ khóa hay gặp trong đề</h2>${renderVocabList(vocab)}` : ""}
      <h2>Mẹo làm bài thi</h2>
      ${renderTips(s.tips)}
      ${compare}
    </div>

    <div class="actions detail-full">
      <button id="toggleDone" class="btn ${isDone ? "done" : ""}">${isDone ? "✓ Đã nắm vững" : "Đánh dấu đã nắm vững"}</button>
      ${prev ? `<a class="btn" href="#${prev.id}">← ${esc(prev.name)}</a>` : ""}
      ${next ? `<a class="btn" href="#${next.id}">${esc(next.name)} →</a>` : ""}
      <a class="btn" href="#">Dashboard</a>
    </div>
  `;

  $("#toggleDone").onclick = () => {
    learned.has(s.id) ? learned.delete(s.id) : learned.add(s.id);
    saveLearned();
    route();
  };
}

function route() {
  const id = location.hash.slice(1);
  const s = SERVICES.find((x) => x.id === id);
  $("#content").classList.toggle("dashboard", id !== "patterns" && !s);
  $("#content").classList.toggle("detail", Boolean(s));
  if (id === "patterns") renderPatternsPage();
  else if (s) renderService(s);
  else renderDashboard();
  renderNav();
  $("#sidebar").classList.remove("open");
  window.scrollTo(0, 0);
}

function init(data) {
  SERVICES = data.services;
  PATTERNS = data.patterns;
  VOCAB = data.vocab;
  categories = data.categories;
  patternGroups = [...new Set(PATTERNS.map((p) => p.group))];

  $("#search").addEventListener("input", renderNav);
  $("#menuBtn").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  window.addEventListener("hashchange", route);
  route();
}

SAA.ready.then(init).catch((err) => {
  console.error(err);
  $("#content").innerHTML = `<h1>Lỗi nạp dữ liệu</h1><p class="subtitle">${esc(err.message)}</p>`;
});
