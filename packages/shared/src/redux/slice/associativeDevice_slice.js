import { createSlice } from "@reduxjs/toolkit";

const initialState = {
	associativeDevice: [],
	deviceState: {},
	panel_info: {},
};

const deviceSlice = createSlice({
	name: "device",
	initialState: initialState,
	reducers: {
		setAssociativeDevice(state, action) {
			state.associativeDevice = action.payload;
		},
		setPanelInfo(state, action) {
			state.panel_info = action.payload;
		},
		resetPanelInfo(state, action) {
			state.panel_info = {};
		},
		updatePanelInfo(state, action) {
			const { serial_no, data } = action.payload;
			console.warn(
				"data serial............",
				serial_no,
				data,
				(state.panel_info[serial_no] = {
					...(state.panel_info[serial_no] || {}),
					...data,
				}),
			);
			state.panel_info[serial_no] = {
				...(state.panel_info[serial_no] || {}),
				...data,
			};
		},
		setDeviceState(state, action) {
			const { data, serial_no } = action.payload;
			state.deviceState = {
				...state.deviceState,
				[serial_no]: data,
			};
		},
		updateDeviceData: (state, action) => {
			const data = action.payload;

			const index = state.associativeDevice.findIndex((dev) => dev.serial_no === data.serial_no);

			if (index !== -1) {
				state.associativeDevice[index] = data;
			}
		},
	},
});

export const {
	setAssociativeDevice,
	setDeviceState,
	updateDeviceData,
	updatePanelInfo,
	setPanelInfo,
	resetPanelInfo,
} = deviceSlice.actions;

export default deviceSlice.reducer;
