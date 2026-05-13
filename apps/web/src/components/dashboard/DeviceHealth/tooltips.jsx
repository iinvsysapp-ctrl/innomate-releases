import React from "react";

/* ───────────────── Tooltip primitives ───────────────── */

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

export const CriticalTooltip = ({ palette }) => (
	<>
		<p
			style={{
				fontSize: 12,
				fontWeight: 700,
				color: palette.title,
				marginBottom: 10,
			}}
		>
			Critical Devices — May 2026
		</p>

		<TooltipStatGrid
			stats={[
				{
					value: "234",
					label: "Total devices",
					color: palette.title,
				},
				{
					value: "4",
					label: "Critical",
					color: "#D92D20",
				},
			]}
			palette={palette}
		/>

		<TooltipBar
			label="Critical devices"
			pct={Math.round((4 / 234) * 1000) / 10}
			color="#D92D20"
			palette={palette}
		/>

		<TooltipFootnote
			text="Devices with no heartbeat for 24+ consecutive hours this month"
			palette={palette}
		/>
	</>
);

export const AttentionTooltip = ({ palette }) => (
	<>
		<p
			style={{
				fontSize: 12,
				fontWeight: 700,
				color: palette.title,
				marginBottom: 10,
			}}
		>
			Needs Attention — May 2026
		</p>

		<TooltipRow noBorder label="Total flagged" value="6" dot="#D97706" palette={palette} />

		<TooltipRow label="High current" value="2" dot="#D92D20" palette={palette} />

		<TooltipRow label="Low current" value="1" dot="#3B82F6" palette={palette} />

		<TooltipRow label="High voltage" value="2" dot="#D97706" palette={palette} />

		<TooltipRow label="Low voltage" value="1" dot="#9C27B0" palette={palette} />

		<TooltipFootnote
			text="Devices showing abnormal activity requiring manual review"
			palette={palette}
		/>
	</>
);

export const VoltageTooltip = ({ palette }) => (
	<>
		<p
			style={{
				fontSize: 12,
				fontWeight: 700,
				color: palette.title,
				marginBottom: 10,
			}}
		>
			Voltage Fluctuations — May 2026
		</p>

		<TooltipStatGrid
			stats={[
				{
					value: "18",
					label: "Total events",
					color: "#2B7FFF",
				},
				{
					value: "11",
					label: "High voltage",
					color: "#D97706",
				},
			]}
			palette={palette}
		/>

		<TooltipRow noBorder label="Low voltage events" value="7" dot="#3B82F6" palette={palette} />

		<TooltipFootnote
			text="Voltage instability occurences logged across all locations"
			palette={palette}
		/>
	</>
);

export const RuntimeTooltip = ({ palette }) => (
	<>
		<p
			style={{
				fontSize: 12,
				fontWeight: 700,
				color: palette.title,
				marginBottom: 10,
			}}
		>
			Runtime & Energy Alerts — May 2026
		</p>

		<TooltipStatGrid
			stats={[
				{
					value: "2",
					label: "Sustained Usage",
					color: "#9C27B0",
				},
				{
					value: "3",
					label: "Excess energy",
					color: "#D97706",
				},
			]}
			palette={palette}
		/>

		<TooltipRow noBorder label="Runtime threshold" value="7 days" palette={palette} />

		<TooltipRow label="Est. excess energy" value="48 kWh" palette={palette} />

		<TooltipFootnote
			text="Devices exceeding duty cycle limits or consuming excess energy this month"
			palette={palette}
		/>
	</>
);
