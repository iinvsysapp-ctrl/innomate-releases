const analyticsReducer = (state, action) => {
	switch (action.type) {
		case "SET_ALL":
			return { ...state, ...action.payload };
		default:
			return state;
	}
};

const filterReducer = (state, action) => {
	switch (action.type) {
		case "SET_ALL":
			return { ...state, ...action.payload };
		default:
			return state;
	}
};

const filterAPIPayload = async (
	selected,
	endEpoch,
	startEpoch,
	deviceRegion,
	installationEpoch,
	userDetails,
	shareScreenInfo,
) => {
	if (!selected) return null;
	let deviceTimeZone = { installationEpoch: installationEpoch, timezone: deviceRegion };
	let data = {
		endEpoch: endEpoch,
		startEpoch:
			Math.floor(deviceTimeZone?.installationEpoch / 1000) > startEpoch
				? Math.floor(deviceTimeZone?.installationEpoch / 1000)
				: Math.floor(startEpoch),
		user_id: userDetails?.user_id,
		shared: false,
		timezone: deviceRegion || deviceTimeZone?.timezone,
	};
	if (shareScreenInfo?.isSharedScreen) {
		data = { ...data, shared: true, assignedFrom: shareScreenInfo.user_id };
	}
	if (selected.device_id && selected.switch_id) {
		return {
			...data,
			locationIds: [selected.device_id],
			switchId: selected.switch_id,
			node_type: selected?.node_type || "1",
		};
	} else if (selected.device_id) {
		return { ...data, locationIds: [selected.device_id] };
	} else if (selected.selected) {
		const { _id, type } = selected.selected;
		return { ...data, locationIds: [_id], loc_type: type };
	}
	return data;
};

const nonFilterAPIPayload = async (
	endEpoch,
	shareInfo,
	startEpoch,
	deviceRegion,
	installationEpoch,
	userDetails,
) => {
	let deviceTimeZone = { installationEpoch: installationEpoch, timezone: deviceRegion };

	let data = {
		endEpoch: endEpoch,
		startEpoch:
			Math.floor(deviceTimeZone?.installationEpoch / 1000) > startEpoch
				? Math.floor(deviceTimeZone?.installationEpoch / 1000)
				: Math.floor(startEpoch),
		user_id: userDetails?.user_id,
		shared: false,
		timezone: deviceRegion || deviceTimeZone?.timezone,
	};
	if (shareInfo?.isSharedScreen) {
		data = { ...data, shared: true, assignedFrom: shareInfo.user_id };
	}
	return data;
};

export { analyticsReducer, filterReducer, filterAPIPayload, nonFilterAPIPayload };
