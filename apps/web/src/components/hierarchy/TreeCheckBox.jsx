import { elementProps } from "@packages/shared";

const TreeCheckbox = ({ checked, indeterminate, onChange }) => (
	<button
		{...elementProps("TreeCheckbox_Button")}
		onClick={(e) => {
			e.stopPropagation();
			onChange();
		}}
		className={`w-4 h-4 sm:w-[18px] sm:h-[18px] rounded flex-shrink-0 flex items-center justify-center border-2 transition-all duration-150 active:scale-90
            ${
													checked
														? "bg-amber-600 border-amber-600"
														: indeterminate
															? "bg-amber-100 border-amber-500"
															: "bg-white border-stone-300 hover:border-amber-400"
												}`}
	>
		{checked && (
			<svg
				width="9"
				height="9"
				viewBox="0 0 24 24"
				fill="none"
				stroke="white"
				strokeWidth="3.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<polyline points="20 6 9 17 4 12" />
			</svg>
		)}
		{indeterminate && !checked && (
			<svg
				width="8"
				height="8"
				viewBox="0 0 24 24"
				fill="none"
				stroke="#d97706"
				strokeWidth="3.5"
				strokeLinecap="round"
			>
				<line x1="5" y1="12" x2="19" y2="12" />
			</svg>
		)}
	</button>
);
export default TreeCheckbox;
