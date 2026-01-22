import background from "../assets/svg/background.svg";

/**
 * A React component for a "No Internet Connection" screen with an SVG icon.
 */
const NoInternetScreen = () => {
	const containerStyle = {
		display: "flex",
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		height: "100vh",
		width: "100vw",
		textAlign: "center",
		padding: "20px",
		backgroundColor: "#f8f8f8", // fallback
		color: "#646464ff",
		fontFamily: "Arial, sans-serif",
		backgroundImage: `url(${background})`,
		backgroundSize: "cover", // or "contain" if you want full fit
		backgroundPosition: "center", // center the image
		backgroundRepeat: "no-repeat", // don’t tile it
	};

	const headingStyle = {
		fontSize: "28px",
		marginBottom: "10px",
		color: "#d32f2f", // A warning/alert color
	};

	const messageStyle = {
		fontSize: "16px",
		marginBottom: "30px",
		maxWidth: "400px",
		lineHeight: "1.5",
	};

	const buttonStyle = {
		padding: "10px 20px",
		fontSize: "16px",
		backgroundColor: "rgba(217, 217, 217, 0.24)",
		color: "white",
		border: "none",
		borderRadius: "4px",
		cursor: "pointer",
		boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
		transition: "background-color 0.3s",
	};

	const handleRetry = () => {
		window.location.reload();
	};

	const NoSignalSVG = (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			fill="none"
			stroke="#ffffffff"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			width="80"
			height="80"
			style={{ marginBottom: "20px" }}
		>
			{/* Base Wi-Fi Arc 1 (faded) */}
			<path d="M5 12.55a11 11 0 0 1 14.08 0" opacity="0.4" />
			{/* Base Wi-Fi Arc 2 (faded) */}
			<path d="M1.42 8.65a15 15 0 0 1 21.16 0" opacity="0.2" />
			{/* The 'No' sign: a diagonal line */}
			<line x1="1" y1="23" x2="23" y2="1" strokeWidth="2" />
			{/* The main active arc (only showing the part not blocked) */}
			<path d="M8.5 16.15a5 5 0 0 1 7 0" />
			{/* The solid center point */}
			<line x1="12" y1="20" x2="12" y2="20" strokeWidth="3" />
		</svg>
	);

	return (
		<div style={containerStyle}>
			{NoSignalSVG}
			<h1 style={headingStyle}>No Internet Connection</h1>
			<p style={messageStyle}>
				**You appear to be offline.** Please check your Wi-Fi or cellular connection and try again.
			</p>
			<button
				style={buttonStyle}
				onClick={handleRetry}
				onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "rgba(217, 217, 217, 0.13)")} // Darker blue on hover
				onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "rgba(217, 217, 217, 0.24)")}
			>
				Retry Connection
			</button>
		</div>
	);
};

export default NoInternetScreen;
