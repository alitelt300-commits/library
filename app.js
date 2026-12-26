(async () => {

const T = {title:"Library", sub:"Past exams, summaries and slides for every course", search:"Search courses...", none:"No course matches that name.", empty:"No files here yet.", close:"Close", slides:"Slides", mid:"Midterm", final:"Final", playlist:"Playlist", quiz:"Quiz", summary:"Summaries", exams:"Other exams", contents:"Contents", original:"Open original ↗", loading:"Loading...", failed:"Could not show this file here. Use Open original."};
let subjects = defaultSubjects;
const covers = Object.fromEntries(defaultSubjects.map(s => [s.id, `covers/${s.id}.svg`]));
const coverOf = s => /^https:\/\//i.test(s.image || "") ? s.image : covers[s.id];
const $ = id => document.getElementById(id);
const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const nameOf = s => s.nameEn || s.nameAr || "";

function render() {
  const t = T;
  $("title").textContent = t.title; $("sub").textContent = t.sub;
  $("q").placeholder = t.search; $("q").setAttribute("aria-label", t.search);
  $("none").textContent = t.none; $("close").textContent = t.close;
  const q = $("q").value.trim().toLowerCase();
  const list = subjects.filter(s => `${s.nameAr} ${s.nameEn}`.toLowerCase().includes(q));
  $("shelf").replaceChildren(...list.map(s => {
    const b = make("button", "book", ""); b.style.setProperty("--c", s.color);
    const src = coverOf(s);
    if (src) {
      const img = make("img", "art", ""); img.alt = ""; img.src = src;
      img.onerror = () => img.replaceWith(make("span", "sym", s.sym));
      b.append(img);
    } else b.append(make("span", "sym", s.sym));
    b.append(make("span", "name", nameOf(s)));
    b.onclick = () => openSubject(s);
    return b;
  }));
  $("none").hidden = list.length > 0;
}

function openSubject(s) {
  const t = T, out = [];
  $("box").style.setProperty("--c", s.color);
  $("boxTitle").textContent = nameOf(s);
  // كل قسم لوحده، وبيبان حتى لو فاضي
  for (const type of ["slides", "mid", "final", "playlist", "quiz", "summary", "exams"]) {
    const files = (s.files || []).filter(f => f.type === type && isSafeUrl(f.url));
    if (type === "exams" && !files.length) continue;
    const folder = make("details", "folder", "");
    folder.append(make("summary", "", `${t[type]} (${files.length})`));
    for (const f of files) {
      const a = make("button", "file", f.title);
      a.onclick = () => openFile(f, t);
      folder.append(a);
    }
    if (!files.length) folder.append(make("p", "", t.empty));
    out.push(folder);
  }
  $("files").replaceChildren(...out);
  $("box").showModal();
}

$("q").addEventListener("input", render);
render();

if (isConfigured) {
  try {
    const v = "https://www.gstatic.com/firebasejs/11.10.0";
    const { initializeApp } = await import(`${v}/firebase-app.js`);
    const { getFirestore, collection, getDocs } = await import(`${v}/firebase-firestore.js`);
    const snap = await getDocs(collection(getFirestore(initializeApp(firebaseConfig)), "subjects"));
    if (!snap.empty) {
      subjects = snap.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => a.order - b.order);
      render();
    }
  } catch (e) { console.error(e); }
}
})();
