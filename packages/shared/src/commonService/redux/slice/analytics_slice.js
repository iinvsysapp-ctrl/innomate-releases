import { createSlice } from "@reduxjs/toolkit";
import { ENERGY } from "../../../statistics_module";

const initialState = {
	analytics_card: {
		cardData: ENERGY,
		prevCardState: "",
		energyTargetTime: 0,
		durationTargetTime: 0,
		device_id: null,
		switchId: null,
	},
};

const analyticsSlice = createSlice({
	name: "analytics",
	initialState: initialState,
	reducers: {
		setAnalyticsCard(state, action) {
			const update = action.payload;

			if (!update || typeof update !== "object") return;

			const currentState = state.analytics_card || {};

			state.analytics_card = {
				...currentState,
				...update,

				energyTargetTime:
					update.energyTargetTime !== undefined
						? update.energyTargetTime
						: currentState.energyTargetTime || 0,

				durationTargetTime:
					update.durationTargetTime !== undefined
						? update.durationTargetTime
						: currentState.durationTargetTime || 0,
			};
		},
	},
});

export const { setAnalyticsCard } = analyticsSlice.actions;

export default analyticsSlice.reducer;
