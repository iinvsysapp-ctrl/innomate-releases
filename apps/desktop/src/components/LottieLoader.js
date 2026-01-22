import React from "react";
import LottieReact from "lottie-react";
import animationData from "../assets/lottie/loader.json";
import { randomQuote } from "../helper/pojoFile/common_pojo.js";
import background from "../assets/svg/background.svg";
const Lottie = LottieReact.default;

const AnimationComponent = React.memo(({ data }) => {
	return (
		<div
			style={{
				width: "100vw",
				height: "100vh",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				backgroundSize: "cover",
				backgroundPosition: "center",
				backgroundRepeat: "no-repeat",
				overflow: "hidden",
				backgroundImage: `url(${background})`,
			}}
		>
			<div style={{ width: "300px", height: "300px" }}>
				<Lottie animationData={animationData} loop={true} />
			</div>
			<p
				style={{ fontFamily: "'Allura', cursive, sans-serif", color: "white", fontSize: "28px" }}
			>
				{randomQuote}
			</p>
		</div>
	);
});

export default AnimationComponent;
