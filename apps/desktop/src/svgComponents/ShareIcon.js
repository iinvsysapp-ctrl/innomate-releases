import React from "react";
import { useEffect, useState } from "react";

const ShareFilledIcon = ({ color = "white" }) => {
	const [dimensions, setDimensions] = useState({ width: 24, height: 24 });
	useEffect(() => {
		const updateDimensions = () => {
			const screenWidth = window.innerWidth;
			const newSize = screenWidth * 0.018;
			setDimensions({ width: newSize, height: newSize });
		};

		updateDimensions();

		window.addEventListener("resize", updateDimensions);

		return () => {
			window.removeEventListener("resize", updateDimensions);
		};
	}, []);
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={dimensions.width}
			height={dimensions.height}
			viewBox="0 0 24 24"
			fill={color}
			preserveAspectRatio="xMidYMid meet"
		>
			<path d="M18 2a3 3 0 1 0 0 6c.4 0 .8-.1 1.2-.2L9.9 11.2A3 3 0 0 0 6 14a3 3 0 1 0 3 2.8l9.4-3.4c-.2-.4-.4-.9-.4-1.4a3 3 0 0 0 3-3c0-.5-.1-1-.4-1.4L10.8 6.2c.4-.6.7-1.3.7-2A3 3 0 1 0 8.5 5.2L17.2 9c.3-.4.6-.8.8-1.2L8.5 5.2c-.2-.4-.5-.7-.8-1A3 3 0 1 0 18 2z" />
		</svg>
	);
};

export default ShareFilledIcon;
