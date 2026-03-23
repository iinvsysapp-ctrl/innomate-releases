const Avatar = ({ label, active }) => (
	<div
		className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-[11px] flex-shrink-0 transition-all duration-200
    ${active ? "bg-amber-600 text-white shadow-md" : "bg-amber-100 text-amber-700"}`}
	>
		{label}
	</div>
);
export default Avatar;
