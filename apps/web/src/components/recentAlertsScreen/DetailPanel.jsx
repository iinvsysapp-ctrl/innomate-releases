import { useTheme, LocationIcon } from "@packages/shared";
import DeviceCard from "./DeviceCard";

// ─── Same palette as dashboard RecentAlerts ───────────────────────────────────
const getTokens = (type, isDark) => {
	switch (type) {
		case "critical":
			return {
				bar: isDark ? "#f87171" : "#DC2626",
				typeBg: isDark ? "rgba(239,68,68,0.22)" : "#FEE2E2",
				typeColor: isDark ? "#fca5a5" : "#DC2626",
			};
		case "acknowledged":
			return {
				bar: isDark ? "#6B7280" : "#9CA3AF",
				typeBg: isDark ? "rgba(107,114,128,0.18)" : "#F3F4F6",
				typeColor: isDark ? "#D1D5DB" : "#6B7280",
			};
		default: // warning
			return {
				bar: isDark ? "#facc15" : "#D97706",
				typeBg: isDark ? "rgba(234,179,8,0.20)" : "#FEF3C7",
				typeColor: isDark ? "#fde047" : "#D97706",
			};
	}
};

// ─── Info cells — only include rows with real values ─────────────────────────
const buildInfoCells = (alert) => {
	const affected =
		alert.notifiedCount > 0
			? alert.notifiedCount
			: (alert.devices?.length ?? (alert.device && alert.device !== "—" ? 1 : 0));

	const cells = [{ label: "Location", value: alert.loc || "—" }];

	if (alert.info?.voltage != null)
		cells.push({ label: "Last Voltage", value: alert.info.voltage, accent: true });

	if (alert.info?.current != null)
		cells.push({ label: "Last Current", value: alert.info.current, accent: true });

	return cells;
};

// ─── Section label ────────────────────────────────────────────────────────────
const SectionLabel = ({ children, theme }) => (
	<div
		style={{
			fontSize: 10,
			fontWeight: 700,
			letterSpacing: "0.1em",
			textTransform: "uppercase",
			color: theme.colors.textSecondary,
			marginBottom: 10,
		}}
	>
		{children}
	</div>
);

// ─── Empty / no-selection state ───────────────────────────────────────────────
const EmptyDetail = ({ theme }) => (
	<div
		style={{
			flex: 1,
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			justifyContent: "center",
			gap: 12,
			padding: 32,
			textAlign: "center",
			background: theme.colors.card1,
			borderRadius: 16,
		}}
	>
		<div
			style={{
				width: 56,
				height: 56,
				borderRadius: 18,
				background: `${theme.colors.primaryBrand}12`,
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
			}}
		>
			<svg
				width="26"
				height="26"
				viewBox="0 0 24 24"
				fill="none"
				stroke={theme.colors.primaryBrand}
				strokeWidth="1.6"
				strokeLinecap="round"
			>
				<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
				<polyline points="14 2 14 8 20 8" />
				<line x1="16" y1="13" x2="8" y2="13" />
				<line x1="16" y1="17" x2="8" y2="17" />
			</svg>
		</div>
		<div>
			<p
				style={{
					fontSize: 14,
					fontWeight: 700,
					color: theme.colors.textPrimary,
					margin: "0 0 5px",
				}}
			>
				Select an alert
			</p>
			<p style={{ fontSize: 12, color: theme.colors.textSecondary, margin: 0, lineHeight: 1.6 }}>
				Click any alert from the list to view full details and take action.
			</p>
		</div>
	</div>
);

// ─── Detail Panel ─────────────────────────────────────────────────────────────
const DetailPanel = ({ alert, t, isDark, onAcknowledge, acknowledging }) => {
	const { theme } = useTheme();

	if (!alert) return <EmptyDetail theme={theme} />;

	const tk = getTokens(alert.type, isDark);
	const infoCells = buildInfoCells(alert);
	const isAcked = alert.type === "acknowledged";
	const isAcking = acknowledging === alert.id;

	return (
		<div
			style={{
				flex: 1,
				background: theme.colors.card1,
				borderLeft: `1px solid ${theme.colors.divider1}`,
				display: "flex",
				flexDirection: "column",
				minWidth: 0,
				borderRadius: 16,
				overflow: "hidden",
			}}
		>
			{/* ── Header ── */}
			<div
				style={{
					padding: "14px 18px",
					borderBottom: `1px solid ${theme.colors.divider1}`,
					background: theme.colors.card1,
					flexShrink: 0,
					display: "flex",
					alignItems: "flex-start",
					gap: 12,
				}}
			>
				{/* Left colour bar */}
				<div
					style={{
						width: 4,
						minHeight: 42,
						borderRadius: 99,
						background: tk.bar,
						flexShrink: 0,
						alignSelf: "stretch",
					}}
				/>

				<div style={{ flex: 1, minWidth: 0 }}>
					{/* Subtype + type badge */}
					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: 7,
							marginBottom: 5,
							flexWrap: "wrap",
						}}
					>
						<span
							style={{
								fontSize: 9,
								fontWeight: 800,
								letterSpacing: "0.07em",
								textTransform: "uppercase",
								padding: "2px 8px",
								borderRadius: 6,
								background: tk.typeBg,
								color: tk.typeColor,
							}}
						>
							{alert.type}
						</span>
						<span
							style={{
								fontSize: 11,
								fontWeight: 600,
								color: theme.colors.textSecondary,
								padding: "2px 7px",
								borderRadius: 5,
								background: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)",
							}}
						>
							{alert.subtype}
						</span>
						<span style={{ fontSize: 10, color: theme.colors.textSecondary, marginLeft: "auto" }}>
							{alert.time}
						</span>
					</div>

					{/* Device name */}
					<p
						style={{
							margin: 0,
							fontSize: 13.5,
							fontWeight: 700,
							color: theme.colors.textPrimary,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
						}}
					>
						{alert.device !== "—" ? alert.device : alert.subtype}
					</p>
				</div>

				{/* Acknowledge button */}
				<div style={{ flexShrink: 0, alignSelf: "center" }}>
					{isAcked ? (
						<span
							style={{
								fontSize: 11,
								fontWeight: 600,
								padding: "6px 14px",
								borderRadius: 99,
								color: theme.colors.green,
								background: isDark ? `${theme.colors.green}18` : "#DCFCE7",
								border: `1px solid ${theme.colors.green}33`,
							}}
						>
							✓ Acknowledged
						</span>
					) : (
						<button
							onClick={() => onAcknowledge?.(alert.id)}
							disabled={!!acknowledging}
							style={{
								fontSize: 11,
								fontWeight: 700,
								padding: "6px 16px",
								borderRadius: 99,
								border: "none",
								background: isAcking ? `${theme.colors.primaryBrand}99` : theme.colors.primaryBrand,
								color: "#fff",
								cursor: acknowledging ? "not-allowed" : "pointer",
								opacity: acknowledging && !isAcking ? 0.5 : 1,
								display: "inline-flex",
								alignItems: "center",
								gap: 5,
								transition: "all 0.15s",
							}}
						>
							{isAcking ? (
								<>
									<svg
										width="9"
										height="9"
										viewBox="0 0 24 24"
										fill="none"
										stroke="#fff"
										strokeWidth="2.5"
										strokeLinecap="round"
										style={{ animation: "dpSpin 0.7s linear infinite" }}
									>
										<style>{`@keyframes dpSpin{to{transform:rotate(360deg)}}`}</style>
										<path d="M12 2a10 10 0 0 1 10 10" />
									</svg>
									Acknowledging…
								</>
							) : (
								"Acknowledge"
							)}
						</button>
					)}
				</div>
			</div>

			{/* ── Scrollable body ── */}
			<div
				style={{
					flex: 1,
					overflowY: "auto",
					minHeight: 0,
					scrollbarWidth: "thin",
					scrollbarColor: `${theme.colors.primaryBrand}44 transparent`,
				}}
			>
				{/* Message */}
				<div style={{ padding: "14px 18px", borderBottom: `1px solid ${theme.colors.divider1}` }}>
					<SectionLabel theme={theme}>Alert Message</SectionLabel>
					<p
						style={{
							margin: 0,
							fontSize: 13,
							fontWeight: 500,
							color: theme.colors.textPrimary,
							lineHeight: 1.6,
						}}
					>
						{alert.msg || "No description available."}
					</p>
					{alert.loc && (
						<div
							style={{
								display: "flex",
								alignItems: "center",
								flexDirection: "row",

								gap: 4,
								marginTop: 10,
								fontSize: 11,
								color: theme.colors.textSecondary,
							}}
						>
							<LocationIcon color={theme.colors.textSecondary} size={11} />
							<p
								style={{
									margin: "6px 0 0",
									fontSize: 11,
									color: theme.colors.textSecondary,
									display: "flex",
									alignItems: "center",
									gap: 4,
								}}
							>
								{alert.loc}
							</p>
						</div>
					)}
				</div>

				{/* Info cells */}
				<div style={{ padding: "14px 18px", borderBottom: `1px solid ${theme.colors.divider1}` }}>
					<SectionLabel theme={theme}>Alert Info</SectionLabel>
					<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
						{infoCells.map(({ label, value, accent }) => (
							<div
								key={label}
								style={{
									background: theme.colors.background,
									border: `1px solid ${accent ? `${tk.bar}44` : theme.colors.divider1}`,
									borderRadius: 10,
									padding: "10px 12px",
								}}
							>
								<div style={{ fontSize: 10, color: theme.colors.textSecondary, marginBottom: 3 }}>
									{label}
								</div>
								<div
									style={{
										fontSize: 15,
										fontWeight: 800,
										fontVariantNumeric: "tabular-nums",
										color: accent ? tk.typeColor : theme.colors.textPrimary,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
									}}
								>
									{value ?? "—"}
								</div>
							</div>
						))}
					</div>
				</div>

				{/* Why + Actions */}
				<div style={{ padding: "14px 18px", borderBottom: `1px solid ${theme.colors.divider1}` }}>
					<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
						{/* Why */}
						<div>
							<SectionLabel theme={theme}>Why This Happens</SectionLabel>
							<ul
								style={{
									listStyle: "none",
									padding: 0,
									margin: 0,
									display: "flex",
									flexDirection: "column",
									gap: 6,
								}}
							>
								{(alert.why ?? []).map((w, i) => (
									<li
										key={i}
										style={{
											display: "flex",
											gap: 7,
											fontSize: 11.5,
											color: theme.colors.textSecondary,
											lineHeight: 1.5,
										}}
									>
										<span
											style={{
												width: 16,
												height: 16,
												borderRadius: "50%",
												flexShrink: 0,
												marginTop: 1,
												background: `${tk.bar}20`,
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
											}}
										>
											<svg
												width="8"
												height="8"
												viewBox="0 0 24 24"
												fill="none"
												stroke={tk.bar}
												strokeWidth="3"
												strokeLinecap="round"
											>
												<circle cx="12" cy="12" r="8" />
											</svg>
										</span>
										{w}
									</li>
								))}
							</ul>
						</div>
						{/* Actions */}
						<div>
							<SectionLabel theme={theme}>Recommended Actions</SectionLabel>
							<ul
								style={{
									listStyle: "none",
									padding: 0,
									margin: 0,
									display: "flex",
									flexDirection: "column",
									gap: 6,
								}}
							>
								{(alert.actions ?? []).map((ac, i) => (
									<li
										key={i}
										style={{
											display: "flex",
											gap: 7,
											fontSize: 11.5,
											color: theme.colors.textSecondary,
											lineHeight: 1.5,
										}}
									>
										<span
											style={{
												width: 16,
												height: 16,
												borderRadius: "50%",
												flexShrink: 0,
												marginTop: 1,
												background: `${theme.colors.green}18`,
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
											}}
										>
											<svg
												width="8"
												height="8"
												viewBox="0 0 24 24"
												fill="none"
												stroke={theme.colors.green}
												strokeWidth="3.5"
												strokeLinecap="round"
											>
												<polyline points="20 6 9 17 4 12" />
											</svg>
										</span>
										{ac}
									</li>
								))}
							</ul>
						</div>
					</div>
				</div>

				{/* Affected Devices */}
				{alert.devices?.length > 0 && (
					<div style={{ padding: "14px 18px 18px" }}>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								marginBottom: 10,
							}}
						>
							<SectionLabel theme={theme}>Affected Device</SectionLabel>
							<span
								style={{
									fontSize: 10,
									fontWeight: 700,
									padding: "2px 9px",
									borderRadius: 99,
									background: `${theme.colors.primaryBrand}18`,
									border: `1px solid ${theme.colors.primaryBrand}33`,
									color: theme.colors.primaryBrand,
								}}
							>
								{alert.devices.length}
							</span>
						</div>
						<div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
							{alert.devices.map((d) => (
								<DeviceCard
									key={d.id}
									device={d}
									isCriticalAlert={alert.type === "critical"}
									t={t}
									isDark={isDark}
								/>
							))}
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default DetailPanel;
