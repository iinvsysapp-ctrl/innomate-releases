import { useTheme } from "@innomate/theme";
import React from "react";

/**
 * @param {"ON"|"OFF"|"WARN"} status
 * @param {string}  [label]   — overrides the default label
 * @param {object}  [style]   — extra inline styles
 */
const StatusBadge = ({ status = "ON", label, style = {} }) => {
	const { theme } = useTheme();
	return (
		<span
			className="font-bold"
			style={{
				display: "inline-flex",
				alignItems: "center",
				gap: 4,
				padding: "4px 8px",
				borderRadius: 20,
				fontSize: 10,
				lineHeight: 1,
				background: status === "ON" ? theme.colors.greenHierarchy1 : theme.colors.redSubtleBg,
				color: status === "ON" ? theme.colors.green : theme.colors.red,
				...style,
			}}
		>
			<span style={{ lineHeight: 1, display: "inline-block" }}>{label ?? status}</span>
		</span>
	);
};

export default StatusBadge;
