import { createSlice } from "@reduxjs/toolkit";

const initialState = {
	firmware_details: {},
};

const firmwareSlice = createSlice({
	name: "firmware",
	initialState: initialState,
	reducers: {
		setFirmwareDetails(state, action) {
			state.firmware_details = action.payload;
		},
	},
});

export const { setFirmwareDetails } = firmwareSlice.actions;

export default firmwareSlice.reducer;
