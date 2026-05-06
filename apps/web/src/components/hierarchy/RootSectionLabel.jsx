import { elementProps } from "@packages/shared";
const RootSectionLabel = ({ count, onAdd }) => (
	<div className="flex items-center gap-2 mb-2 px-1">
		<div className="h-px flex-1 bg-amber-100" />
		<div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200">
			<span className="text-[10px] font-bold tracking-wider text-amber-600 uppercase">
				Apartments
			</span>
			{count > 0 && (
				<span className="text-[10px] font-bold text-amber-400 ml-0.5">· {count}</span>
			)}
		</div>
		<button
			onClick={onAdd}
			title="Add Apartment"
			className="flex items-center gap-1 px-2 py-1 rounded-full bg-amber-600 hover:bg-amber-700 active:scale-95 text-white transition-all shadow-sm"
		>
			{/* <Icons.Plus size={10} /> */}
			<span className="text-[10px] font-bold">Add</span>
		</button>
		<div className="h-px flex-1 bg-amber-100" />
	</div>
);
export default RootSectionLabel;
