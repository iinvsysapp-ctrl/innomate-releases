import { createSlice } from "@reduxjs/toolkit";
import { storage } from "@repo/storage";

const initialState = {
	user_token: null,
	profileInfo: {},
	shareScreen: {},
	user_id: "",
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
			state.profileInfo = action.payload;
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
	},
});

export const {
	setUserToken,
	setProfileInfo,
	setShareScreen,
	setUserId,
	removeUserToken,
	clearShareScreen,
} = userSlice.actions;

export default userSlice.reducer;
