// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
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
	measurementId: "G-6241ERMPKG",
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
