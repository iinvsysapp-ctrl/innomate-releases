// components/dashboard/DeviceMonitoring/components/DeviceTable.jsx

import React from "react";
import { useTheme, WaveIcon } from "@packages/shared";
import { FONT } from "../../../config/fontConfig";

const GRID_COLS = "2fr 2.5fr 1.3fr 1.3fr";

const TABLE_HEADERS = ["Appliance", "Location", "Energy", "Runtime"];

const DeviceTable = ({ devices }) => {
	const { theme } = useTheme();

	return (
		<div className="w-full overflow-x-auto">
			<div
				className="grid rounded-xl px-4 py-2.5 mb-2"
				style={{
					gridTemplateColumns: GRID_COLS,
					backgroundColor: theme.colors.background,
				}}
			>
				{TABLE_HEADERS.map((h) => (
					<span
						key={h}
						className="font-bold"
						style={{
							fontSize: FONT.SMALL,
							color: theme.colors.textSecondary,
						}}
					>
						{h}
					</span>
				))}
			</div>
			{/* Rows */}
			{devices.map((device, i) => {
				const { id, switch_id, name, device_name, energy, runtime, location } = device;
				const locStr = location.join(" > ");

				return (
					<div
						key={switch_id != null ? `${id}-${switch_id}` : `${id}-${i}`}
						className={`grid items-center px-4 py-3 rounded-[10px] ${
							i < devices.length - 1 ? "mb-1" : ""
						}`}
						style={{
							gridTemplateColumns: GRID_COLS,
							backgroundColor: theme.colors.card5,
						}}
					>
						{/* Appliance */}
						<div className="flex items-center gap-2">
							<div
								className="rounded-full flex items-center justify-center shrink-0"
								style={{
									width: 30,
									height: 30,
									backgroundColor: theme.colors.greenHierarchy1,
								}}
							>
								<WaveIcon color={theme.colors.green} />
							</div>
							<div>
								<div
									style={{
										fontSize: 12,
										fontWeight: 600,
										color: theme.colors.text,
									}}
								>
									{name}
								</div>
								<div
									style={{
										fontSize: 10,
										color: theme.colors.textSecondary,
									}}
								>
									{device_name}
								</div>
							</div>
						</div>

						{/* Location */}
						<span
							style={{
								fontSize: 11,
								color: theme.colors.textSecondary,
							}}
						>
							{locStr}
						</span>

						{/* Energy */}
						<span
							style={{
								fontSize: 12,
								fontWeight: 600,
								color: theme.colors.text,
							}}
						>
							{energy !== null && energy !== undefined ? `${energy} kWh` : "—"}
						</span>

						{/* Runtime */}
						<span
							style={{
								fontSize: 12,
								fontWeight: 600,
								color: theme.colors.text,
							}}
						>
							{runtime}
						</span>
					</div>
				);
			})}
		</div>
	);
};

export default DeviceTable;
