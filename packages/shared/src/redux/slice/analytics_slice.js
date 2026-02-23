// import { createSlice } from "@reduxjs/toolkit";

// const initialState = {
// 	analytics_card: {
// 		cardData: "energy",
// 		prevCardState: "",
// 		energyTargetTime: 0,
// 		durationTargetTime: 0,
// 		device_id: null,
// 		switchId: null,
// 	},
// };

// const analyticsSlice = createSlice({
// 	name: "analytics",
// 	initialState: initialState,
// 	reducers: {
// 		setAnalyticsCard(state, action) {
// 			console.log("analytics card update", action.payload);
// 			const update = action.payload;

// 			if (!update || typeof update !== "object") return;

// 			const currentState = state.analytics_card || {};

// 			state.analytics_card = {
// 				...currentState,
// 				...update,

// 				energyTargetTime:
// 					update.energyTargetTime !== undefined
// 						? update.energyTargetTime
// 						: currentState.energyTargetTime || 0,

// 				durationTargetTime:
// 					update.durationTargetTime !== undefined
// 						? update.durationTargetTime
// 						: currentState.durationTargetTime || 0,
// 			};
// 		},
// 	},
// });

// export const { setAnalyticsCard } = analyticsSlice.actions;

// export default analyticsSlice.reducer;

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
	analytics_card: {
		cardData: "energy",
		prevCardState: "",
		energyTargetTime: 0,
		durationTargetTime: 0,
		device_id: null,
		switchId: null,
		// Per-screen timer map — keyed by `${device_id}_${switchId}_${cardData}`
		// Each SummaryCards instance writes only its own key, so timers never
		// bleed across screens.
		timerMap: {},
	},
};

const analyticsSlice = createSlice({
	name: "analytics",
	initialState: initialState,
	reducers: {
		setAnalyticsCard(state, action) {
			console.log("analytics card update", action.payload);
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

				// Deep-merge timerMap so writing Screen A's key never wipes Screen B's key.
				// Without this, a spread would replace the whole map with just the new entry.
				timerMap: {
					...(currentState.timerMap || {}),
					...(update.timerMap || {}),
				},
			};
		},

		// Convenience action to clear a single screen's timer slot without
		// touching any other screen's timer. Call this on unmount if needed.
		clearTimerKey(state, action) {
			const key = action.payload; // e.g. "device1_switch2_energy"
			if (state.analytics_card?.timerMap?.[key] !== undefined) {
				delete state.analytics_card.timerMap[key];
			}
		},
	},
});

export const { setAnalyticsCard, clearTimerKey } = analyticsSlice.actions;

export default analyticsSlice.reducer;
