import { elementProps } from "@packages/shared";

const DeviceBadge = ({ count, active }) => (
	<span
		{...elementProps("DeviceBadge_Container")}
		className={`rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-all duration-200
    ${active ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-700 border border-amber-200"}`}
	>
		{count}
		<span className="hidden sm:inline"> Devices</span>
	</span>
);
export default DeviceBadge;
