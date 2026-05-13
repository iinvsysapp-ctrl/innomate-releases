import React from "react";
import { elementProps } from "@packages/shared";

const SelectionActionBar = ({ checkedIds, setCheckedIds }) => {
	return (
		<div
          {...elementProps("SelectionActionBar_Container")} className="md:hidden mt-2 flex items-center justify-between gap-3 px-4 py-3 bg-amber-600 rounded-2xl shadow-lg hz-children">
			<div className="flex items-center gap-2">
				<div className="w-5 h-5 rounded bg-white/20 flex items-center justify-center shrink-0">
					<svg
						width="11"
						height="11"
						viewBox="0 0 24 24"
						fill="none"
						stroke="white"
						strokeWidth="3"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<polyline points="20 6 9 17 4 12" />
					</svg>
				</div>
				<span className="text-white font-semibold text-sm">
					{checkedIds.size} device location{checkedIds.size !== 1 ? "s" : ""} selected
				</span>
			</div>
			<div className="flex items-center gap-2">
				<button
					{...elementProps("SelectionActionBar_Button1")}
					onClick={() => setCheckedIds(new Set())}
					className="px-3 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-semibold transition-all active:scale-95"
				>
					Clear
				</button>
				<button {...elementProps("SelectionActionBar_Button2")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-amber-700 text-xs font-bold transition-all hover:bg-amber-50 active:scale-95">
					<svg
						width="11"
						height="11"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.5"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<polyline points="17 1 21 5 17 9" />
						<path d="M3 11V9a4 4 0 014-4h14" />
						<polyline points="7 23 3 19 7 15" />
						<path d="M21 13v2a4 4 0 01-4 4H3" />
					</svg>
					Relocate
				</button>
			</div>
		</div>
	);
};

export default SelectionActionBar;
