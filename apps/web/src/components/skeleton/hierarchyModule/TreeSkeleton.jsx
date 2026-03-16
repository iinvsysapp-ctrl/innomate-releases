import SkeletonRow from "./SkeletonRow";

const TreeSkeleton = () => (
	<div className="h-full flex flex-col py-7 overflow-y-hidden">
		<div className="space-y-0.5 p-3 overflow-y-hidden">
			<SkeletonRow w={78} delay={0} />
			<SkeletonRow w={55} delay={0.1} indent />
			<SkeletonRow w={63} delay={0.2} indent />
			<SkeletonRow w={70} delay={0.3} />
		</div>
		<div className="space-y-0.5 p-3 overflow-y-hidden">
			<SkeletonRow w={78} delay={0} />
			<SkeletonRow w={55} delay={0.1} indent />
			<SkeletonRow w={63} delay={0.2} indent />
			<SkeletonRow w={70} delay={0.3} />
		</div>
	</div>
);
export default TreeSkeleton;
