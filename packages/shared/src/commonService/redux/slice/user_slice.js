import { createSlice } from "@reduxjs/toolkit";
const initialState = {
	user_token: null,
	profileInfo: {},
	shareScreen: {},
	user_id: "",
	isLogin: false,
	onboarding: false,
};

const userSlice = createSlice({
	name: "user",
	initialState: initialState,
	reducers: {
		setUserToken(state, action) {
			state.user_token = action.payload;
		},
		removeUserToken(state) {
			state.user_token = null;
		},
		setProfileInfo(state, action) {
			// console.warn("profile info dispatch", action.payload);
			// console.warn("previous profile info", state.profileInfo);
			state.profileInfo = { ...state.profileInfo, ...action.payload };

			// state.profileInfo = action.payload;
		},
		setShareScreen(state, action) {
			console.warn("isshared screen dispatch", action.payload);
			state.shareScreen = action.payload;
		},
		clearShareScreen(state) {
			state.shareScreen = {};
		},
		setUserId(state, action) {
			state.user_id = action.payload;
		},
		clearProfileInfo(state) {
			state.profileInfo = {};
			state.user_id = null;
			state.token = null;
		},
	},
});

export const {
	setUserToken,
	setProfileInfo,
	setShareScreen,
	setUserId,
	removeUserToken,
	clearShareScreen,
	clearProfileInfo,
} = userSlice.actions;

export default userSlice.reducer;
