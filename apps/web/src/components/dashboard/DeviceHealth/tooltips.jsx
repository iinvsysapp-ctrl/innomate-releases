import React from "react";

/* ───────────────── Tooltip primitives ───────────────── */

const now = new Date();

const monthLabel = new Date().toLocaleString("default", { month: "long", year: "numeric" });

const TooltipRow = ({ dot, label, value, valueColor, noBorder = false, palette }) => (
	<div
		style={{
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			padding: "4px 0",
			borderTop: noBorder ? "none" : `0.5px solid ${palette.divider}`,
		}}
	>
		<div
			style={{
				display: "flex",
				alignItems: "center",
				gap: 7,
			}}
		>
			{dot && (
				<span
					style={{
						width: 7,
						height: 7,
						borderRadius: "50%",
						backgroundColor: dot,
						flexShrink: 0,
					}}
				/>
			)}

			<span
				style={{
					fontSize: 11,
					color: palette.text,
				}}
			>
				{label}
			</span>
		</div>

		<span
			style={{
				fontSize: 11,
				fontWeight: 600,
				color: valueColor ?? palette.title,
				flexShrink: 0,
			}}
		>
			{value}
		</span>
	</div>
);

const TooltipBar = ({ label, pct, color, palette }) => (
	<div style={{ margin: "8px 0 4px" }}>
		<div
			style={{
				display: "flex",
				justifyContent: "space-between",
				marginBottom: 5,
			}}
		>
			<span
				style={{
					fontSize: 11,
					color: palette.text,
				}}
			>
				{label}
			</span>

			<span
				style={{
					fontSize: 11,
					fontWeight: 600,
					color: palette.title,
				}}
			>
				{pct}%
			</span>
		</div>

		<div
			style={{
				height: 5,
				background: palette.barTrack,
				borderRadius: 99,
				overflow: "hidden",
			}}
		>
			<div
				style={{
					height: "100%",
					width: `${Math.min(100, pct)}%`,
					background: color,
					borderRadius: 99,
				}}
			/>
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

const TooltipStatGrid = ({ stats, palette }) => (
	<div
		style={{
			display: "grid",
			gridTemplateColumns: "1fr 1fr",
			gap: 7,
			margin: "4px 0 10px",
		}}
	>
		{stats.map((s, i) => (
			<div
				key={i}
				style={{
					background: palette.statBg,
					borderRadius: 9,
					padding: "8px 10px",
				}}
			>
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

				<p
					style={{
						fontSize: 10,
						color: palette.mute,
						marginTop: 2,
					}}
				>
					{s.label}
				</p>
			</div>
		))}
	</div>
);

/* ───────────────── Tooltip Content ───────────────── */

export const CriticalTooltip = ({ palette, data }) => (
	<>
		<p
			style={{
				fontSize: 12,
				fontWeight: 700,
				color: palette.title,
				marginBottom: 10,
			}}
		>
			Critical Devices
		</p>

		<TooltipStatGrid
			stats={[
				{ value: String(data?.critical ?? 0), label: "Critical", color: "#D92D20" },
				{ value: String(data?.totalDevices ?? 0), label: "Total devices", color: palette.title },
			]}
			palette={palette}
		/>

		<TooltipBar
			label="Critical ratio"
			pct={data?.totalDevices ? Math.round((data.critical / data.totalDevices) * 100) : 0}
			color="#D92D20"
			palette={palette}
		/>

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

export const AttentionTooltip = ({ palette, data }) => (
	<>
		<p
			style={{
				fontSize: 12,
				fontWeight: 700,
				color: palette.title,
				marginBottom: 10,
			}}
		>
			Needs Attention — {monthLabel}
		</p>

		<TooltipRow
			noBorder
			label="Total flagged"
			value={String(data?.totalFlagged ?? 0)}
			dot="#D97706"
			palette={palette}
		/>
		<TooltipRow
			label="High current"
			value={String(data?.highCurrent ?? 0)}
			dot="#D92D20"
			palette={palette}
		/>
		<TooltipRow
			label="Low current"
			value={String(data?.lowCurrent ?? 0)}
			dot="#3B82F6"
			palette={palette}
		/>
		<TooltipRow
			label="High voltage"
			value={String(data?.highVoltage ?? 0)}
			dot="#D97706"
			palette={palette}
		/>
		<TooltipRow
			label="Low voltage"
			value={String(data?.lowVoltage ?? 0)}
			dot="#9C27B0"
			palette={palette}
		/>
		<TooltipFootnote
			text="Devices showing abnormal activity requiring manual review"
			palette={palette}
		/>
	</>
);

export const VoltageTooltip = ({ palette, data }) => (
	<>
		<p
			style={{
				fontSize: 12,
				fontWeight: 700,
				color: palette.title,
				marginBottom: 10,
			}}
		>
			Power Fluctuations — {monthLabel}
		</p>

		<TooltipStatGrid
			stats={[
				{ value: String(data?.highVoltage ?? 0), label: "High voltage", color: "#D92D20" },
				{ value: String(data?.lowVoltage ?? 0), label: "Low voltage", color: "#2B7FFF" },
				{ value: String(data?.highCurrent ?? 0), label: "High current", color: "#D97706" },
				{ value: String(data?.lowCurrent ?? 0), label: "Low current", color: "#9C27B0" },
			]}
			palette={palette}
		/>

		<TooltipFootnote
			text={`${data?.totalEvents ?? 0} total voltage & current fluctuation events logged this month across all locations`}
			palette={palette}
		/>
	</>
);

export const RuntimeTooltip = ({ palette, data }) => (
	<>
		<p
			style={{
				fontSize: 12,
				fontWeight: 700,
				color: palette.title,
				marginBottom: 10,
			}}
		>
			Runtime & Energy Alerts — {monthLabel}
		</p>

		<TooltipStatGrid
			stats={[
				{ value: String(data?.sustainedUsage ?? 0), label: "Sustained Usage", color: "#9C27B0" },
				{ value: String(data?.excessEnergy ?? 0), label: "Excess energy", color: "#D97706" },
			]}
			palette={palette}
		/>

		<TooltipRow
			noBorder
			label="Runtime threshold"
			value={data?.runtimeThreshold ?? "—"}
			palette={palette}
		/>

		<TooltipRow
			label="Est. excess energy"
			value={data?.estExcessEnergy ?? "—"}
			palette={palette}
		/>

		<TooltipFootnote
			text="Devices exceeding duty cycle limits or consuming excess energy this month"
			palette={palette}
		/>
	</>
);
