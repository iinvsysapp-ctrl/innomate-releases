import ShimmerBox from "../../../utils/shimmerEffect";
import { shimmerBase } from "../../../utils/uiUtils.jx";

const DetailSkeleton = () => (
	<div className="flex flex-col gap-5 p-6">
		{/* title */}
		<div className="space-y-2">
			<ShimmerBox className="h-6 rounded-xl w-3/4" />
			<ShimmerBox className="h-3 rounded-full w-1/2" delay={0.1} />
		</div>
		{/* device card */}
		<div className="flex items-center gap-3 bg-stone-50 border border-amber-100 rounded-2xl p-4">
			<ShimmerBox className="w-11 h-11 rounded-xl flex-shrink-0" />
			<div className="space-y-1.5 flex-1">
				<ShimmerBox className="h-2.5 rounded-full w-12" delay={0.1} />
				<ShimmerBox className="h-7 rounded-xl w-16" delay={0.2} />
			</div>
		</div>
		{/* fields */}
		<div className="space-y-3">
			<ShimmerBox className="h-2.5 rounded-full w-20" />
			<ShimmerBox className="h-10 rounded-xl w-full" delay={0.05} />
			<ShimmerBox className="h-2.5 rounded-full w-10" delay={0.1} />
			<ShimmerBox className="h-10 rounded-xl w-full" delay={0.15} />
		</div>
		{/* actions */}
		<div className="space-y-2">
			<ShimmerBox className="h-2.5 rounded-full w-14" />
			{[0, 1, 2].map((i) => (
				<div key={i} className="flex items-center gap-3 py-2.5">
					<ShimmerBox className="w-4 h-4 rounded" delay={i * 0.08} />
					<ShimmerBox
						className="h-3 rounded-full flex-1"
						delay={i * 0.1}
						style={{ width: `${55 + i * 10}%` }}
					/>
				</div>
			))}
		</div>
		{/* buttons */}
		<div className="flex gap-3">
			<div
				className="flex-1 h-11 rounded-full"
				style={{
					...shimmerBase,
					background: "linear-gradient(90deg,#fca5a5 25%,#f87171 50%,#fca5a5 75%)",
				}}
			/>
			<div
				className="flex-1 h-11 rounded-full"
				style={{
					...shimmerBase,
					background: "linear-gradient(90deg,#fcd34d 25%,#f59e0b 50%,#fcd34d 75%)",
					animationDelay: "0.2s",
				}}
			/>
		</div>
	</div>
);
export default DetailSkeleton;
