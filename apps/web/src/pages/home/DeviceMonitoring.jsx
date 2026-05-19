import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import BottomSheet from "../../components/deviceMonitoringScreen/BottomSheet";
import InspectorPanel from "../../components/deviceMonitoringScreen/InspectorPanel";
import DeviceList from "../../components/deviceMonitoringScreen/DeviceList";
import HeroBanner from "../../components/deviceMonitoringScreen/HeroBanner";
import ScreenHeader from "../../components/common/ScreenHeader";
import { useTheme } from "@innomate/theme";
import {
	getDeviceMonitoringAPI,
	getDeviceTimeZone,
	getDeviceZone,
	getEnergyMonitor,
	getUserBasedPayload,
} from "@packages/shared";
import { useSelector } from "react-redux";

const DEVICES = [
	{
		id: "AC-009",
		type: "AC",
		model: "CoolMax 2024",
		status: "ON",
		alert: "Sustained Usage",
		energy: 120,
		runtime: "168h 12m",
		location: { apt: "Apartment 3", floor: "Floor 5", home: "Home 1" },
		installed: "Jan 2024",
		insights: [
			{
				type: "warn",
				icon: "bolt",
				title: "High energy consumption",
				desc: "120 kWh usage recorded this cycle",
			},
			{
				type: "warn",
				icon: "clock",
				title: "Extended runtime detected",
				desc: "Running for 168h 12m continuously",
			},
			{
				type: "danger",
				icon: "calendar-x",
				title: "Device operating beyond schedule",
				desc: "Overtime condition active",
			},
			{
				type: "ok",
				icon: "shield-check",
				title: "System status remains stable",
				desc: "No critical faults detected",
			},
		],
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
		installed: "Mar 2022",
		insights: [
			{
				type: "ok",
				icon: "check",
				title: "Normal energy usage",
				desc: "70 kWh within expected range",
			},
			{
				type: "ok",
				icon: "clock",
				title: "Runtime within schedule",
				desc: "Running for 80h 12m",
			},
			{ type: "ok", icon: "shield-check", title: "No alerts", desc: "All checks passing" },
		],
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
		installed: "Jun 2023",
		insights: [
			{
				type: "ok",
				icon: "bolt",
				title: "Moderate energy usage",
				desc: "80 kWh — within acceptable range",
			},
			{
				type: "warn",
				icon: "clock",
				title: "Elevated runtime",
				desc: "123h 12m — approaching limit",
			},
			{ type: "ok", icon: "shield-check", title: "No critical faults", desc: "System stable" },
		],
	},
	{
		id: "AC-005",
		type: "AC",
		model: "CoolMax 2024",
		status: "ON",
		alert: "High Energy",
		energy: 120,
		runtime: "123h 12m",
		location: { apt: "Apartment 1", floor: "Floor 9", home: "Home 5" },
		installed: "Feb 2024",
		insights: [
			{
				type: "danger",
				icon: "bolt",
				title: "High energy alert",
				desc: "120 kWh — significantly above average",
			},
			{
				type: "warn",
				icon: "clock",
				title: "Long runtime",
				desc: "123h 12m continuous operation",
			},
			{
				type: "ok",
				icon: "shield-check",
				title: "No mechanical faults",
				desc: "Hardware nominal",
			},
		],
	},
	{
		id: "AC-006",
		type: "AC",
		model: "ArcticPro 2023",
		status: "ON",
		alert: null,
		energy: 78,
		runtime: "123h 12m",
		location: { apt: "Apartment 1", floor: "Floor 9", home: "Home 5" },
		installed: "Aug 2023",
		insights: [
			{ type: "ok", icon: "bolt", title: "Energy usage normal", desc: "78 kWh within target" },
			{
				type: "ok",
				icon: "shield-check",
				title: "All systems nominal",
				desc: "No alerts triggered",
			},
		],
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
		installed: "Nov 2021",
		insights: [
			{
				type: "ok",
				icon: "power",
				title: "Device offline",
				desc: "Powered off — no consumption",
			},
			{
				type: "ok",
				icon: "shield-check",
				title: "Last check passed",
				desc: "No faults on last shutdown",
			},
		],
	},
	{
		id: "AC-008",
		type: "AC",
		model: "CoolMax 2023",
		status: "ON",
		alert: null,
		energy: 80,
		runtime: "123h 12m",
		location: { apt: "Apartment 1", floor: "Floor 9", home: "Home 5" },
		installed: "Sep 2023",
		insights: [
			{ type: "ok", icon: "bolt", title: "Normal energy usage", desc: "80 kWh — on target" },
			{ type: "ok", icon: "shield-check", title: "System healthy", desc: "No faults or alerts" },
		],
	},
];

const DeviceMonitoring = () => {
	const [selected, setSelected] = useState(0);
	const [sheetOpen, setSheetOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const [height, setHeight] = useState(0);
	const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1024);
	const userId = useSelector((state) => state.user_state.user_id);
	const sharedInfo = useSelector((state) => state.user_state.shareScreen);

	const timezone = getDeviceTimeZone()?.timezone;
	const { theme } = useTheme();
	const rootRef = useRef(null);

	const fetchData = async () => {
		console.warn("Fetching device monitoring data with timezone:", sharedInfo);
		let retrievedTimezone = timezone;
		if (!retrievedTimezone) {
			await getDeviceZone(getUserBasedPayload()).then((res) => {
				console.error("Device zone response:", res);
				retrievedTimezone = res?.timezone;
			});
		}
		const payload = {
			user_id: userId,
			month: new Date().getMonth() + 1,
			year: new Date().getFullYear(),
			timezone: retrievedTimezone,
			sort_by: "energy_consume",
			sort_order: "desc",
			page: 1,
			limit: 8,
			shared: sharedInfo?.isSharedScreen,
			overtime_threshold_hours: 150,
		};
		let response = await getDeviceMonitoringAPI(payload);
		console.log("Device Monitoring API response:", response);
	};

	useEffect(() => {
		const measure = () => {
			let el = rootRef.current?.parentElement;
			while (el) {
				const { overflowY } = window.getComputedStyle(el);
				if (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") {
					setHeight(el.clientHeight);
					return;
				}
				el = el.parentElement;
			}
			// Fallback: use viewport minus a typical header height
			setHeight(window.innerHeight - 56);
		};

		measure();
		fetchData();
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}, []);

	useEffect(() => {
		const handler = () => setWidth(window.innerWidth);
		window.addEventListener("resize", handler);
		return () => window.removeEventListener("resize", handler);
	}, []);

	const isDesktop = width >= 1024;

	const filtered = useMemo(() => {
		const q = searchQuery.toLowerCase().trim();
		if (!q) return DEVICES;
		return DEVICES.filter(
			(d) =>
				d.id.toLowerCase().includes(q) ||
				d.type.toLowerCase().includes(q) ||
				d.model.toLowerCase().includes(q) ||
				d.location.apt.toLowerCase().includes(q),
		);
	}, [searchQuery]);

	useEffect(() => {
		if (selected >= filtered.length) setSelected(0);
	}, [filtered, selected]);

	const handleSelect = useCallback(
		(i) => {
			setSelected(i);
			if (!isDesktop) setSheetOpen(true);
		},
		[isDesktop],
	);

	return (
		<div
			ref={rootRef}
			style={{
				height: height || "100%",
				maxHeight: height || "100%",
				display: "flex",
				flexDirection: "column",
				overflow: "hidden",
				paddingBlock: 16,
				paddingInline: 12,
				margin: "-15px -16px",
			}}
		>
			{/* Fixed-height screen header */}
			<ScreenHeader
				title="Device Monitoring"
				subtitle={isDesktop ? "Manage your building with a flexible multi-level hierarchy." : null}
			/>

			{/* Horizontal content split — fills all height below the header */}
			<div
				style={{
					flex: 1,
					minHeight: 0,
					display: "flex",
					overflow: "hidden",
				}}
			>
				{/* ── Left panel ── */}
				<div
					style={{
						width: isDesktop ? "60%" : "100%",
						display: "flex",
						flexDirection: "column",
						overflow: "hidden",
						borderRadius: 16,
						// borderRight: isDesktop ? "0.5px solid #EAE5DB" : "none",
					}}
				>
					<HeroBanner devices={DEVICES} />
					<DeviceList devices={filtered} selected={selected} onSelect={handleSelect} />
				</div>

				{/* ── Right panel — desktop only ── */}
				{isDesktop && (
					<div
						style={{
							flex: 1,
							marginLeft: 16,
							minHeight: 0,
							display: "flex",
							flexDirection: "column",
							overflow: "hidden",
							backgroundColor: theme.colors.card1,
							borderRadius: 16,
						}}
					>
						{filtered.length > 0 ? (
							<InspectorPanel device={filtered[selected]} allDevices={DEVICES} />
						) : (
							<div
								style={{
									flex: 1,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									color: "#888",
									fontSize: 13,
								}}
							>
								No device selected
							</div>
						)}
					</div>
				)}
			</div>

			{/* Bottom sheet — mobile / tablet */}
			{!isDesktop && (
				<BottomSheet
					device={filtered[selected] ?? null}
					open={sheetOpen}
					onClose={() => setSheetOpen(false)}
				/>
			)}
		</div>
	);
};

export default DeviceMonitoring;
