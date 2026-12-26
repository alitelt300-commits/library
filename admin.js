import { defaultSubjects } from "./data.js";
import { firebaseConfig, isConfigured } from "./firebase-config.js";

const $ = id => document.getElementById(id);
const say = text => { $("msg").textContent = text; };
const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const button = (text, fn) => { const b = make("button", "btn", text); b.type = "button"; b.onclick = fn; return b; };

if (!isConfigured) say("حط بيانات Firebase في firebase-config.js الأول.");
else start().catch(e => say("حصل خطأ في التحميل: " + e.message));

async function start() {
  const v = "https://www.gstatic.com/firebasejs/11.10.0";
  const { initializeApp } = await import(`${v}/firebase-app.js`);
  const A = await import(`${v}/firebase-auth.js`);
  const F = await import(`${v}/firebase-firestore.js`);
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app), db = F.getFirestore(app);
  let subjects = [], editing = null;

  // كل عملية كتابة بتعدي من هنا عشان الأخطاء تظهر
  async function run(action, done) {
    try { await action(); await load(); say(done); return true; }
    catch (e) { say("مانفعش: " + (e.code || e.message)); return false; }
  }

  async function load() {
    const snap = await F.getDocs(F.collection(db, "subjects"));
    subjects = snap.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => a.order - b.order);
    $("seed").hidden = subjects.length > 0;
    $("list").replaceChildren(...subjects.map(s => {
      const row = make("div", "item", ""), actions = make("div", "row", "");
      actions.append(
        button("تعديل وملفات · Edit", () => edit(s.id)),
        button("مسح · Delete", () => {
          if (confirm(`تمسح ${s.nameAr} بكل ملفاتها؟`))
            run(async () => { await F.deleteDoc(F.doc(db, "subjects", s.id)); if (editing === s.id) clearForm(); }, "اتمسحت.");
        })
      );
      row.append(make("strong", "", `${s.nameAr} · ${s.nameEn}`), actions);
      return row;
    }));
    showFiles();
  }

  function edit(id) {
    const s = subjects.find(x => x.id === id);
    editing = id;
    for (const k of ["nameAr", "nameEn", "sym", "color", "order"]) $(k).value = s[k];
    $("formTitle").textContent = "تعديل · " + s.nameAr;
    showFiles();
    $("subjectForm").scrollIntoView({ behavior: "smooth" });
  }

  function clearForm() {
    editing = null;
    $("subjectForm").reset();
    $("formTitle").textContent = "مادة جديدة · New course";
    showFiles();
  }

  function showFiles() {
    const s = subjects.find(x => x.id === editing);
    $("filesPanel").hidden = !s;
    if (!s) return;
    $("filesTitle").textContent = "ملفات " + s.nameAr;
    $("fileList").replaceChildren(...(s.files || []).map((f, i) => {
      const row = make("div", "item", "");
      row.append(make("span", "", `${f.title} (${f.type})`), button("مسح · Delete", () => {
        if (confirm(`تمسح ${f.title}؟`))
          run(() => F.updateDoc(F.doc(db, "subjects", s.id), { files: F.arrayRemove(s.files[i]) }), "الملف اتمسح.");
      }));
      return row;
    }));
  }

  $("subjectForm").onsubmit = async e => {
    e.preventDefault();
    const data = {
      nameAr: $("nameAr").value.trim(), nameEn: $("nameEn").value.trim(),
      sym: $("sym").value.trim() || "✦", color: $("color").value,
      order: $("order").value === "" ? subjects.length : Number($("order").value)
    };
    const ok = await run(async () => {
      if (editing) await F.updateDoc(F.doc(db, "subjects", editing), data);
      else await F.addDoc(F.collection(db, "subjects"), { ...data, files: [] });
    }, "اتحفظت.");
    if (ok) clearForm();
  };

  $("fileForm").onsubmit = async e => {
    e.preventDefault();
    const file = { type: $("type").value, title: $("fileTitle").value.trim(), url: $("url").value.trim() };
    if (!/^https:\/\//i.test(file.url)) return say("الرابط لازم يبدأ بـ https://");
    if (await run(() => F.updateDoc(F.doc(db, "subjects", editing), { files: F.arrayUnion(file) }), "الملف اتضاف."))
      $("fileForm").reset();
  };

  $("seed").onclick = () => run(async () => {
    const batch = F.writeBatch(db);
    for (const { id, ...s } of defaultSubjects) batch.set(F.doc(db, "subjects", id), s);
    await batch.commit();
  }, "المواد اتضافت.");

  $("reset").onclick = clearForm;
  $("logout").onclick = () => A.signOut(auth);
  $("login").onsubmit = async e => {
    e.preventDefault();
    try { await A.signInWithEmailAndPassword(auth, $("email").value, $("password").value); }
    catch { say("الإيميل أو الباسورد غلط."); }
  };

  A.onAuthStateChanged(auth, async user => {
    $("app").hidden = true; $("login").hidden = !!user; say("");
    if (!user) return;
    try {
      const admin = await F.getDoc(F.doc(db, "admins", user.uid));
      if (!admin.exists()) { say("الحساب ده مش أدمن. UID: " + user.uid); await A.signOut(auth); say("الحساب ده مش أدمن. UID: " + user.uid); $("login").hidden = false; return; }
      $("app").hidden = false;
      await load();
    } catch (e) { say("مانفعش: " + (e.code || e.message)); }
  });
}
