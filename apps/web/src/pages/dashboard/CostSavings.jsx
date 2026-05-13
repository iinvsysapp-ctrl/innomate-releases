import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";

const savingsData = [
	{
		month: "MARCH 2024",
		amount: "45,600",
		status: "Saved",
		pct: "+12.5%",
		vs: "vs February 2024",
		positive: true,
	},
	{
		month: "FEBRUARY 2024",
		amount: "38,200",
		status: "Overspent",
		pct: "-12.5%",
		vs: "vs January 2024",
		positive: false,
	},
	{
		month: "JANUARY 2024",
		amount: "45,600",
		status: "Saved",
		pct: "+12.5%",
		vs: "vs December 2023",
		positive: true,
	},
	{
		month: "DECEMBER 2023",
		amount: "38,200",
		status: "Overspent",
		pct: "-12.5%",
		vs: "vs November 2023",
		positive: false,
	},
	{
		month: "NOVEMBER 2023",
		amount: "18,200",
		status: "Overspent",
		pct: "-12.5%",
		vs: "vs October 2023",
		positive: false,
	},
	{
		month: "OCTOBER 2024",
		amount: "22,600",
		status: "Saved",
		pct: "+12.5%",
		vs: "vs September 2023",
		positive: true,
	},
	{
		month: "SEPTEMBER 2024",
		amount: "35,900",
		status: "Saved",
		pct: "+12.5%",
		vs: "vs August 2023",
		positive: true,
	},
	{
		month: "AUGUST 2024",
		amount: "45,600",
		status: "Saved",
		pct: "+12.5%",
		vs: "vs July 2023",
		positive: true,
	},
];

// ── Trend Icons ───────────────────────────────────────────────────────────────
const TrendUpIcon = ({ color }) => (
	<svg width="18" height="18" viewBox="0 0 24 24" fill="none">
		<path
			d="M3 17L9 11L13 15L21 7"
			stroke={color}
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<path
			d="M15 7H21V13"
			stroke={color}
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const TrendDownIcon = ({ color }) => (
	<svg width="18" height="18" viewBox="0 0 24 24" fill="none">
		<path
			d="M3 7L9 13L13 9L21 17"
			stroke={color}
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<path
			d="M15 17H21V11"
			stroke={color}
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const BackIcon = ({ color }) => (
	<svg width="22" height="22" viewBox="0 0 24 24" fill="none">
		<path
			d="M19 12H5M5 12L11 6M5 12L11 18"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

// ── Month Card ────────────────────────────────────────────────────────────────
const MonthCard = ({ item, theme }) => {
	const positive = item.positive;

	const cardBg = positive ? theme.colors.greenHierarchy1 : theme.colors.redFade;
	const monthColor = positive ? theme.colors.green : theme.colors.red;
	const amountColor = positive ? theme.colors.green : theme.colors.red;
	const statusColor = positive ? theme.colors.green : theme.colors.red;
	const iconColor = positive ? theme.colors.green : theme.colors.red;
	const pctBg = positive ? "transparent" : theme.colors.redSubtleBg;
	const pctBorder = positive ? "transparent" : theme.colors.red + "44";
	const vsColor = theme.colors.textSecondary;

	return (
		<div
			style={{
				backgroundColor: cardBg,
				borderRadius: 16,
				padding: "16px 18px",
				marginBottom: 10,
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				boxShadow: `0 2px 8px ${theme.colors.shadow8}`,
			}}
		>
			{/* LEFT */}
			<div>
				<p
					style={{
						fontSize: 11,
						fontWeight: 700,
						color: monthColor,
						letterSpacing: "0.08em",
						margin: "0 0 6px",
					}}
				>
					{item.month}
				</p>
				<div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
					<span
						style={{
							fontSize: 26,
							fontWeight: 800,
							color: amountColor,
							fontFamily: "'DM Serif Display', Georgia, serif",
						}}
					>
						₹ {item.amount}
					</span>
					<span style={{ fontSize: 13, fontWeight: 600, color: statusColor }}>{item.status}</span>
				</div>
			</div>

			{/* RIGHT */}
			<div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
				<div style={{ display: "flex", alignItems: "center", gap: 6 }}>
					{positive ? <TrendUpIcon color={iconColor} /> : <TrendDownIcon color={iconColor} />}
					{!positive && (
						<span
							style={{
								fontSize: 11,
								fontWeight: 700,
								color: theme.colors.red,
								backgroundColor: pctBg,
								border: `1px solid ${pctBorder}`,
								borderRadius: 6,
								padding: "2px 7px",
							}}
						>
							{item.pct}
						</span>
					)}
					{positive && (
						<span style={{ fontSize: 12, fontWeight: 700, color: iconColor }}>{item.pct}</span>
					)}
				</div>
				<span style={{ fontSize: 11, color: vsColor }}>{item.vs}</span>
			</div>
		</div>
	);
};

// ── Main Component ────────────────────────────────────────────────────────────
export default function CostSavings() {
	const { theme } = useTheme();

	return (
		<div
			{...elementProps("CostSavings_Container")}
			style={{
				minHeight: "100vh",
				backgroundColor: theme.colors.background,
				fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
			}}
		>
			{/* Header */}
			<div
				{...elementProps("CostSavings_Header")}
				style={{
					position: "sticky",
					top: 0,
					zIndex: 10,
					backgroundColor: theme.colors.background,
					borderBottom: `1px solid ${theme.colors.divider1}`,
					padding: "14px 20px",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					gap: 0,
				}}
			>
				<button
					{...elementProps("CostSavings_BackButton")}
					onClick={() => window.history.back()}
					style={{
						position: "absolute",
						left: 20,
						background: "none",
						border: "none",
						cursor: "pointer",
						padding: 0,
						display: "flex",
						alignItems: "center",
					}}
				>
					<BackIcon color={theme.colors.text} />
				</button>
				<h1
					style={{
						fontSize: 17,
						fontWeight: 700,
						color: theme.colors.text,
						margin: 0,
					}}
				>
					Cost Savings
				</h1>
			</div>

			{/* List */}
			<div style={{ padding: "16px 16px 32px" }}>
				{savingsData.map((item, i) => (
					<MonthCard key={i} item={item} theme={theme} />
				))}
			</div>
		</div>
	);
}
