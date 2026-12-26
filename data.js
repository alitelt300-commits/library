// المواد الافتراضية: بتظهر لحد ما الأدمن يضيف مواد في Firestore
const defaultSubjects = [
  ["sp","البرمجة الهيكلية","SP","{ }","#2f6fb0"],
  ["wep","برمجة الويب","WEP","</>","#0f7f78"],
  ["math2","رياضيات 2","Math 2","∫","#3a8a55"],
  ["math3","رياضيات 3","Math 3","∑","#a8442f"],
  ["oop","البرمجة كائنية التوجه","OOP","◇","#7a55a8"],
  ["business","ريادة الأعمال","Entrepreneurship","✦","#b57a12"],
  ["or","بحوث العمليات","OR","≤","#8e3b63"],
  ["network","شبكات الحاسب","Network","⇄","#3d5a9e"],
  ["logic","التصميم المنطقي","Logic","∧","#5f7178"],
].map(([id,nameAr,nameEn,sym,color], order) => ({id,nameAr,nameEn,sym,color,order,files:[]}));
