import { createSlice } from "@reduxjs/toolkit";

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
		setProfileInfo(state, action) {
			state.profileInfo = action.payload;
		},
		setShareScreen(state, action) {
			state.shareScreen = action.payload;
		},
		setUserId(state, action) {
			state.user_id = action.payload;
		},
	},
});

export const { setUserToken, setProfileInfo, setShareScreen, setUserId } = userSlice.actions;

export default userSlice.reducer;
