import SectionLabelSkeleton from "./SectionLabelSkeleton";
import SkeletonRow from "./SkeletonRow";

const ChildSkeleton = () => (
	<div className="space-y-0.5 mt-0.5">
		<SectionLabelSkeleton />
		<SkeletonRow w={65} delay={0.05} indent />
		<SkeletonRow w={50} delay={0.15} indent />
	</div>
);
export default ChildSkeleton;
