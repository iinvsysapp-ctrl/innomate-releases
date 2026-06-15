import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import BottomSheet from "../../components/deviceMonitoringScreen/BottomSheet";
import InspectorPanel from "../../components/deviceMonitoringScreen/InspectorPanel";
import DeviceList from "../../components/deviceMonitoringScreen/DeviceList";
import HeroBanner from "../../components/deviceMonitoringScreen/HeroBanner";
import ScreenHeader from "../../components/common/ScreenHeader";
import { useTheme } from "@innomate/theme";
import { useSelector } from "react-redux";
import useDashboardData from "@packages/shared/src/dashboard/src/hooks/useDashboardData";
import { DASHBOARD_SECTIONS, getLast12MonthsEpoch } from "@packages/shared";

const DeviceMonitoring = () => {
	const [selected, setSelected] = useState(0);
	const [sheetOpen, setSheetOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const [height, setHeight] = useState(0);
	const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1024);

	const userId = useSelector((state) => state.user_state.user_id);
	const sharedInfo = useSelector((state) => state.user_state.shareScreen);
	const { theme } = useTheme();
	const rootRef = useRef(null);

	const { data, loading } = useDashboardData({
		userId,
		sharedInfo,
		energyRange: getLast12MonthsEpoch(),
		sections: [DASHBOARD_SECTIONS.DEVICE_MONITORING],
		deviceMonitoringConfig: {
			month: new Date().getMonth() + 1,
			year: new Date().getFullYear(),
			sortBy: "energy_consume",
			sortOrder: "desc",
			page: 1,
			limit: 20,
			overtimeThresholdHours: 150,
		},
	});

	// devices from hook — already normalized by normalizeDeviceMonitoring
	const devices = data?.deviceMonitoring ?? [];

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
			setHeight(window.innerHeight - 56);
		};
		measure();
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
		if (!q) return devices;
		return devices.filter(
			(d) =>
				d.applianceName?.toLowerCase().includes(q) ||
				d.deviceId?.toLowerCase().includes(q) ||
				String(d.swtId)?.includes(q),
		);
	}, [searchQuery, devices]);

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
			<ScreenHeader
				title="Device Monitoring"
				subtitle={isDesktop ? "Manage your building with a flexible multi-level hierarchy." : null}
			/>

			<div style={{ flex: 1, minHeight: 0, display: "flex", overflow: "hidden" }}>
				<div
					style={{
						width: isDesktop ? "60%" : "100%",
						display: "flex",
						flexDirection: "column",
						overflow: "hidden",
						borderRadius: 16,
					}}
				>
					<HeroBanner devices={devices} loading={loading} />
					<DeviceList devices={filtered} selected={selected} onSelect={handleSelect} loading={loading} />
				</div>

				{isDesktop && (
					<>
						{/* Standalone vertical divider — independent of both panels */}
						<div
							style={{
								width: 1,
								margin: "0 10px",
								alignSelf: "stretch",
								backgroundColor: theme.colors.divider1 ?? "rgba(0,0,0,0.08)",
								flexShrink: 0,
								borderRadius: 1,
							}}
						/>

						<div
							style={{
								flex: 1,
								minHeight: 0,
								display: "flex",
								flexDirection: "column",
								overflow: "hidden",
								backgroundColor: theme.colors.card1,
								borderRadius: 16,
							}}
						>
							{filtered.length > 0 ? (
								<InspectorPanel device={filtered[selected]} allDevices={devices} />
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
					</>
				)}
			</div>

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
