let deviceTimeZone = "";

const getDeviceTimeZone = () => {
	return deviceTimeZone;
};

const setDeviceTimeZone = (timezone) => {
	deviceTimeZone = timezone;
};

export { getDeviceTimeZone, setDeviceTimeZone };
