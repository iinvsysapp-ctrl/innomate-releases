import { pluralise } from "@packages/shared/src/commonService";

const SectionLabel = ({ type, count }) => {
	const label = pluralise(type);

	return (
		<div className="flex items-center gap-2 mt-2.5 mb-1 px-1">
			{/* left line */}
			<div className="h-px flex-1 bg-amber-100" />
			{/* pill */}
			<div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200">
				{/* <span className="text-amber-500">{icon}</span> */}
				<span className="text-[10px] font-bold tracking-wider text-amber-600 uppercase">
					{label}
				</span>
				{count > 0 && (
					<span className="text-[10px] font-bold text-amber-400 ml-0.5">· {count}</span>
				)}
			</div>
			{/* right line */}
			<div className="h-px flex-1 bg-amber-100" />
		</div>
	);
};

export default SectionLabel;
