import { useState, useEffect, useCallback } from "react";
import HeroBanner from "../../components/costSavingScreen/HeroBanner";
import MonthList from "../../components/costSavingScreen/MonthList";
import InspectorPanel from "../../components/costSavingScreen/Inspectorpanel";
import BottomSheet from "../../components/costSavingScreen/Bottomsheet";
import ScreenHeader from "../../components/common/ScreenHeader";
import { elementProps, useTheme } from "@packages/shared";
import Button from "../../utils/Button";
import ContextMenu from "../../components/common/ContextMenu";
import CostConfigModal from "../../components/dashboard/CostSavings/CostConfigModal";
import {
	getChildHierarchy,
	getLevelHierarchy,
} from "@packages/shared/src/hierarchy/src/domain/hierarchyDomain";
import { useSelector } from "react-redux";

const months = [
	{
		label: "March 2024",
		amount: 45600,
		saved: true,
		delta: 12.5,
		vs: "Feb 2024",
		weeks: [7200, 13800, 10500, 5200],
	},
	{
		label: "February 2024",
		amount: 38200,
		saved: false,
		delta: -12.5,
		vs: "Jan 2024",
		weeks: [8500, 9200, 7100, 6000],
	},
	{
		label: "January 2024",
		amount: 45600,
		saved: true,
		delta: 12.5,
		vs: "Dec 2023",
		weeks: [6800, 12200, 9800, 4900],
	},
	{
		label: "December 2023",
		amount: 38200,
		saved: false,
		delta: -12.5,
		vs: "Nov 2023",
		weeks: [9100, 10800, 8200, 7100],
	},
	{
		label: "November 2023",
		amount: 18200,
		saved: false,
		delta: -12.5,
		vs: "Oct 2023",
		weeks: [4200, 5100, 4800, 3900],
	},
	{
		label: "October 2023",
		amount: 22600,
		saved: true,
		delta: 12.5,
		vs: "Sep 2023",
		weeks: [5000, 6800, 5900, 4500],
	},
	{
		label: "September 2023",
		amount: 35900,
		saved: true,
		delta: 12.5,
		vs: "Aug 2023",
		weeks: [8200, 10100, 9300, 7100],
	},
	{
		label: "August 2023",
		amount: 45600,
		saved: true,
		delta: 12.5,
		vs: "Jul 2023",
		weeks: [9800, 13200, 11500, 8700],
	},
	{
		label: "July 2023",
		amount: 38200,
		saved: false,
		delta: -12.5,
		vs: "Jun 2023",
		weeks: [8100, 9700, 8800, 7200],
	},
	{
		label: "June 2023",
		amount: 41000,
		saved: true,
		delta: 8.2,
		vs: "May 2023",
		weeks: [9200, 11800, 10500, 7900],
	},
	{
		label: "May 2023",
		amount: 37800,
		saved: true,
		delta: 5.1,
		vs: "Apr 2023",
		weeks: [8400, 10200, 9100, 7100],
	},
	{
		label: "April 2023",
		amount: 29500,
		saved: true,
		delta: 9.7,
		vs: "Mar 2023",
		weeks: [6200, 8800, 7500, 5500],
	},
];

export default function CostSavings() {
	const [selected, setSelected] = useState(0);
	const [sheetOpen, setSheetOpen] = useState(false);
	const [configOpen, setConfigOpen] = useState(false);
	const [hierarchies, setHierarchies] = useState([]);
	const [hierarchiesLoading, setHierarchiesLoading] = useState(false);
	const { theme } = useTheme();
	const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1024);
	const userId = useSelector((s) => s.user_state.profileInfo?._id);

	useEffect(() => {
		const handler = () => setWidth(window.innerWidth);
		window.addEventListener("resize", handler);
		return () => window.removeEventListener("resize", handler);
	}, []);

	const isDesktop = width >= 1024;
	const isMobile = width < 640;
	const isTablet = width >= 640 && width < 1024;
	const openConfig = () => setConfigOpen(true);

	// const openConfig = async () => {
	// 	setConfigOpen(true);
	// 	if (hierarchies.length === 0) {
	// 		setHierarchiesLoading(true);
	// 		try {
	// 			const res = await getChildHierarchy(null, userId);

	// 			if (res?.success) {
	// 				const raw = res?.data ?? res;
	// 				const nodes = Array.isArray(raw)
	// 					? raw
	// 					: Array.isArray(raw?.data)
	// 						? raw.data
	// 						: Array.isArray(raw?.hierarchy)
	// 							? raw.hierarchy
	// 							: [];

	// 				setHierarchies(
	// 					nodes.map((node) => ({
	// 						id: node._id ?? node.id,
	// 						name: node.name,
	// 						type: node.type, // "Room" / "Apartment" etc.
	// 						region: node.catagory, // "bed room" in your sample
	// 						hasTariff: !!node.tariff,
	// 						lastRate: node.tariff?.lastRate,
	// 						deviceCount: node.total_device_count,
	// 						childrenCount: node.children_count,
	// 					})),
	// 				);
	// 			}
	// 		} catch (e) {
	// 			console.error("Failed to load hierarchies:", e);
	// 		} finally {
	// 			setHierarchiesLoading(false);
	// 		}
	// 	}
	// };

	const handleSaveTariff = async (payload) => {
		console.log("Save tariff:", payload);
		// TODO: POST to your tariff API, e.g.:
		// await saveTariffAPI(payload);
	};

	const handleSelect = useCallback(
		(i) => {
			setSelected(i);
			if (!isDesktop) setSheetOpen(true);
		},
		[isDesktop],
	);

	const Menu = () => <ContextMenu items={[{ label: "Configure", onClick: openConfig }]} />;

	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				height: "100%",
				minHeight: 0,
				overflow: "hidden",
			}}
		>
			<ScreenHeader
				title="Cost Savings"
				subtitle={isDesktop ? "Manage your building with a flexible multi-level hierarchy." : null}
				rightSlot={
					isDesktop ? (
						<div className="hidden lg:flex h-full items-center gap-5">
							<div className="flex-1">
								<Button
									{...elementProps("cost_configureBtn")}
									title="Configure"
									onClick={openConfig}
								/>
							</div>
						</div>
					) : (
						<Menu />
					)
				}
			/>

			{/* Two-column content row */}
			<div
				style={{
					flex: 1,
					minHeight: 0,
					display: "flex",
					overflow: "hidden",
					gap: 12,
					padding: "4px 0 8px",
				}}
			>
				{/* ── Left panel ── */}
				<div
					style={{
						width: isDesktop ? "42%" : "100%",
						display: "flex",
						flexDirection: "column",
						minHeight: 0,
						overflow: "hidden",
						gap: 10,
					}}
				>
					<div
						style={{
							flexShrink: 0,
							borderRadius: 16,
							overflow: "hidden",
							background: theme.colors.card1,
							boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
						}}
					>
						<HeroBanner months={months} />
					</div>

					<div
						style={{
							flex: 1,
							minHeight: 0,
							borderRadius: 16,
							background: theme.colors.card1,
							boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
							overflow: "hidden",
							display: "flex",
							flexDirection: "column",
						}}
					>
						<div
							style={{
								padding: "14px 16px 12px",
								borderBottom: `0.5px solid ${theme.colors.divider1}`,
								flexShrink: 0,
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
							}}
						>
							<div>
								<div
									style={{
										fontSize: 13,
										fontWeight: 700,
										color: theme.colors.text,
										letterSpacing: "-0.2px",
									}}
								>
									Monthly Records
								</div>
								<div
									style={{
										fontSize: 10,
										color: theme.colors.textSecondary,
										marginTop: 1,
									}}
								>
									{months.length} months
								</div>
							</div>
						</div>

						<MonthList selected={selected} onSelect={handleSelect} months={months} />
					</div>
				</div>

				{/* ── Right panel (desktop) ── */}
				{isDesktop && (
					<div
						style={{
							flex: 1,
							minHeight: 0,
							display: "flex",
							flexDirection: "column",
							overflow: "hidden",
							borderRadius: 16,
							background: theme.colors.card1,
							boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
						}}
					>
						<InspectorPanel month={months[selected]} />
					</div>
				)}
			</div>

			{(isMobile || isTablet) && (
				<BottomSheet
					month={months[selected]}
					open={sheetOpen}
					onClose={() => setSheetOpen(false)}
				/>
			)}

			<CostConfigModal
				open={configOpen}
				onClose={() => setConfigOpen(false)}
				onSave={handleSaveTariff}
			/>
		</div>
	);
}
