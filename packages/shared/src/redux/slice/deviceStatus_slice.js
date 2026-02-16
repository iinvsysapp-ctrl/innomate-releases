import { createSlice } from "@reduxjs/toolkit";
const initialState = {
	loader: false,
	deviceLoader: {},
	connection: {},
	onOffState: {},
	periodic_data: {},
};
const deviceStatus = createSlice({
	name: "deviceStatus",
	initialState: initialState,
	reducers: {
		setDeviceLoader(state, action) {
			const { serial_no, data, relayId } = action.payload;
			if (!state.deviceLoader[serial_no]) {
				state.deviceLoader[serial_no] = {};
			}
			console.log("set loader dataaaaa", serial_no, relayId, data);
			state.deviceLoader[serial_no][relayId] = data;
		},
		resetDeviceLoader(state, action) {
			state.deviceLoader = {};
		},
		clearLoadingData(state) {
			state.deviceLoader = {};
		},
		setLoader(state, action) {
			state.loader = action.payload;
		},
		setConnection(state, action) {
			const { serial_no, type, data } = action.payload;

			if (!state.connection[serial_no]) state.connection[serial_no] = {};

			state.connection[serial_no] = {
				...state.connection[serial_no],
				serverConnection:
					type === "server" ? data : state.connection[serial_no].serverConnection || false,
				localConnection:
					type === "local" ? data : state.connection[serial_no].localConnection || false,
				connection:
					(type === "server" ? data : state.connection[serial_no].serverConnection || false) ||
					(type === "local" ? data : state.connection[serial_no].localConnection || false),
			};
		},
		setOnOffState(state, action) {
			const { serial_no, data, relayId } = action.payload;

			if (!state.onOffState[serial_no]) {
				state.onOffState[serial_no] = {};
			}

			state.onOffState[serial_no] = {
				...state.onOffState[serial_no],
				[Number(relayId)]: data,
			};
		},
		removeConnection(state, action) {
			const { serial_no } = action.payload;

			delete state.connection[serial_no];
		},
		removeOnOff(state, action) {
			const serial_no = action.payload;
			delete state.onOffState[serial_no];
		},
		removeDeviceLoader(state, action) {
			const serial_no = action.payload;
			delete state.deviceLoader[serial_no];
		},

		resetOnOff(state) {
			state.onOffState = {};
		},

		resetConnection(state) {
			state.connection = {};
		},
		setPeriodicData(state, action) {
			state.periodic_data = action.payload;
		},

		resetPeriodic(state, action) {
			state.periodic_data = {};
		},
	},
});

export const {
	setDeviceLoader,
	setLoader,
	setConnection,
	setOnOffState,
	setPeriodicData,
	resetDeviceLoader,
	resetPeriodic,
	resetOnOff,
	removeConnection,
	removeOnOff,
	removeDeviceLoader,
	resetConnection,
} = deviceStatus.actions;

export default deviceStatus.reducer;
