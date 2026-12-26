// بيانات مشروع Firebase (مش سرية، الحماية في قواعد Firestore)
const firebaseConfig = {
  apiKey: "AIzaSyAkK2S5vLraCSwzJ-D9CmrN4RqH65EjD50",
  authDomain: "laibraly-efc55.firebaseapp.com",
  projectId: "laibraly-efc55",
  appId: "1:559074041121:web:c5d63dcd40839cbccf3260"
};
const isConfigured = !firebaseConfig.apiKey.startsWith("PUT_");
