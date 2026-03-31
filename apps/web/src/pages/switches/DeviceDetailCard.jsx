/**
 * DeviceDetailCard.jsx
 * Desktop-only card (rendered inside the md+ 2-column grid).
 * Mobile hero section is handled directly in SwitchInfoScreen.
 */
import Toggle from "../../components/common/Toggle";
import Loader from "../../utils/Loader";

const DeviceDetailCard = ({
	theme,
	BRAND,
	connectivity,
	isLoading,
	switchImageUrl,
	selectedSwitch,
	panelInfo,
	deviceData,
	energySavingMode,
	autoOnoffEnable,
	onOffStatus,
	handleOnOff,
	appLockOn,
	canControl,
	isFan,
	isDimmer,
	localLevel,
	isProcessing,
	energyConsumed,
	handleNavigateAnalytics,
}) => {
	return (
		<div
			className="rounded-[56px] overflow-hidden"
			style={{
				background: theme.colors.card1,
				boxShadow: "0px 0px 25px 0px #0000000F",
				display: "flex",
				minHeight: 240,
			}}
		>
			{/* ── Device image panel ── */}
			<div
				className="flex items-center justify-center p-6 relative shrink-0"
				style={{
					width: "clamp(140px, 42%, 220px)",
					background: theme.colors.card2,
					opacity: connectivity ? 1 : 0.4,
				}}
			>
				{isLoading && <Loader />}

				{switchImageUrl ? (
					<img
						src={switchImageUrl}
						alt="device"
						style={{
							width: "100%",
							maxWidth: 160,
							height: "auto",
							maxHeight: 160,
							objectFit: "contain",
						}}
					/>
				) : (
					<div
						style={{
							width: "100%",
							height: 130,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<svg width="70" height="70" viewBox="0 0 64 64" fill="none">
							<rect x="18" y="4" width="28" height="48" rx="14" fill={BRAND} opacity="0.25" />
							<rect x="22" y="8" width="8" height="26" rx="4" fill={BRAND} opacity="0.35" />
						</svg>
					</div>
				)}

				{!connectivity && (
					<div className="absolute bottom-2 left-0 right-0 text-center">
						<span className="text-[10px] font-semibold text-red-500">⚠ Connection lost</span>
					</div>
				)}
			</div>

			{/* ── Info panel ── */}
			<div className="flex flex-col gap-3 justify-between p-5" style={{ flex: 1, minWidth: 0 }}>
				{/* Name + toggle */}
				<div className="flex items-start justify-between gap-2">
					<div className="min-w-0">
						<h2
							className="font-extrabold text-[#1C1C1E] leading-tight truncate"
							style={{ fontSize: "clamp(15px, 1.8vw, 20px)" }}
						>
							{selectedSwitch?.switch_name || "Device"}
						</h2>
						<p className="text-[12px] text-[#8A8A8E] truncate">{panelInfo?.name}</p>
						<p className="text-[12px] text-[#8A8A8E] truncate">{deviceData?.name}</p>

						{energySavingMode ? (
							<div
								className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
								style={{ background: "#DCFCE7", color: "#16A34A" }}
							>
								⚡ Energy Saving
							</div>
						) : autoOnoffEnable ? (
							<div
								className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
								style={{ background: "#DBEAFE", color: "#3B82F6" }}
							>
								🌡️ Temperature Mode
							</div>
						) : null}
					</div>

					<div className="flex flex-col items-center gap-1.5 shrink-0">
						{connectivity ? (
							onOffStatus !== undefined && (
								<Toggle
									active={onOffStatus}
									onChange={handleOnOff}
									disabled={appLockOn || !canControl}
								/>
							)
						) : (
							<div className="text-center">
								<div className="text-xl">🔌</div>
								<span className="text-[10px] font-semibold text-red-500">Offline</span>
							</div>
						)}
						{appLockOn && (
							<span title="App switch locked" className="text-sm">
								🔒
							</span>
						)}
					</div>
				</div>

				{/* Level badge */}
				{(isFan || isDimmer) && (
					<div>
						<p
							className="font-black leading-none mb-0.5"
							style={{ color: BRAND, fontSize: "clamp(28px, 3.5vw, 42px)" }}
						>
							{isDimmer ? `${localLevel}%` : localLevel}
						</p>
						<p
							className="text-[10px] font-semibold uppercase tracking-widest"
							style={{ color: BRAND }}
						>
							{isDimmer ? "Brightness" : "Speed Level"}
						</p>
					</div>
				)}

				{/* Active Today */}
				<div
					className="flex items-center justify-between p-3 rounded-2xl flex-wrap gap-2"
					style={{ background: "#F5F0E8" }}
				>
					<div className="flex items-center gap-2">
						<div
							className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
							style={{ background: BRAND + "22" }}
						>
							<svg
								width="13"
								height="13"
								viewBox="0 0 24 24"
								fill="none"
								stroke={BRAND}
								strokeWidth="2"
							>
								<circle cx="12" cy="12" r="10" />
								<path d="M12 6v6l4 2" />
							</svg>
						</div>
						<div>
							<p className="text-[10px] text-[#8A8A8E]">Active Today</p>
							<p className="text-[15px] font-extrabold text-green-600">
								{isProcessing ? "Fetching…" : energyConsumed || "—"}
							</p>
						</div>
					</div>
					<button
						onClick={handleNavigateAnalytics}
						className="flex items-center gap-1 text-[12px] font-semibold hover:opacity-70 transition-opacity shrink-0"
						style={{
							background: "none",
							border: "none",
							color: BRAND,
							cursor: "pointer",
							fontFamily: "inherit",
						}}
					>
						View Analytics
						<svg
							width="11"
							height="11"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.5"
						>
							<path d="M5 12h14M12 5l7 7-7 7" />
						</svg>
					</button>
				</div>
			</div>
		</div>
	);
};

export default DeviceDetailCard;
