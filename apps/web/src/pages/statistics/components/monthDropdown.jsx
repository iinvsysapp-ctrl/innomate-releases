import { useState } from "react";
import { useTheme } from "@innomate/theme";
import { getMonthsList, getSelectedMonth, elementProps } from "@packages/shared";

const MonthDropdown = ({
	selectedEpoch,
	onMonthChange,
	app_theme,
	onMonthChangeFunc,
	deviceRegion,
}) => {
	const [open, setOpen] = useState(false);
	const { theme } = useTheme();
	const months = getMonthsList(deviceRegion?.timezone, deviceRegion?.installationEpoch);
	const selected = getSelectedMonth(selectedEpoch, months, deviceRegion?.timezone);

	return (
		<div
          {...elementProps("monthDropdown_Container")} style={{ position: "relative" }}>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: 8,
					justifyContent: "space-between",
					flexWrap: "wrap",
				}}
			>
				<span
					style={{
						fontSize: 14,
						color: theme.colors.primaryBrand,
						fontWeight: 500,
						minWidth: 0,
						overflow: "hidden",
						textOverflow: "ellipsis",
						whiteSpace: "nowrap",
					}}
				>
					{selected?.label}
				</span>
				{months.length > 1 && (
					<button
						{...elementProps("MonthDropdown_Button1")}
						onClick={() => setOpen((o) => !o)}
						style={{
							fontSize: 13,
							fontWeight: 600,
							color: theme.colors.primaryBrand,
							background: "none",
							border: "none",
							cursor: "pointer",
							flexShrink: 0,
							padding: "4px 8px",
							borderRadius: 8,
						}}
					>
						Change
					</button>
				)}
			</div>

			{open && (
				<>
					<div style={{ position: "fixed", inset: 0, zIndex: 10 }} onClick={() => setOpen(false)} />
					<div
						style={{
							position: "absolute",
							left: 0,
							right: 0,
							top: "calc(100% + 4px)",
							zIndex: 20,
							borderRadius: 12,
							border: `1px solid #CBAF87`,
							backgroundColor: theme.colors.card2,
							minWidth: 160,
							overflow: "hidden",
							boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
							maxHeight: 240,
							overflowY: "auto",
						}}
					>
						{months.map((m, i) => (
							<button
								{...elementProps("MonthDropdown_Button2")}
								key={i}
								onClick={() => {
									onMonthChange(m?.end_epoch);
									onMonthChangeFunc(m?.end_epoch);
									setOpen(false);
								}}
								style={{
									width: "100%",
									display: "flex",
									justifyContent: "space-between",
									alignItems: "center",
									padding: "11px 16px",
									fontSize: 13,
									backgroundColor: "transparent",
									border: "none",
									borderBottom:
										i < months.length - 1 ? `1px solid ${theme.colors.primaryBrand}` : "none",
									cursor: "pointer",
									textAlign: "left",
									color: theme.colors.textPrimary,
								}}
							>
								<span>{m.label}</span>
								<span style={{ fontSize: 11, opacity: 0.7 }}>{m.year}</span>
							</button>
						))}
					</div>
				</>
			)}
		</div>
	);
};

export default MonthDropdown;
