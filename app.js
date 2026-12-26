import { defaultSubjects } from "./data.js";
import { firebaseConfig, isConfigured } from "./firebase-config.js";

const T = {
  ar: {title:"مكتبة الدفعة", sub:"امتحانات سابقة وملخصات وسلايدات لكل مادة", search:"دوّر على مادة...", none:"مفيش مادة بالاسم ده.", empty:"لسه مفيش ملفات للمادة دي.", close:"إغلاق", other:"English", exams:"امتحانات سابقة", summary:"ملخصات", slides:"سلايدات"},
  en: {title:"Batch Library", sub:"Past exams, summaries and slides for every course", search:"Search courses...", none:"No course matches that name.", empty:"No files for this course yet.", close:"Close", other:"العربية", exams:"Past exams", summary:"Summaries", slides:"Slides"}
};
let lang = "ar";
try { lang = localStorage.getItem("lang") === "en" ? "en" : "ar"; } catch {}
let subjects = defaultSubjects;
const $ = id => document.getElementById(id);
const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const nameOf = s => (lang === "ar" ? s.nameAr : s.nameEn) || s.nameEn || s.nameAr || "";

function render() {
  const t = T[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = t.title;
  $("title").textContent = t.title; $("sub").textContent = t.sub;
  $("q").placeholder = t.search; $("q").setAttribute("aria-label", t.search);
  $("none").textContent = t.none; $("close").textContent = t.close; $("lang").textContent = t.other;
  const q = $("q").value.trim().toLowerCase();
  const list = subjects.filter(s => `${s.nameAr} ${s.nameEn}`.toLowerCase().includes(q));
  $("shelf").replaceChildren(...list.map(s => {
    const b = make("button", "book", ""); b.style.setProperty("--c", s.color);
    b.append(make("span", "sym", s.sym), make("span", "name", nameOf(s)));
    b.onclick = () => openSubject(s);
    return b;
  }));
  $("none").hidden = list.length > 0;
}

function openSubject(s) {
  const t = T[lang], out = [];
  $("box").style.setProperty("--c", s.color);
  $("boxTitle").textContent = nameOf(s);
  for (const type of ["exams", "summary", "slides"]) {
    const files = (s.files || []).filter(f => f.type === type && /^https:\/\//i.test(f.url));
    if (!files.length) continue;
    out.push(make("h3", "", t[type]));
    for (const f of files) {
      const a = make("a", "file", f.title); a.href = f.url; a.target = "_blank"; a.rel = "noopener";
      out.push(a);
    }
  }
  $("files").replaceChildren(...(out.length ? out : [make("p", "", t.empty)]));
  $("box").showModal();
}

$("q").addEventListener("input", render);
$("lang").addEventListener("click", () => {
  lang = lang === "ar" ? "en" : "ar";
  try { localStorage.setItem("lang", lang); } catch {}
  render();
});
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
