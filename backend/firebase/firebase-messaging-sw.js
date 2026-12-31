/**
 * CampusConnect · PEC Chandigarh — Firebase Cloud Messaging Service Worker
 * Handles background smart academic notifications (room changes, cancellations, deadlines).
 */

importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'YOUR_FIREBASE_API_KEY',
  authDomain: 'campusconnect-pec.firebaseapp.com',
  projectId: 'campusconnect-pec',
  storageBucket: 'campusconnect-pec.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const { title, body } = payload.notification || {};
  self.registration.showNotification(title || 'CampusConnect · PEC Update', {
    body: body || 'New academic or campus update is live.',
    icon: '/images/pec-logo.jpg',
    badge: '/images/pec-logo.jpg',
  });
});
