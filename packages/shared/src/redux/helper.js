export const connectivityStateUpdate = async (serial_no, data, type, prevData) => {
	const updatedData = {
		...prevData,
		[serial_no]: {
			serverConnection: type === "server" ? data : false,
			localConnection: type === "local" ? data : false,
			connection: (type === "server" ? data : false) || (type === "local" ? data : false),
		},
	};

	return updatedData;
};

export const updateSpecificDevice = async (serial_no, data, prevData) => {
	const updatedData = {
		...prevData,
		[serial_no]: data,
	};
	return updatedData;
};
