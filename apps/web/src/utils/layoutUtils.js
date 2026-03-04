export const getPaddingLeft = (index, rowHeight, width) => {
	if (width < 640) {
		return index * rowHeight * 0.7;
	} else if (width < 1024) {
		return index * rowHeight * 0.7;
	} else {
		return index * rowHeight * 1;
	}
};
export const getRowHeight = (width) => {
	let rowHeight;
	if (width < 768) rowHeight = 60;
	else if (width < 1024) rowHeight = 72;
	else rowHeight = 77;
	return rowHeight;
};

export const getConnectorPosition = (index, width, height, paddingLeft) => {
	const RADIUS = width < 1024 ? 10 : 20;

	// Calculate connector position based on CURRENT index (not stale props)
	let connectorLeft;
	if (width < 1024) {
		connectorLeft = index > 0 ? paddingLeft - height * 1 : 0;
	} else {
		connectorLeft = index > 0 ? paddingLeft - height * 1 : 0;
	}

	return { connectorLeft, RADIUS };
};

export const isElectron = () => {
	return (
		typeof window !== "undefined" &&
		typeof window.process === "object" &&
		window.process.type === "renderer"
	);
};
