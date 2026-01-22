import React, { useEffect, useRef } from "react";
// import Drawer_Wrapper_Icon from "../svgComponents/DrawerSvg.js";

const Drawer_wrapper = ({ isOpen, setIsOpen, children, clearTimeoutFunc, Loader }) => {
	const sidebarRef = useRef(null);

	const toggleSidebar = () => {
		setIsOpen(!isOpen);
		if (clearTimeoutFunc) clearTimeoutFunc();
		if (Loader) Loader();
	};

	const sidebarStyles = {
		position: "fixed",
		top: 0,
		right: isOpen ? "-30px" : "-1000px",
		width: "32vw",
		height: "100vh",
		transition: "right 1s ease",
		borderRadius: "10px",
		zIndex: 10000,
	};

	const overlayStyles = {
		position: "fixed",
		top: 0,
		left: 0,
		width: "100vw",
		height: "100vh",
		backgroundColor: "rgba(0, 0, 0, 0.5)", // semi-transparent background
		backdropFilter: "blur(5px)", // blurs the background
		display: isOpen ? "block" : "none", // Show the overlay when sidebar is open
		zIndex: 9999, // Just below the sidebar
	};

	const CardStyles = {
		position: "fixed",
		width: "30%",
		height: "100%",
		borderRadius: "10px",
		display: "flex",
		justifyContent: "center",
		background: "linear-gradient(0deg, #092d63ff, #2b2a2aff)",
	};

	const handleIconClick = (e) => {
		e.stopPropagation(); // Prevents triggering the outside click
		toggleSidebar();
	};

	return (
		<div>
			<div style={overlayStyles} onClick={toggleSidebar}></div>

			<div style={sidebarStyles} ref={sidebarRef}>
				<div style={CardStyles}>{children}</div>
			</div>
		</div>
	);
};

export default Drawer_wrapper;
