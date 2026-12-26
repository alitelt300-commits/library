// انسخ القيم من Firebase Console > Project settings > Your apps > Web app
const firebaseConfig = {
  apiKey: "PUT_API_KEY",
  authDomain: "PUT_PROJECT_ID.firebaseapp.com",
  projectId: "PUT_PROJECT_ID",
  appId: "PUT_APP_ID"
};
const isConfigured = !firebaseConfig.apiKey.startsWith("PUT_");
