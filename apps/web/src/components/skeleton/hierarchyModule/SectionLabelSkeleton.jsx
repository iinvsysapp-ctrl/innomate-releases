import ShimmerBox from "../../../utils/shimmerEffect";

const SectionLabelSkeleton = () => (
	<div className="flex items-center gap-2 mt-2.5 mb-1 px-1">
		<div className="h-px flex-1 bg-amber-100" />
		<ShimmerBox
			className="h-5 w-20 rounded-full"
			style={{ background: "linear-gradient(90deg,#fdf3e0 25%,#f5e8cc 50%,#fdf3e0 75%)" }}
			delay={0}
		/>
		<div className="h-px flex-1 bg-amber-100" />
	</div>
);
export default SectionLabelSkeleton;
