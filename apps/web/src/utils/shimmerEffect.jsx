import { shimmerBase } from "./uiUtils.jx";

const ShimmerBox = ({ className = "", style = {}, delay = 0 }) => (
	<div
		className={className}
		style={{
			...shimmerBase,
			background: "linear-gradient(90deg,#f0e8d8 25%,#e5d9c5 50%,#f0e8d8 75%)",
			animationDelay: `${delay}s`,
			...style,
		}}
	/>
);
export default ShimmerBox;
