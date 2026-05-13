import { useTheme } from "@innomate/theme";
import { TrendDownIcon, TrendUpIcon } from "@packages/shared";
import OpenIcon from "@packages/shared/src/commonAssets/icons/OpenIcon";

const fmt = (n) => "₹" + n.toLocaleString("en-IN");

const MonthCard = ({ month, selected, onClick }) => {
	const { theme } = useTheme();

	return (
		<div
			onClick={(e) => {
				if (window.innerWidth <= 1024) {
					e.stopPropagation();
				} else {
					onClick();
				}
			}}
			style={{
				background: selected ? theme.colors.primaryActive : theme.colors.card1,
				borderRadius: 14,
				padding: "13px 15px",
				cursor: "pointer",
				border: "1.5px solid transparent",
				borderColor: selected ? theme.colors.primaryBrand : "transparent",
				borderLeft: selected
					? `4px solid ${theme.colors.primaryBrand}`
					: "1.5px solid transparent",
				boxShadow: selected ? "0 4px 16px rgba(196,154,26,0.15)" : "0 2px 8px rgba(0,0,0,0.06)",
				transition: "all 0.2s ease",
				display: "flex",
				justifyContent: "space-between",
				alignItems: "center",
				gap: 12,
			}}
		>
			<div style={{ flex: 1 }}>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "flex-start",
						marginBottom: 6,
					}}
				>
					<div
						style={{
							fontSize: 10,
							fontWeight: 700,
							letterSpacing: "0.09em",
							textTransform: "uppercase",
							color: selected ? theme.colors.primaryBrand : theme.colors.textSecondary,
						}}
					>
						{month.label}
					</div>

					<div
						style={{
							display: "inline-flex",
							alignItems: "center",
							gap: 4,
							fontSize: 11,
							fontWeight: 700,
							padding: "3px 8px",
							borderRadius: 20,
							background: month.delta >= 0 ? theme.colors.greenHierarchy1 : theme.colors.redSubtleBg,
							color: month.delta >= 0 ? theme.colors.green : theme.colors.red,
						}}
					>
						{month.delta >= 0 ? (
							<TrendUpIcon color={theme.colors.green} />
						) : (
							<TrendDownIcon color={theme.colors.red} />
						)}
						{month.delta >= 0 ? "+" : ""}
						{month.delta}%
					</div>
				</div>

				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
					}}
				>
					<div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
						<div
							style={{
								fontSize: 21,
								fontWeight: 900,
								color: theme.colors.text,
								letterSpacing: "-0.5px",
							}}
						>
							{fmt(month.amount)}
						</div>

						<span
							style={{
								fontSize: 11,
								fontWeight: 700,
								padding: "2px 9px",
								borderRadius: 20,
								background: month.saved ? theme.colors.greenHierarchy1 : theme.colors.redSubtleBg,
								color: month.saved ? theme.colors.green : theme.colors.red,
							}}
						>
							{month.saved ? "Saved" : "Overspent"}
						</span>
					</div>

					<div style={{ fontSize: 10, color: theme.colors.textSecondary }}>vs {month.vs}</div>
				</div>
			</div>

			{/* Open Icon Right Side */}
			<button
				onClick={onClick}
				title="View details"
				className="lg:hidden w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-all active:scale-90"
			>
				<OpenIcon color={theme.colors.textSecondary} />
			</button>
		</div>
	);
};

export default MonthCard;
