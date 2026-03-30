// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
	apiKey: "AIzaSyAYvvtFwD5kvDYbyuYEW-ZsoXZNMwUN_bE",
	authDomain: "innomate-2dea7.firebaseapp.com",
	projectId: "innomate-2dea7",
	storageBucket: "innomate-2dea7.firebasestorage.app",
	messagingSenderId: "25985223467",
	appId: "1:25985223467:web:b7925ecaec091f6f8e936e",
};

const app = initializeApp(firebaseConfig);

// Export app instance
export { app };

export const messaging = getMessaging(app);

export const generateFCMToken = async (serviceWorkerRegistration) => {
	try {
		const permission = await Notification.requestPermission();

		if (permission === "granted") {
			const token = await getToken(messaging, {
				vapidKey:
					"BEOYAMc-KdJXR8MQC_U0nv3bvl_OjZpzGfL8t7mJDYjqT1TbKiUqzZ7f8s-AhYILzTOaOYVbhNm_2CrFnqg6YGE",
				serviceWorkerRegistration: serviceWorkerRegistration,
			});

			console.log("🔥 FCM Token:", token);
			localStorage.setItem("fcmToken", token);
			return token;
		} else {
			console.log("Notification permission denied");
			return null;
		}
	} catch (error) {
		//console.error("FCM Error:", error);
		return null;
	}
};

// Listen for foreground messages
export const onMessageListener = () =>
	new Promise((resolve) => {
		onMessage(messaging, (payload) => {
			console.log("📨 Foreground notification received:", payload);
			resolve(payload);
		});
	});

// Get stored FCM token
export const getStoredFCMToken = () => {
	return localStorage.getItem("fcmToken");
};
