// components/dashboard/DeviceMonitoring/components/MobileDeviceList.jsx

import React from "react";
import { useTheme } from "@innomate/theme";

import { WaveIcon, TimerIcon } from "@packages/shared";
import StatusBadge from "../../deviceMonitoringScreen/StatusBadge";

const MobileDeviceList = ({ devices }) => {
	const { theme } = useTheme();

	return (
		<div
			className="sm:hidden divide-y"
			style={{
				borderColor: theme.colors.divider1,
			}}
		>
			{devices.map((d, i) => {
				const { id, type, status, alert, energy, runtime, location } = d;
				const locStr = `${location.apt} › ${location.floor} › ${location.home}`;
				const badgeStatus = status === "OFF" ? "OFF" : alert ? "WARN" : "ON";

				return (
					<div key={id ?? i} className="py-3">
						<div className="flex items-center justify-between mb-1.5">
							<div className="flex items-center gap-2">
								<div
									className="w-7 h-7 rounded-full flex items-center justify-center"
									style={{
										backgroundColor: theme.colors.greenHierarchy1,
									}}
								>
									<WaveIcon color={theme.colors.green} />
								</div>

								<div>
									<p
										className="text-[12px] font-semibold"
										style={{
											color: theme.colors.textPrimary,
										}}
									>
										{type}
									</p>

									<p
										className="text-[10px]"
										style={{
											color: theme.colors.textSecondary,
										}}
									>
										{id}
									</p>
								</div>
							</div>

							<StatusBadge status={badgeStatus} label={status} />
						</div>

						<p
							className="text-[10px] mb-1 truncate"
							style={{
								color: theme.colors.textSecondary,
							}}
						>
							{locStr}
						</p>

						<div className="flex items-center justify-between">
							<div className="flex items-center gap-1.5">
								<TimerIcon />

								<span
									className="text-[11px]"
									style={{
										color: theme.colors.textPrimary,
									}}
								>
									{runtime}
								</span>
							</div>

							<span
								className="text-[11px]"
								style={{
									color: theme.colors.textPrimary,
									fontWeight: 600,
								}}
							>
								{energy !== null && energy !== undefined ? `${energy} kWh` : "—"}
							</span>
						</div>

						{alert && (
							<p
								className="text-[9px] font-medium mt-0.5"
								style={{
									color: theme.colors.red,
								}}
							>
								{alert}
							</p>
						)}
					</div>
				);
			})}
		</div>
	);
};

export default MobileDeviceList;
