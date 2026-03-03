import ShimmerBox from "../../../utils/shimmerEffect";

const SkeletonRow = ({ w = 70, delay = 0, indent = false }) => (
	<div className={`flex items-center gap-2 px-2.5 py-2 rounded-xl ${indent ? "ml-5" : ""}`}>
		<div className="w-5 h-5 flex-shrink-0" />
		<ShimmerBox className="w-9 h-9 rounded-full flex-shrink-0" delay={delay} />
		<div className="flex-1 space-y-1.5">
			<ShimmerBox className="h-3 rounded-full" style={{ width: `${w}%` }} delay={delay + 0.05} />
			<ShimmerBox className="h-2.5 rounded-full w-1/4" delay={delay + 0.1} />
		</div>
		<ShimmerBox className="h-5 w-14 rounded-full" delay={delay + 0.15} />
	</div>
);

export default SkeletonRow;
