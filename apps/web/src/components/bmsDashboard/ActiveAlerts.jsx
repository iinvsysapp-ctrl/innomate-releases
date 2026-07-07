import React from "react";
import { useTheme, elementProps } from "@packages/shared";
import { FONT } from "../../config/fontConfig";

const AlertItem = ({ color, bg, title, time }) => {
	const { theme } = useTheme();

	return (
		<div
			{...elementProps("AlertItem_Container")}
			className="p-4 rounded-2xl"
			style={{
				backgroundColor: bg,
			}}
		>
			{/* Title */}
			<div
				style={{
					fontSize: FONT.SECONDARY,
					color: color,
					fontWeight: 600,
					letterSpacing: "0.5px",
				}}
			>
				{title}
			</div>

			{/* Time */}
			<div
				style={{
					fontSize: FONT.BASE,
					color: theme.colors.textPrimary,
					fontWeight: 700,
					marginTop: 4,
				}}
			>
				{time}
			</div>

			{/* Sub text */}
			<div
				style={{
					fontSize: FONT.SMALL,
					color: theme.colors.textSecondary,
					marginTop: 4,
				}}
			>
				Status update
			</div>
		</div>
	);
};

const ActiveAlerts = () => {
	const { theme } = useTheme();

	return (
		<div
			{...elementProps("ActiveAlerts_Container")}
			className="rounded-2xl p-5"
			style={{
				backgroundColor: theme.colors.card1,
			}}
		>
			{/* Header */}
			<div className="flex items-center justify-between mb-4">
				<div>
					<h2
						style={{
							color: theme.colors.textPrimary,
							fontSize: FONT.LARGE,
							fontWeight: 700,
						}}
					>
						Active Alerts
					</h2>
				</div>

				<span
					style={{
						fontSize: FONT.SECONDARY,
						color: theme.colors.primaryBrand,
						cursor: "pointer",
					}}
				>
					View More
				</span>
			</div>

			{/* Alerts */}
			<div className="space-y-3">
				<AlertItem
					color={theme.colors.green}
					bg={theme.colors.greenLight}
					title="AC unit offline — Apt 3"
					time="09:14 AM · Today"
				/>

				<AlertItem
					color={theme.colors.red}
					bg={theme.colors.redVeryLight}
					title="High energy spike — Apt 1"
					time="08:52 AM · Today"
				/>

				<AlertItem
					color={theme.colors.green}
					bg={theme.colors.greenLight}
					title="Energy report generated"
					time="Yesterday · 11:58 PM"
				/>
			</div>
		</div>
	);
};

export default ActiveAlerts;
