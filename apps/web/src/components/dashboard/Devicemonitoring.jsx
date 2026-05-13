// components/dashboard/DeviceMonitoring/DeviceMonitoring.jsx

import React from "react";
import { useTheme } from "@innomate/theme";

import { FONT } from "../../config/fontConfig";
import { elementProps, ArrowIcon } from "@packages/shared";

import DeviceTable from "./DeviceMonitoringCard/DeviceTable";
import MobileDeviceList from "./DeviceMonitoringCard/MobileDeviceList";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";

const devices = [
	{
		id: "AC-009",
		type: "AC",
		model: "CoolMax 2024",
		status: "ON",
		alert: "Sustained Usage",
		energy: 120,
		runtime: "168h 12m",
		location: { apt: "Apartment 3", floor: "Floor 5", home: "Home 1" },
	},
	{
		id: "AC-002",
		type: "AC",
		model: "CoolMax 2022",
		status: "ON",
		alert: null,
		energy: 70,
		runtime: "80h 12m",
		location: { apt: "Apartment 1", floor: "Floor 2", home: "Home 1" },
	},
	{
		id: "AC-003",
		type: "AC",
		model: "ArcticPro 2023",
		status: "ON",
		alert: null,
		energy: 80,
		runtime: "123h 12m",
		location: { apt: "Apartment 1", floor: "Floor 9", home: "Home 5" },
	},
	{
		id: "AC-007",
		type: "AC",
		model: "FrostLine 2021",
		status: "OFF",
		alert: null,
		energy: null,
		runtime: "Inactive",
		location: { apt: "Apartment 1", floor: "Floor 9", home: "Home 5" },
	},
];

const DeviceMonitoring = ({ stretch = false }) => {
	const { theme } = useTheme();
	const navigation = useNavigate();
	return (
		<div
			className={`rounded-2xl p-4 sm:p-5 ${stretch ? "flex-1 flex flex-col" : "mb-4"}`}
			style={{
				backgroundColor: theme.colors.card1,
			}}
			{...elementProps("DeviceMonitoring_Container")}
		>
			<div className="flex items-start justify-between mb-4">
				<div>
					<h2
						className="font-bold"
						style={{
							color: theme.colors.textPrimary,
							fontSize: FONT.LARGE,
						}}
					>
						Device Monitoring & Power Analysis
					</h2>

					<p
						className="mt-0.5"
						style={{
							color: theme.colors.textSecondary,
							fontSize: FONT.SMALL,
						}}
					>
						Real-time status and power surge alerts
					</p>
				</div>

				<button
					className="flex items-center gap-1 text-[12px] font-medium cursor-pointer hover:opacity-80 shrink-0 ml-2"
					style={{
						color: theme.colors.primaryBrand,
					}}
					onClick={() => {
						navigation(ROUTE_PATHS.DEVICE_MONITORING);
					}}
					{...elementProps("DeviceMonitoring_ViewMoreButton")}
				>
					View More <ArrowIcon direction="right" color={theme.colors.primaryBrand} />
				</button>
			</div>

			<DeviceTable devices={devices} />

			<MobileDeviceList devices={devices} />
		</div>
	);
};

export default DeviceMonitoring;
