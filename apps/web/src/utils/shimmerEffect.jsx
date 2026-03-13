const ShimmerBox = ({ className = "", style = {}, delay = 0, dark = false }) => (
	<div
		className={`${dark ? "shimmer-box-dark" : "shimmer-box"} ${className}`}
		style={{
			animationDelay: `${delay}s`,
			...style,
		}}
	/>
);

export default ShimmerBox;
