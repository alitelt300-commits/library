(() => {
// عارض الملفات: PDF بفهرس وزوم جوه الموقع، وروابط Google Drive بتفتح على Drive
const $ = id => document.getElementById(id);
const isSafeUrl = u => /^https:\/\//i.test(u) || (/^books\/[^\\?#]+\.pdf$/i.test(u) && !u.includes(".."));

let pdf = null, zoom = 1, watcher = null, job = 0;

async function openFile(file, labels) {
  const url = file.url;
  // روابط Drive (ملف أو فولدر) وأي رابط مش PDF بتفتح في صفحتها
  if (/^https:\/\/(drive|docs)\.google\.com\//i.test(url) || !/\.pdf($|[?#])/i.test(url))
    return window.open(url, "_blank", "noopener");

  const mine = ++job;
  $("vTitle").textContent = file.title;
  $("vOpen").href = url; $("vOpen").textContent = labels.original;
  $("vToc").textContent = labels.contents; $("vClose").textContent = labels.close;
  $("vBody").replaceChildren(); $("vSide").replaceChildren();
  $("vSide").hidden = true; $("vToc").hidden = true; $("vZoom").hidden = true;
  $("viewer").showModal();

  $("vBody").textContent = labels.loading;
  try {
    const lib = await import("./vendor/pdf.min.mjs");
    lib.GlobalWorkerOptions.workerSrc = new URL("vendor/pdf.worker.min.mjs", document.baseURI).href;
    const doc = await lib.getDocument({ url, isEvalSupported: false }).promise;
    if (mine !== job) return doc.destroy();
    pdf = doc; zoom = 1;
    $("vZoom").hidden = false;
    await draw();
    await contents(mine);
  } catch (e) {
    console.error(e);
    if (mine === job) $("vBody").textContent = labels.failed;
  }
}

async function draw() {
  const doc = pdf, body = $("vBody");
  watcher?.disconnect();
  const first = await doc.getPage(1);
  const base = first.getViewport({ scale: 1 });
  const width = Math.min(body.clientWidth - 24, 850) * zoom;
  const pages = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const box = document.createElement("div");
    box.className = "page"; box.dataset.n = n;
    box.style.width = width + "px"; box.style.aspectRatio = `${base.width}/${base.height}`;
    pages.push(box);
  }
  body.replaceChildren(...pages);
  // الصفحة بتترسم لما تقرب تظهر بس
  watcher = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting || target.firstChild) continue;
      const canvas = document.createElement("canvas");
      target.append(canvas);
      doc.getPage(Number(target.dataset.n)).then(page => {
        const vp = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width * Math.min(devicePixelRatio, 2) });
        canvas.width = vp.width; canvas.height = vp.height;
        target.style.aspectRatio = `${vp.width}/${vp.height}`;
        return page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
      }).catch(console.error);
    }
  }, { root: body, rootMargin: "600px" });
  pages.forEach(p => watcher.observe(p));
}

async function contents(mine) {
  const outline = await pdf.getOutline();
  if (!outline?.length || mine !== job) return;
  const add = (items, depth) => items.forEach(item => {
    const b = document.createElement("button");
    b.textContent = item.title; b.style.paddingInlineStart = 10 + depth * 14 + "px"; b.dir = "auto";
    b.onclick = async () => {
      const dest = typeof item.dest === "string" ? await pdf.getDestination(item.dest) : item.dest;
      if (!dest) return;
      const index = typeof dest[0] === "object" ? await pdf.getPageIndex(dest[0]) : dest[0];
      $("vBody").children[index]?.scrollIntoView();
      if (innerWidth < 700) $("vSide").hidden = true;
    };
    $("vSide").append(b);
    add(item.items || [], depth + 1);
  });
  add(outline, 0);
  $("vToc").hidden = false;
}

function setZoom(z) {
  if (!pdf) return;
  zoom = Math.min(3, Math.max(.5, z));
  draw();
}
if ($("viewer")) {
  $("vPlus").onclick = () => setZoom(zoom + .25);
  $("vMinus").onclick = () => setZoom(zoom - .25);
  $("vToc").onclick = () => { $("vSide").hidden = !$("vSide").hidden; };
  $("vClose").onclick = () => $("viewer").close();
  $("viewer").addEventListener("close", () => {
    job++; watcher?.disconnect(); pdf?.destroy(); pdf = null; $("vBody").replaceChildren();
  });
}
window.openFile = openFile;
window.isSafeUrl = isSafeUrl;
})();
