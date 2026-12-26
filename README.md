# مكتبة · Library

موقع عربي/إنجليزي لملفات المواد، ومعاه لوحة أدمن. Hosting + Authentication + Firestore.

## 1. إعداد Firebase (مرة واحدة)
1. من https://console.firebase.google.com اعمل مشروع جديد.
2. Build > Authentication > Get started، وفعّل **Email/Password**.
3. من Authentication > Users دوس **Add user** بإيميلك وباسورد قوي، وانسخ الـ **User UID**.
4. Build > Firestore Database > Create database واختار **Production mode**.
5. في Firestore اعمل collection اسمها `admins`، وفيها document الـID بتاعه هو الـ UID، وحط أي field (مثلا `role` = `admin`).
6. Project settings > Your apps > أيقونة الويب `</>`، وانسخ القيم في `public/firebase-config.js`.

## 2. الرفع على Firebase
محتاج Node.js. افتح Terminal جوه فولدر المشروع:

    npm install -g firebase-tools
    firebase login
    firebase use --add
    firebase deploy

`firebase deploy` بيرفع الموقع وقواعد الحماية مع بعض. ماتعملش `firebase init` عشان مايكتبش فوق الملفات.

## 3. الأدمن
افتح `https://PROJECT_ID.web.app/admin.html`، سجل دخول، ودوس **ضيف المواد الأساسية**، وبعدين ضيف روابط الملفات لكل مادة.

الملفات نفسها ترفعها على Google Drive (المشاركة: أي حد معاه الرابط). Firebase Storage محتاج خطة مدفوعة، عشان كده الموقع بيخزن الروابط بس.

## ملفات PDF بفهرس وزوم
حط الملف في `public/books/`، واعمل `firebase deploy`، وفي لوحة الأدمن اكتب `books/name.pdf`.
روابط ملفات وفولدرات Google Drive بتفتح على Drive على طول.

## 4. الرفع على GitHub
اعمل repository جديد، ومن **uploading an existing file** اسحب كل محتويات الفولدر.

أو من الـ Terminal:

    git init
    git add .
    git commit -m "Library"
    git branch -M main
    git remote add origin https://github.com/USER/REPO.git
    git push -u origin main

قيم `firebase-config.js` مش سرية؛ الحماية في `firestore.rules`. ماترفعش أي باسورد أو service account key.

## تجربة على جهازك
`firebase serve` وافتح الرابط اللي يظهر. دبل كليك على `index.html` بيعرض المواد، بس لوحة الأدمن وعارض الـ PDF محتاجين `firebase serve` أو الرفع.
