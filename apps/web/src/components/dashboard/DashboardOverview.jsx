// components/dashboard/DashboardOverview/DashboardOverview.jsx
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import {
	ConnectivityIcon,
	MoneyIcon,
	EnergyIcon,
	PowerOffIcon,
	PowerOnIcon,
	TotalDeviceIcon,
	elementProps,
	TrendUpIcon,
	TrendDownIcon,
	ShieldAlertIcon,
	InfoIcon,
} from "@packages/shared";
import useTooltipState from "../../hooks/useTooltipState";
import RefreshIndicator from "./RefreshIndicator";
import InfoButton from "./DeviceHealth/InfoButton";

// ─── Palette + Tooltip primitives ──────────────────────────────────────────
const getTooltipPalette = (theme) => {
	const isDark = theme.mode === "dark";
	return {
		bg: isDark ? "#0E0E10" : "#FFFFFF",
		border: isDark ? "rgba(255,255,255,0.08)" : theme.colors.divider1,
		title: isDark ? "#FFFFFF" : theme.colors.textPrimary,
		text: isDark ? "rgba(255,255,255,0.55)" : theme.colors.textSecondary,
		mute: isDark ? "rgba(255,255,255,0.4)" : theme.colors.textSecondary,
		divider: isDark ? "rgba(255,255,255,0.08)" : theme.colors.divider1,
		caret: isDark ? "#0E0E10" : "#FFFFFF",
		statBg: isDark ? "rgba(255,255,255,0.06)" : theme.colors.cardActive,
		barTrack: isDark ? "rgba(255,255,255,0.1)" : theme.colors.cardPassive,
		footnote: isDark ? "rgba(255,255,255,0.38)" : theme.colors.textSecondary,
		shadow: isDark
			? "0 12px 40px rgba(0,0,0,0.45), 0 2px 8px rgba(0,0,0,0.25)"
			: "0 12px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)",
	};
};

const TooltipHeader = ({ iconBg, iconColor, IconComponent, title, palette }) => (
	<div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 11 }}>
		<div
			style={{
				width: 28,
				height: 28,
				borderRadius: 8,
				backgroundColor: iconBg,
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				flexShrink: 0,
			}}
		>
			<IconComponent height={14} color={iconColor} />
		</div>
		<span
			style={{ fontSize: 12, fontWeight: 600, color: palette.title, letterSpacing: "0.1px" }}
		>
			{title}
		</span>
	</div>
);

const TooltipRow = ({ dot, label, value, valueColor, noBorder = false, palette }) => (
	<div
		style={{
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			padding: "4.5px 0",
			borderTop: noBorder ? "none" : `0.5px solid ${palette.divider}`,
		}}
	>
		<div style={{ display: "flex", alignItems: "center", gap: 7 }}>
			{dot && (
				<span
					style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: dot, flexShrink: 0 }}
				/>
			)}
			<span style={{ fontSize: 11, color: palette.text }}>{label}</span>
		</div>
		<span
			style={{ fontSize: 11, fontWeight: 600, color: valueColor ?? palette.title, flexShrink: 0 }}
		>
			{value}
		</span>
	</div>
);

const TooltipStatGrid = ({ stats, palette }) => (
	<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7, margin: "4px 0 8px" }}>
		{stats.map((s, i) => (
			<div key={i} style={{ background: palette.statBg, borderRadius: 9, padding: "8px 10px" }}>
				<p
					style={{
						fontSize: 16,
						fontWeight: 700,
						color: s.color ?? palette.title,
						letterSpacing: "-0.5px",
					}}
				>
					{s.value}
				</p>
				<p style={{ fontSize: 10, color: palette.mute, marginTop: 2 }}>{s.label}</p>
			</div>
		))}
	</div>
);

const TooltipBar = ({ label, pct, color, palette }) => (
	<div style={{ margin: "8px 0 4px" }}>
		<div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
			<span style={{ fontSize: 11, color: palette.text }}>{label}</span>
			<span style={{ fontSize: 11, fontWeight: 600, color: palette.title }}>{pct}%</span>
		</div>
		<div
			style={{ height: 5, background: palette.barTrack, borderRadius: 99, overflow: "hidden" }}
		>
			<div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 99 }} />
		</div>
	</div>
);

const TooltipFootnote = ({ text, palette }) => (
	<p
		style={{
			fontSize: 10.5,
			color: palette.footnote,
			lineHeight: 1.5,
			marginTop: 9,
			paddingTop: 8,
			borderTop: `0.5px solid ${palette.divider}`,
		}}
	>
		{text}
	</p>
);

const TooltipShell = ({ visible, palette, children }) => {
	if (!visible) return null;
	return (
		<div
			style={{
				position: "absolute",
				bottom: "calc(100% + 12px)",
				left: "50%",
				transform: "translateX(-50%)",
				zIndex: 100,
				width: "min(236px, calc(100vw - 32px))",
				backgroundColor: palette.bg,
				border: `0.5px solid ${palette.border}`,
				borderRadius: 14,
				padding: "13px 14px",
				boxShadow: palette.shadow,
				pointerEvents: "none",
				transition: "opacity 0.15s ease",
			}}
		>
			<div
				style={{
					position: "absolute",
					top: "100%",
					left: "50%",
					transform: "translateX(-50%)",
					width: 0,
					height: 0,
					borderLeft: "7px solid transparent",
					borderRight: "7px solid transparent",
					borderTop: `7px solid ${palette.caret}`,
				}}
			/>
			{children}
		</div>
	);
};

const TotalDevicesTooltipContent = ({ palette, data }) => {
	const total = data?.totalDevices ?? 0;
	const appliances = data?.totalAppliances ?? 0;
	return (
		<>
			<TooltipHeader
				iconBg="rgba(201,163,95,0.2)"
				iconColor="#C9A35F"
				IconComponent={TotalDeviceIcon}
				title="Device overview"
				palette={palette}
			/>
			<TooltipRow
				noBorder
				label="Total devices"
				value={String(total)}
				dot="#A3C4F3"
				palette={palette}
			/>
			<TooltipRow
				label="Total appliances"
				value={String(appliances)}
				dot="#C9A35F"
				palette={palette}
			/>
			<TooltipFootnote text="Data refreshed every 30 sec" palette={palette} />
		</>
	);
};

const PowerOnTooltipContent = ({ palette, data }) => {
	const total = data?.totalAppliances ?? 0;
	const on = data?.poweredOn ?? 0;
	const off = data?.poweredOff ?? 0;
	const onPct = data?.percentages?.on ?? 0;

	return (
		<>
			<TooltipHeader
				iconBg="rgba(76,175,80,0.18)"
				iconColor="#4CAF50"
				IconComponent={PowerOnIcon}
				title={`Power state — ${total} appliances`}
				palette={palette}
			/>
			<TooltipStatGrid
				stats={[
					{ value: String(on), label: "Powered ON", color: "#4CAF50" },
					{ value: String(off), label: "Powered OFF", color: "#D97706" },
				]}
				palette={palette}
			/>
			<TooltipBar label="ON ratio" pct={onPct} color="#4CAF50" palette={palette} />
			<TooltipFootnote
				text={`${on} out of ${total} total appliances are currently active`}
				palette={palette}
			/>
		</>
	);
};

const PowerOffTooltipContent = ({ palette, data }) => {
	const total = data?.totalAppliances ?? 0;
	const on = data?.poweredOn ?? 0;
	const off = data?.poweredOff ?? 0;
	const offPct = data?.percentages?.off ?? 0;
	return (
		<>
			<TooltipHeader
				iconBg="rgba(217,119,6,0.18)"
				iconColor="#D97706"
				IconComponent={PowerOffIcon}
				title={`Power state — ${total} appliances`}
				palette={palette}
			/>
			<TooltipStatGrid
				stats={[
					{ value: String(off), label: "Powered OFF", color: "#D97706" },
					{ value: String(on), label: "Powered ON", color: "#4CAF50" },
				]}
				palette={palette}
			/>
			<TooltipBar label="OFF ratio" pct={offPct} color="#D97706" palette={palette} />
			<TooltipFootnote
				text={`${off} out of ${total} total appliances are currently switched off`}
				palette={palette}
			/>
		</>
	);
};

const CriticalTooltipContent = ({ palette, data }) => {
	const critical = data?.critical ?? 0;
	const total = data?.totalDevices ?? 0;
	const criticalPct = total > 0 ? Math.round((critical / total) * 100) : 0;
	return (
		<>
			<TooltipHeader
				iconBg="rgba(217,45,32,0.18)"
				iconColor="#D92D20"
				IconComponent={ShieldAlertIcon}
				title="Critical Devices"
				palette={palette}
			/>
			<TooltipStatGrid
				stats={[
					{ value: String(critical), label: "Critical", color: "#D92D20" },
					{ value: String(total), label: "Total devices", color: palette.title },
				]}
				palette={palette}
			/>
			<TooltipBar label="Critical ratio" pct={criticalPct} color="#D92D20" palette={palette} />
			<TooltipRow
				noBorder
				label="Status"
				value="Not connected for 24+ hrs"
				dot="#D92D20"
				valueColor="#D92D20"
				palette={palette}
			/>
			<TooltipFootnote
				text="A device becomes critical when it hasn't connected to the server for more than 24 hours. The device may be switched off, not connected to the internet, or need to be checked."
				palette={palette}
			/>
		</>
	);
};

const EnergyConsumedTooltipContent = ({ palette, data }) => {
	const thisMonth = data?.thisMonth ?? 0;
	const lastMonth = data?.lastMonth ?? 0;
	const change = data?.changePct;
	const dir = data?.direction;
	const unit = data?.unit === "Units" ? "kWh" : (data?.unit ?? "");

	const delta = Math.abs(Math.round((lastMonth - thisMonth) * 100) / 100);

	return (
		<>
			<TooltipHeader
				iconBg="rgba(76,175,80,0.18)"
				iconColor="#4CAF50"
				IconComponent={EnergyIcon}
				title="Energy breakdown"
				palette={palette}
			/>
			<TooltipStatGrid
				stats={[
					{ value: String(thisMonth), label: `This month (${unit})`, color: "#4CAF50" },
					{ value: String(lastMonth), label: `Last month (${unit})`, color: palette.mute },
				]}
				palette={palette}
			/>
			<TooltipRow
				noBorder
				label="Daily avg"
				value={`${data?.dailyAvg ?? 0} ${unit}`}
				palette={palette}
			/>
			<TooltipRow
				label="Peak day"
				value={`${data?.peak ?? 0} ${unit}`}
				dot="#D97706"
				palette={palette}
			/>
			<TooltipFootnote
				text={
					change == null
						? "No prior month data to compare"
						: dir === "down"
							? `↓ ${delta} ${unit} saved vs last month (${change}%)`
							: dir === "up"
								? `↑ ${delta} ${unit} more than last month (${change}%)`
								: "Same as last month"
				}
				palette={palette}
			/>
		</>
	);
};

const EnergyCostTooltipContent = ({ palette, data }) => {
	const thisMonth = data?.energyCost ?? 0;
	const lastMonth = data?.energyCostLastMonth ?? 0;
	const dailyAvg = thisMonth ? Math.round(thisMonth / 30) : 0;
	const diff = thisMonth - lastMonth;
	const footnote =
		thisMonth > 0 && lastMonth > 0
			? `Your bill is ₹${Math.abs(diff).toLocaleString("en-IN")} ${diff < 0 ? "lower" : "higher"} than last month`
			: thisMonth > 0
				? "No previous month to compare — this is your first recorded billing period"
				: "No billing data recorded for this period yet";
	return (
		<>
			<TooltipHeader
				iconBg="rgba(201,146,42,0.18)"
				iconColor="#C8922A"
				IconComponent={MoneyIcon}
				title="Cost breakdown"
				palette={palette}
			/>
			<TooltipStatGrid
				stats={[
					{ value: `₹${thisMonth.toLocaleString("en-IN")}`, label: "This month", color: "#C8922A" },
					{
						value: lastMonth > 0 ? `₹${lastMonth.toLocaleString("en-IN")}` : "—",
						label: "Last month",
						color: palette.mute,
					},
				]}
				palette={palette}
			/>
			<TooltipRow
				noBorder
				label="Daily avg"
				value={dailyAvg > 0 ? `₹${dailyAvg}` : "—"}
				palette={palette}
			/>
			<TooltipFootnote text={footnote} palette={palette} />
		</>
	);
};
const ConnectivityTooltipContent = ({ palette, data }) => {
	const connected = data?.connected ?? 0;
	const notConnected = data?.notConnected ?? 0;
	const total = data?.totalDevices ?? 0;
	const uptime = data?.percentages?.connectivity ?? 0;
	return (
		<>
			<TooltipHeader
				iconBg="rgba(76,175,80,0.18)"
				iconColor="#4CAF50"
				IconComponent={ConnectivityIcon}
				title={`Server connectivity — ${total} devices`}
				palette={palette}
			/>
			<TooltipStatGrid
				stats={[
					{ value: String(connected), label: "Connected", color: "#4CAF50" },
					{ value: String(notConnected), label: "Not connected", color: "#D92D20" },
				]}
				palette={palette}
			/>
			<TooltipBar label="Uptime rate" pct={uptime} color="#4CAF50" palette={palette} />
			<TooltipFootnote
				text={`${connected} devices are actively connected to the server right now`}
				palette={palette}
			/>
		</>
	);
};
// ─── Shadows + MiniBars ─────────────────────────────────────────────────────
const CARD_SHADOW =
	"0 2px 8px rgba(160,110,30,0.08), 0 8px 32px rgba(160,110,30,0.10), inset 0 1px 0 rgba(255,255,255,0.7)";
const CARD_SHADOW_HOVER =
	"0 4px 12px rgba(160,110,30,0.12), 0 16px 48px rgba(160,110,30,0.15), inset 0 1px 0 rgba(255,255,255,0.7)";
const CARD_SHADOW_DARK =
	"0 2px 12px rgba(0,0,0,0.35), 0 8px 32px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.04)";
const CARD_SHADOW_DARK_HOVER = "0 4px 12px rgba(0,0,0,0.45), 0 16px 48px rgba(0,0,0,0.3)";

const MiniBars = ({ isDark }) => {
	const heights = [10, 16, 12, 20, 14, 24, 18];
	return (
		<div className="flex items-end gap-[3px]">
			{heights.map((h, i) => (
				<div
					key={i}
					style={{
						width: 5,
						height: h,
						borderRadius: "3px 3px 0 0",
						background: isDark
							? "linear-gradient(180deg, rgba(200,146,42,0.6), rgba(232,184,75,0.4))"
							: "linear-gradient(180deg, #C8922A, #E8B84B)",
						opacity: 0.4 + i * 0.07,
					}}
				/>
			))}
		</div>
	);
};

// ─── TotalDevicesCard (FIXED) ───────────────────────────────────────────────
const TotalDevicesCard = ({ theme, palette, data }) => {
	const tooltip = useTooltipState();
	const isDark = theme.mode === "dark";

	return (
		<div
			ref={tooltip.ref}
			className="rounded-2xl flex flex-col justify-between relative"
			style={{
				background: theme.colors.primaryGradientLight,
				border: `1px solid ${isDark ? "rgba(201,163,95,0.18)" : "rgba(201,163,95,0.35)"}`,
				minHeight: 172,
				boxShadow: tooltip.visible
					? isDark
						? CARD_SHADOW_DARK_HOVER
						: CARD_SHADOW_HOVER
					: isDark
						? CARD_SHADOW_DARK
						: CARD_SHADOW,
				transform: tooltip.visible ? "translateY(-3px)" : "translateY(0)",
				transition: "box-shadow 0.22s ease, transform 0.22s ease",
				cursor: "default",
				overflow: "visible",
			}}
			{...tooltip.bind}
			{...elementProps("DashboardOverview_TotalDevices")}
		>
			<TooltipShell visible={tooltip.visible} palette={palette}>
				<TotalDevicesTooltipContent palette={palette} data={data} />
			</TooltipShell>

			<div
				className="relative rounded-2xl overflow-hidden p-5 flex flex-col justify-between flex-1"
				style={{ minHeight: "inherit" }}
			>
				{/* Dot grid */}
				<div
					className="absolute inset-0 pointer-events-none"
					style={{
						backgroundImage: `radial-gradient(circle, ${isDark ? "rgba(180,130,40,0.09)" : "rgba(180,130,40,0.18)"} 1px, transparent 1px)`,
						backgroundSize: "18px 18px",
						WebkitMaskImage: "radial-gradient(ellipse at 70% 30%, black 0%, transparent 65%)",
						maskImage: "radial-gradient(ellipse at 70% 30%, black 0%, transparent 65%)",
					}}
				/>
				{/* Animated live orb + rings */}
				<style>{`
  @keyframes orb-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.7; transform: scale(1.08); }
  }
  @keyframes ring-expand {
    0%   { transform: scale(0.92); opacity: 0.6; }
    100% { transform: scale(1.18); opacity: 0; }
  }
`}</style>

				{/* Pulsing orb */}
				<div
					className="absolute pointer-events-none rounded-full"
					style={{
						top: -32,
						right: -32,
						width: 130,
						height: 130,
						background: isDark
							? "radial-gradient(circle at 40% 40%, rgba(180,130,40,0.3) 0%, rgba(140,100,30,0.12) 50%, transparent 70%)"
							: "radial-gradient(circle at 40% 40%, rgba(232,184,75,0.55) 0%, rgba(201,146,42,0.22) 50%, transparent 70%)",
						animation: "orb-pulse 2.8s ease-in-out infinite",
						transformOrigin: "center center",
					}}
				/>

				{/* Expanding ring 1 */}
				<div
					className="absolute pointer-events-none rounded-full"
					style={{
						top: -18,
						right: -18,
						width: 100,
						height: 100,
						border: `1.5px solid ${isDark ? "rgba(201,146,42,0.18)" : "rgba(201,146,42,0.32)"}`,
						animation: "ring-expand 2.8s ease-out infinite",
						transformOrigin: "center center",
					}}
				/>

				{/* Expanding ring 2 — offset by half cycle */}
				<div
					className="absolute pointer-events-none rounded-full"
					style={{
						top: -34,
						right: -34,
						width: 132,
						height: 132,
						border: `1px solid ${isDark ? "rgba(201,146,42,0.1)" : "rgba(201,146,42,0.18)"}`,
						animation: "ring-expand 2.8s ease-out infinite",
						animationDelay: "1.4s",
						transformOrigin: "center center",
					}}
				/>

				{/* Top row: label + InfoButton on left, live badge + icon on right */}
				<div className="flex items-start justify-between relative z-10 gap-2">
					<div className="flex items-center gap-1.5 min-w-0">
						<p
							className="font-semibold"
							style={{
								fontSize: 13,
								color: isDark ? "rgba(201,163,95,0.75)" : "#7C5A1E",
								letterSpacing: "0.01em",
							}}
						>
							Total Devices
						</p>
						<InfoButton onClick={tooltip.toggleTap} theme={theme} />
					</div>
					<div className="flex items-center gap-2 flex-shrink-0">
						<div
							className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
							style={{
								background: isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.75)",
								border: `1px solid ${isDark ? "rgba(201,163,95,0.15)" : "rgba(201,163,95,0.3)"}`,
								boxShadow: isDark
									? "0 2px 8px rgba(0,0,0,0.25)"
									: "0 2px 8px rgba(160,110,30,0.1), inset 0 1px 0 rgba(255,255,255,0.9)",
							}}
						>
							<TotalDeviceIcon height={20} color={theme.colors.primaryBrand} />
						</div>
					</div>
				</div>

				{/* Big number */}
				<div className="flex items-baseline gap-1.5 relative z-10" style={{ marginTop: 10 }}>
					<p
						className="font-bold leading-none"
						style={{
							fontSize: 52,
							color: isDark ? "#F0D898" : "#3D2A00",
							letterSpacing: "-2.5px",
							fontVariantNumeric: "tabular-nums",
						}}
					>
						{data ? data.totalDevices : "--"}
					</p>
					<span
						style={{
							fontSize: 13,
							color: isDark ? "rgba(201,163,95,0.6)" : "#A07830",
							fontWeight: 500,
							marginBottom: 4,
						}}
					>
						{data && data.totalDevices === 1 ? "device" : "devices"}
					</span>
				</div>

				{/* Divider */}
				<div
					className="relative z-10"
					style={{
						height: 1,
						margin: "12px 0 10px",
						background: isDark
							? "linear-gradient(90deg, rgba(201,146,42,0.15) 0%, transparent 100%)"
							: "linear-gradient(90deg, rgba(201,146,42,0.25) 0%, transparent 100%)",
					}}
				/>

				{/* Bottom row */}
				<div className="flex items-center justify-between relative z-10">
					<div>
						<span
							className="font-bold"
							style={{ fontSize: 18, color: isDark ? "#F0D898" : "#3D2A00", letterSpacing: "-0.5px" }}
						>
							{data ? data.totalAppliances : "--"}
						</span>
						<span
							className="ml-1.5 text-[11px] font-medium"
							style={{ color: isDark ? "rgba(201,163,95,0.55)" : "#A07830" }}
						>
							{data && data.totalAppliances === 1 ? "appliance" : "appliances"} across all locations
						</span>
					</div>
					<MiniBars isDark={isDark} />
				</div>
			</div>
		</div>
	);
};

// ─── Color sets + ChangeBadge ───────────────────────────────────────────────
const getColorSet = (token, theme) => {
	switch (token) {
		case "green":
			return { icon: theme.colors.green, bg: theme.colors.greenHierarchy1 };
		case "red":
			return { icon: theme.colors.red, bg: theme.colors.redSubtleBg };
		case "amber":
			return { icon: theme.colors.primaryBrand, bg: theme.colors.primaryLight };
		case "blue":
			return { icon: theme.colors.blueIcon, bg: theme.colors.blueVeryLight };
		case "purple":
			return { icon: theme.colors.purple, bg: "#F3E8FF" };
		case "yellow":
			return { icon: "#D97706", bg: theme.colors.primaryLight };
		default:
			return { icon: theme.colors.textSecondary, bg: theme.colors.cardPassive };
	}
};

const ChangeBadge = ({ isUp, changeText, theme }) => (
	<span
		className="inline-flex items-center gap-1 font-semibold rounded-full flex-shrink-0"
		style={{
			fontSize: 11,
			padding: "3px 8px",
			backgroundColor: isUp ? theme.colors.greenHierarchy1 : theme.colors.redSubtleBg,
			color: isUp ? theme.colors.green : theme.colors.red,
			lineHeight: 1.4,
		}}
	>
		{isUp ? (
			<TrendUpIcon height={8} color={theme.colors.green} />
		) : (
			<TrendDownIcon height={11} color={theme.colors.red} />
		)}
		{changeText}
	</span>
);

// ─── StatCard ───────────────────────────────────────────────────────────────
const StatCard = ({ chip, theme, palette, data }) => {
	const tooltip = useTooltipState();
	const isDark = theme.mode === "dark";
	const c = getColorSet(chip.colorToken, theme);

	return (
		<div
			ref={tooltip.ref}
			className="rounded-2xl p-4 sm:p-5 flex flex-col justify-between cursor-default"
			style={{
				backgroundColor: theme.colors.card1,
				height: 152,
				boxShadow: tooltip.visible
					? isDark
						? CARD_SHADOW_DARK_HOVER
						: CARD_SHADOW_HOVER
					: isDark
						? CARD_SHADOW_DARK
						: CARD_SHADOW,
				transform: tooltip.visible ? "translateY(-2px)" : "translateY(0)",
				transition: "box-shadow 0.2s ease, transform 0.2s ease",
				position: "relative",
				overflow: "visible",
			}}
			{...tooltip.bind}
			{...elementProps(`StatCard_${chip.label}`)}
		>
			<TooltipShell visible={tooltip.visible} palette={palette}>
				<chip.TooltipContent palette={palette} data={data} />
			</TooltipShell>

			<div className="flex items-start justify-between gap-2">
				<div className="min-w-0 flex-1">
					<div className="flex items-center gap-1.5">
						<p
							className="font-semibold leading-tight"
							style={{ fontSize: FONT.SECONDARY, color: theme.colors.textSecondary }}
						>
							{chip.label}
						</p>

						<InfoButton onClick={tooltip.toggleTap} theme={theme} />
					</div>
					<p
						className="font-bold leading-tight mt-1"
						style={{
							fontSize: FONT.SUBTITLE,
							color: theme.colors.textPrimary,
							letterSpacing: "-0.5px",
						}}
					>
						{chip.value}
					</p>
				</div>
				<div
					className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
					style={{ backgroundColor: c.bg, boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}
				>
					<chip.Icon height={18} color={c.icon} />
				</div>
			</div>

			<div className="flex items-center gap-1.5 overflow-hidden">
				<ChangeBadge isUp={chip.isUp} changeText={chip.changeText} theme={theme} />
				<span
					className="font-medium truncate"
					style={{ fontSize: 11, color: theme.colors.textSecondary, lineHeight: 1.3, minWidth: 0 }}
				>
					{chip.contextText}
				</span>
			</div>
		</div>
	);
};

const buildChips = (overview, energy, costSavings) => {
	const d = overview ?? {};
	const fmt = (v) => (v === null || v === undefined ? "--" : v);
	const pct = (v) => (v === null || v === undefined ? "--" : `${v}%`);

	const energyUnit = energy?.unit === "Units" ? "kWh" : (energy?.unit ?? "");
	const energyImprovement = energy?.direction === "down";

	// Derive energy cost from the cost savings data (most recent month first after sort)
	const costMonths = Array.isArray(costSavings)
		? costSavings.filter((m) => (m.amount_raw ?? 0) > 0)
		: [];
	const latestCost = costMonths[0]; // newest month (sorted desc by our earlier fix)
	const prevCost = costMonths[1];
	const costValue = latestCost ? (latestCost.amount_raw ?? 0) : (d.energyCost ?? 0);
	const prevCostVal = prevCost ? (prevCost.amount_raw ?? 0) : (d.energyCostLastMonth ?? 0);
	const costIsDown = costValue < prevCostVal && prevCostVal > 0;
	const costPct =
		prevCostVal > 0
			? `${Math.abs(((costValue - prevCostVal) / prevCostVal) * 100).toFixed(1)}%`
			: "—";
	const costFmt =
		costValue > 0
			? `₹ ${costValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
			: "--";

	return [
		{
			label: "Powered ON Appliances",
			value: fmt(d.poweredOn),
			Icon: PowerOnIcon,
			colorToken: "green",
			isUp: true,
			changeText: pct(d.percentages?.on),
			contextText: "of total appliances",
			TooltipContent: PowerOnTooltipContent,
			tooltipData: d, // ← overview
		},
		{
			label: "Powered OFF Appliances",
			value: fmt(d.poweredOff),
			Icon: PowerOffIcon,
			colorToken: "yellow",
			isUp: false,
			changeText: pct(d.percentages?.off),
			contextText: "of total appliances",
			TooltipContent: PowerOffTooltipContent,
			tooltipData: d,
		},
		{
			label: "Critical Devices",
			value: fmt(d.critical),
			Icon: ShieldAlertIcon,
			colorToken: "red",
			isUp: true,
			changeText: pct(d.percentages?.critical),
			contextText: "of total devices",
			TooltipContent: CriticalTooltipContent,
			tooltipData: d,
		},
		{
			label: "Energy Consumed",
			value: energy?.thisMonth != null ? `${energy.thisMonth} ${energyUnit}` : "--",
			Icon: EnergyIcon,
			colorToken: "green",
			isUp: energyImprovement,
			changeText: energy?.changePct != null ? `${energy.changePct}%` : "—",
			contextText:
				energy?.direction === "flat"
					? "no change vs last month"
					: energy?.direction === "down"
						? "less than last month"
						: energy?.direction === "up"
							? "more than last month"
							: "",
			TooltipContent: EnergyConsumedTooltipContent,
			tooltipData: energy, // ← energy
		},
		{
			label: "Energy Cost",
			value: costFmt,
			Icon: MoneyIcon,
			colorToken: "amber",
			isUp: costIsDown,
			changeText: costPct,
			contextText: costIsDown
				? "less than last month"
				: prevCostVal > 0
					? "more than last month"
					: "this month",
			TooltipContent: EnergyCostTooltipContent,
			tooltipData: { ...d, energyCost: costValue, energyCostLastMonth: prevCostVal },
		},
		{
			label: "Connectivity",
			value: fmt(d.connected),
			Icon: ConnectivityIcon,
			colorToken: "green",
			isUp: true,
			changeText: pct(d.percentages?.connectivity),
			contextText: "connected to server",
			TooltipContent: ConnectivityTooltipContent,
			tooltipData: d,
		},
	];
};

// ─── Skeleton ───────────────────────────────────────────────────────────────
const OverviewSkeleton = ({ theme }) => {
	const isDark = theme.mode === "dark";
	// Amber / gold brand-toned shimmer (matches the gold dashboard cards)
	const base = isDark ? "#2B2415" : "#ECDCB8";
	const shine = isDark ? "#3C3320" : "#F8EFD6";
	const sk = (w = "100%", h = 14, r = 7) => (
		<div
			style={{
				width: w,
				height: h,
				borderRadius: r,
				background: `linear-gradient(90deg,${base} 25%,${shine} 50%,${base} 75%)`,
				backgroundSize: "200% 100%",
				animation: "skOvPulse 1.5s ease-in-out infinite",
			}}
		/>
	);
	return (
		<>
			<style>{`@keyframes skOvPulse{0%,100%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
			<div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4">
				{/* TotalDevicesCard skeleton — mirrors actual card structure */}
				<div
					className="rounded-2xl p-5 flex flex-col justify-between"
					style={{ minHeight: 172, backgroundColor: theme.colors.card1 }}
				>
					{/* Top row: label + icon box */}
					<div
						style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}
					>
						{sk("55%", 13)}
						{sk(40, 40, 10)}
					</div>
					{/* Big number */}
					<div style={{ marginTop: 10 }}>{sk("45%", 52, 10)}</div>
					{/* Divider + bottom row */}
					<div>
						<div style={{ height: 1, margin: "12px 0 10px", background: base }} />
						{sk("72%", 14)}
					</div>
				</div>
				{/* StatCards skeleton */}
				<div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
					{Array.from({ length: 6 }).map((_, i) => (
						<div
							key={i}
							className="rounded-2xl p-4 sm:p-5"
							style={{
								height: 152,
								backgroundColor: theme.colors.card1,
								display: "flex",
								flexDirection: "column",
								justifyContent: "space-between",
							}}
						>
							<div
								style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}
							>
								<div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
									{sk("55%", 10)}
									{sk("45%", 22, 6)}
								</div>
								{sk(40, 40, 12)}
							</div>
							{sk("70%", 10)}
						</div>
					))}
				</div>
			</div>
		</>
	);
};

// ─── Root ───────────────────────────────────────────────────────────────────
const DashboardOverview = ({ data, loading, refreshing, lastUpdated, onRefresh, error }) => {
	const { theme } = useTheme();
	const palette = getTooltipPalette(theme);

	const overview = data?.overview;
	const energy = data?.energy;
	const costSavings = data?.costSavings;

	const chips = buildChips(overview, energy, costSavings);

	return (
		<div className="mb-4" {...elementProps("DashboardOverview_Container")}>
			<div className="flex items-center justify-between mb-3">
				<h1 className="font-bold" style={{ fontSize: FONT.LARGE }}>
					Dashboard Overview
				</h1>
				<RefreshIndicator
					onRefresh={onRefresh}
					refreshing={refreshing}
					lastUpdated={lastUpdated}
					intervalMs={300000}
				/>
			</div>

			{loading ? (
				<OverviewSkeleton theme={theme} />
			) : (
				<div
					className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4"
					style={{ overflow: "visible" }}
				>
					<TotalDevicesCard theme={theme} palette={palette} data={overview} />
					<div
						className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 sm:gap-4"
						style={{ overflow: "visible" }}
					>
						{chips.map((chip) => (
							<StatCard
								key={chip.label}
								chip={chip}
								theme={theme}
								palette={palette}
								data={chip.tooltipData}
							/>
						))}
					</div>
				</div>
			)}
		</div>
	);
};

export default DashboardOverview;
