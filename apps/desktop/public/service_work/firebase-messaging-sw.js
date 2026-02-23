importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js");

// Initialize Firebase in the service worker
firebase.initializeApp({
	apiKey: "AIzaSyAYvvtFwD5kvDYbyuYEW-ZsoXZNMwUN_bE",
	authDomain: "innomate-2dea7.firebaseapp.com",
	projectId: "innomate-2dea7",
	storageBucket: "innomate-2dea7.firebasestorage.app",
	messagingSenderId: "25985223467",
	appId: "1:25985223467:web:b7925ecaec091f6f8e936e",
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage(function (payload) {
	console.log("[firebase-messaging-sw.js] Received background message:", payload);

	const notificationTitle = payload.notification?.title || "New Notification";
	const notificationOptions = {
		body: payload.notification?.body || "You have a new message",
		icon: payload.notification?.icon || "/vite.svg",
		badge: "/vite.svg",
		data: payload.data || {},
		tag: payload.data?.tag || "default-tag",
		requireInteraction: false,
	};

	return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification clicks
self.addEventListener("notificationclick", function (event) {
	console.log("[firebase-messaging-sw.js] Notification click received:", event);

	event.notification.close();

	// Open or focus the app
	event.waitUntil(
		clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
			// If a window is already open, focus it
			for (const client of clientList) {
				if (client.url === "/" && "focus" in client) {
					return client.focus();
				}
			}
			// Otherwise open a new window
			if (clients.openWindow) {
				return clients.openWindow("/");
			}
		}),
	);
});
