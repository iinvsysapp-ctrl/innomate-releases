//DeviceMonitoring.jsx

import React from "react";
import { useTheme } from "@innomate/theme";

import { FONT } from "../../config/fontConfig";
import { elementProps, ArrowIcon } from "@packages/shared";

import DeviceTable from "./DeviceMonitoringCard/DeviceTable";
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

const DeviceMonitoring = ({ stretch = false, data = [] }) => {
	const { theme } = useTheme();
	const navigation = useNavigate();

	const isEmpty = !data || data.length === 0;

	return (
		<div
			className={`rounded-2xl p-4 sm:p-5 ${stretch ? "flex-1 flex flex-col" : "mb-4"}`}
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("DeviceMonitoring_Container")}
		>
			<div className="flex items-start justify-between mb-4">
				<div>
					<h2
						className="font-bold"
						style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
					>
						Device Monitoring & Power Analysis
					</h2>
					<p className="mt-0.5" style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}>
						Real-time status and power surge alerts
					</p>
				</div>
				{!isEmpty && (
					<button
						className="flex items-center gap-1 text-[12px] font-medium cursor-pointer hover:opacity-80 shrink-0 ml-2"
						style={{ color: theme.colors.primaryBrand }}
						onClick={() => navigation(ROUTE_PATHS.DEVICE_MONITORING)}
						{...elementProps("DeviceMonitoring_ViewMoreButton")}
					>
						View More <ArrowIcon direction="right" color={theme.colors.primaryBrand} />
					</button>
				)}
			</div>

			{isEmpty ? (
				<div
					className="flex flex-col items-center justify-center gap-2"
					style={{
						minHeight: 220, // ← matches ~4 row table height
						color: theme.colors.textSecondary,
					}}
				>
					<svg width="40" height="40" viewBox="0 0 24 24" fill="none">
						<rect
							x="3"
							y="6"
							width="18"
							height="13"
							rx="2"
							stroke={theme.colors.textSecondary}
							strokeWidth="1.5"
						/>
						<path
							d="M8 6V5a2 2 0 0 1 4 0v1"
							stroke={theme.colors.textSecondary}
							strokeWidth="1.5"
							strokeLinecap="round"
						/>
						<path
							d="M9 12h6M9 15h4"
							stroke={theme.colors.textSecondary}
							strokeWidth="1.5"
							strokeLinecap="round"
						/>
					</svg>
					<p
						style={{
							fontSize: FONT.MEDIUM,
							fontWeight: 600,
							color: theme.colors.textPrimary,
							margin: 0,
						}}
					>
						No Devices Found
					</p>
					<p style={{ fontSize: FONT.SMALL, margin: 0, textAlign: "center", maxWidth: 220 }}>
						No devices have been paired or active during this period
					</p>
				</div>
			) : (
				<DeviceTable devices={data} />
			)}
		</div>
	);
};

export default DeviceMonitoring;
