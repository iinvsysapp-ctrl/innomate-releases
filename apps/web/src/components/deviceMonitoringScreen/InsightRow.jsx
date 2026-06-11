// InsightRow.jsx
import { useTheme } from "@innomate/theme";
import React from "react";

// Status styles
const INSIGHT_STYLES = {
	ok: {
		bg: "#EAF3DE",
		color: "#3B6D11",
	},
	warn: {
		bg: "#FAEEDA",
		color: "#854F0B",
	},
	danger: {
		bg: "#FCEBEB",
		color: "#A12828",
	},
};

// Icon mapping
const INSIGHT_ICONS = {
	info: "ti-info-circle",
	wave: "ti-activity",
	alert: "ti-alert-triangle",
	check: "ti-circle-check",
	trend: "ti-trending-up",
};

const InsightRow = ({ insight, isLast = false }) => {
	const s = INSIGHT_STYLES[insight.type] || INSIGHT_STYLES.ok;
	const icon = INSIGHT_ICONS[insight.icon] || "ti-info-circle";
	const { theme } = useTheme();

	return (
		<div
			className={`flex items-start gap-2.5 px-3 py-2.5  rounded-2xl mb-2.5 ${!isLast ? "mb-2.5" : ""}`}
			style={{ backgroundColor: theme.colors.background }}
		>
			{/* Icon Box */}
			<div
				className="w-6.5 h-6.5 rounded-[7px] shrink-0 flex items-center justify-center"
				style={{ background: s.bg }}
			>
				<i className={`ti ${icon}`} style={{ fontSize: 13, color: s.color }} aria-hidden="true" />
			</div>

			{/* Content */}
			<div>
				<div className="text-[11px] font-bold" style={{ color: theme.colors.text }}>
					{insight.title}
				</div>
				<div className="text-[10px] mt-px" style={{ color: theme.colors.textSecondary }}>
					{insight.desc}
				</div>
			</div>
		</div>
	);
};

export default InsightRow;
