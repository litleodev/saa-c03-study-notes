// Loader: nạp các file dữ liệu trong data/ rồi trả về cho app.js qua SAA.ready.
// Dữ liệu không nằm ở đây. Xem data/README.md để biết schema và cách thêm kiến thức.
//
// Mỗi file dữ liệu là một <script> gọi SAA.add(kind, value) thay vì file .json,
// để vẫn mở được index.html bằng double-click (file://): trình duyệt chặn fetch() JSON từ file://.

(function () {
  const store = { manifest: null, services: {}, patterns: [], vocab: [] };

  window.SAA = {
    add(kind, value) {
      if (kind === "service") store.services[value.id] = value;
      else if (kind in store) store[kind] = value;
      else console.warn(`SAA.add: không biết loại dữ liệu "${kind}"`);
    }
  };

  const loadScript = (src) => new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    el.onload = resolve;
    el.onerror = () => reject(new Error(`Không nạp được ${src}`));
    document.head.appendChild(el);
  });

  SAA.ready = (async () => {
    await loadScript("data/manifest.js");
    const ids = store.manifest.categories.flatMap((c) => c.services);
    await Promise.all([
      ...ids.map((id) => loadScript(`data/services/${id}.js`)),
      loadScript("data/patterns.js"),
      loadScript("data/vocab.js")
    ]);

    // Ghép service theo thứ tự trong manifest, gắn thêm category để app.js dùng
    const services = store.manifest.categories.flatMap((c) =>
      c.services.map((id) => {
        const s = store.services[id];
        if (!s) throw new Error(`Thiếu data/services/${id}.js hoặc id trong file không khớp "${id}"`);
        return { ...s, category: c.name };
      })
    );

    return {
      services,
      categories: store.manifest.categories.map((c) => c.name),
      patterns: store.patterns,
      vocab: store.vocab
    };
  })();
})();
