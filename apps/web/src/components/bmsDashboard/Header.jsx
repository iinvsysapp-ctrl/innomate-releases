import React from "react";
import { useTheme, RefreshIcon, elementProps } from "@packages/shared";
import { FONT } from "../../config/fontConfig";

const BMSHeader = () => {
	const { theme } = useTheme();

	return (
		<div
			{...elementProps("BMSHeader_Container")}
			className="flex items-center justify-between px-4 md:px-6 py-1 "
			style={{
				backgroundColor: theme.colors.background,
				borderColor: theme.colors.border,
			}}
		>
			{/* LEFT */}
			<div className="flex items-center gap-3">
				{/* Building Name */}
				<span
					className="hidden md:block"
					style={{
						fontSize: FONT.SECONDARY,
						color: theme.colors.textSecondary,
					}}
				>
					Skyline Residences ·{" "}
					<span style={{ color: theme.colors.textPrimary }}>
						Block A
					</span>
				</span>
			</div>

			{/* RIGHT */}
			<div className="flex items-center gap-2 md:gap-3">

				{/* Refresh Button */}
				<button
					{...elementProps("BMSHeader_RefreshButton")}
					className="flex items-center gap-1.5 text-[12px] font-medium text-white px-3 py-1.5 rounded-full"
					style={{ backgroundColor: theme.colors.primaryBrand }}
				>
					<RefreshIcon />
					Refresh
				</button>
			</div>
		</div>
	);
};

export default BMSHeader;