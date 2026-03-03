import SkeletonRow from "./SkeletonRow";

const TreeSkeleton = () => (
	<div className="space-y-0.5 p-1">
		<SkeletonRow w={78} delay={0} />
		<SkeletonRow w={55} delay={0.1} indent />
		<SkeletonRow w={63} delay={0.2} indent />
		<SkeletonRow w={70} delay={0.3} />
	</div>
);
export default TreeSkeleton;
