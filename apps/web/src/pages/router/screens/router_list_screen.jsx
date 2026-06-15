import { appEventEmitter, elementProps, getDevicesByRouter, getRouterList, getUserBasedPayload, handleProceedModify, hasEmoji, NetworkErrorScreen, processAndSendDeviceData, toastError, updateRouterStatus, useTheme, wifi_config_encode } from "@packages/shared";
import { useState, useEffect, useCallback, useRef } from "react";
import { useSelector } from "react-redux";

// ─── Inject keyframes once ────────────────────────────────────────────────────
if (typeof document !== "undefined") {
	const s = document.createElement("style");
	s.textContent = `
		@keyframes spin { to { transform: rotate(360deg); } }
		@keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
	`;
	document.head.appendChild(s);
}

// ─── SVG Icons ────────────────────────────────────────────────────────────────
export const RouterIcon = ({ size = 18, color = "currentColor" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#router-clip)">
      <path
        d="M2.616 17c-.46 0-.845-.154-1.153-.462-.308-.308-.462-.693-.463-1.154v-2.768c0-.46.154-.845.463-1.153A1.57 1.57 0 012.616 11H12.5V7.5A.487.487 0 0113 7a.49.49 0 01.5.5V11h1.885c.46 0 .844.154 1.152.463.308.309.462.693.463 1.153v2.769c0 .46-.154.844-.463 1.153a1.56 1.56 0 01-1.152.462H2.616zm0-1h12.769c.18 0 .327-.058.442-.173a.599.599 0 00.173-.442v-2.77a.599.599 0 00-.173-.442.599.599 0 00-.442-.173H2.615a.599.599 0 00-.442.173.6.6 0 00-.173.443v2.769c0 .18.058.327.173.442a.6.6 0 00.443.173zM4 14.77c.22 0 .402-.074.549-.221a.747.747 0 00.22-.549.747.747 0 00-.22-.549.74.74 0 00-.549-.22.75.75 0 00-.769.769.75.75 0 00.769.769m3.5 0c.22 0 .402-.073.549-.22a.745.745 0 00.22-.549.745.745 0 00-.22-.549.745.745 0 00-.549-.22.745.745 0 00-.549.22.745.745 0 00-.22.549c0 .22.073.402.22.549.147.147.33.22.549.22zm3.5 0c.22 0 .402-.073.549-.22a.745.745 0 00.22-.549.745.745 0 00-.22-.549.745.745 0 00-.549-.22.745.745 0 00-.549.22.745.745 0 00-.22.549c0 .22.073.402.22.549.147.147.33.22.549.22zM13 4.5c-.337 0-.645.049-.923.146a2.572 2.572 0 00-.777.439.75.75 0 01-.39.12.497.497 0 01-.366-.16.471.471 0 01-.153-.37.402.402 0 01.19-.327 3.985 3.985 0 011.157-.644A3.847 3.847 0 0113 3.5c.45 0 .872.068 1.266.204.393.136.778.35 1.153.644a.415.415 0 01.19.327.467.467 0 01-.153.37.5.5 0 01-.37.16.757.757 0 01-.392-.12 2.488 2.488 0 00-.774-.439A2.785 2.785 0 0013 4.5zM13 1c-.868 0-1.656.147-2.363.441a6.78 6.78 0 00-1.849 1.126.634.634 0 01-.378.139.48.48 0 01-.36-.156.44.44 0 01-.146-.363.536.536 0 01.19-.352A7.884 7.884 0 0110.341.489 7.214 7.214 0 0113 0c.945 0 1.832.162 2.66.489a7.888 7.888 0 012.246 1.346c.114.103.177.22.19.352a.44.44 0 01-.146.363.483.483 0 01-.36.156.637.637 0 01-.378-.139 6.776 6.776 0 00-1.85-1.126C14.655 1.146 13.867.999 13 1z"
        fill={color}
        stroke={color}
        strokeWidth={0.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="router-clip">
        <path fill="#fff" d="M0 0H18V18H0z" />
      </clipPath>
    </defs>
  </svg>
);

const CheckIcon = () => (
	<svg width="11" height="9" viewBox="0 0 11 9" fill="none">
		<path
			d="M1 4L4 7.5L10 1"
			stroke="white"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const ChevronRight = ({ color = "currentColor" }) => (
	<svg
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d="M9 18l6-6-6-6" />
	</svg>
);

const CloseIcon = ({ size = 14, color }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2.5"
		strokeLinecap="round"
	>
		<path d="M18 6L6 18M6 6l12 12" />
	</svg>
);

const InfoIcon = () => (
	<svg
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke="#c9a84c"
		strokeWidth="2"
		strokeLinecap="round"
	>
		<circle cx="12" cy="12" r="10" />
		<path d="M12 16v-4M12 8h.01" />
	</svg>
);

const SuccessCircleIcon = ({ size = 18 }) => (
	<svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<circle cx="12" cy="12" r="11" fill="#22c55e" />
		<path
			d="M7 12l3.5 3.5L17 9"
			stroke="white"
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const FailureCircleIcon = ({ size = 18 }) => (
	<svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<circle cx="12" cy="12" r="11" fill="#ef4444" />
		<path d="M8 8l8 8M16 8l-8 8" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
	</svg>
);

const RouterFailedIllustration = () => (
	<svg width="110" height="110" viewBox="0 0 110 110" fill="none">
		<circle cx="55" cy="55" r="55" fill="#f5ede0" />
		<rect
			x="28"
			y="60"
			width="54"
			height="18"
			rx="5"
			fill="none"
			stroke="#b0907a"
			strokeWidth="2.5"
		/>
		<circle cx="38" cy="69" r="2.5" fill="#b0907a" />
		<circle cx="48" cy="69" r="2.5" fill="#b0907a" />
		<circle cx="58" cy="69" r="2.5" fill="#b0907a" />
		<path d="M38 60V48" stroke="#b0907a" strokeWidth="2.5" strokeLinecap="round" />
		<path d="M55 60V48" stroke="#b0907a" strokeWidth="2.5" strokeLinecap="round" />
		<path d="M72 60V48" stroke="#b0907a" strokeWidth="2.5" strokeLinecap="round" />
		<path
			d="M41 44c0-7.7 6.3-14 14-14s14 6.3 14 14"
			stroke="#b0907a"
			strokeWidth="2.5"
			strokeLinecap="round"
			fill="none"
		/>
		<path
			d="M46 48.5c0-5 4-9 9-9s9 4 9 9"
			stroke="#b0907a"
			strokeWidth="2.5"
			strokeLinecap="round"
			fill="none"
		/>
		<line
			x1="30"
			y1="30"
			x2="80"
			y2="80"
			stroke="#ef4444"
			strokeWidth="3.5"
			strokeLinecap="round"
		/>
	</svg>
);

const RouterSummaryIllustration = () => (
	<svg width="100" height="100" viewBox="0 0 100 100" fill="none">
		<circle cx="50" cy="50" r="50" fill="#f5ede0" />
		<rect
			x="28"
			y="30"
			width="38"
			height="46"
			rx="5"
			fill="white"
			stroke="#c9a84c"
			strokeWidth="2"
		/>
		<rect x="38" y="26" width="18" height="8" rx="4" fill="#c9a84c" />
		<line
			x1="35"
			y1="44"
			x2="59"
			y2="44"
			stroke="#e0d8c8"
			strokeWidth="2"
			strokeLinecap="round"
		/>
		<line
			x1="35"
			y1="52"
			x2="55"
			y2="52"
			stroke="#e0d8c8"
			strokeWidth="2"
			strokeLinecap="round"
		/>
		<line
			x1="35"
			y1="60"
			x2="52"
			y2="60"
			stroke="#e0d8c8"
			strokeWidth="2"
			strokeLinecap="round"
		/>
		<circle cx="65" cy="62" r="12" fill="#22c55e" />
		<path
			d="M59 62l4 4 7-7"
			stroke="white"
			strokeWidth="2.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<circle cx="35" cy="72" r="10" fill="#ef4444" />
		<path d="M30 67l10 10M40 67l-10 10" stroke="white" strokeWidth="2" strokeLinecap="round" />
	</svg>
);

const NoDeviceIllustration = () => (
	<svg width="80" height="80" viewBox="0 0 80 80" fill="none">
		<circle cx="40" cy="40" r="40" fill="#f0ebe0" />
		<rect
			x="20"
			y="44"
			width="40"
			height="14"
			rx="4"
			fill="none"
			stroke="#c9a84c"
			strokeWidth="2"
		/>
		<circle cx="28" cy="51" r="2" fill="#c9a84c" />
		<circle cx="36" cy="51" r="2" fill="#c9a84c" />
		<circle cx="44" cy="51" r="2" fill="#c9a84c" />
		<path d="M28 44V34" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" />
		<path d="M40 44V34" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" />
		<path d="M52 44V34" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" />
		<path
			d="M31 30c0-5 4-9 9-9s9 4 9 9"
			stroke="#c9a84c"
			strokeWidth="2"
			strokeLinecap="round"
			fill="none"
		/>
		<path
			d="M34.5 33.5c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5"
			stroke="#c9a84c"
			strokeWidth="2"
			strokeLinecap="round"
			fill="none"
		/>
	</svg>
);

// ─── Checkbox ─────────────────────────────────────────────────────────────────
const Checkbox = ({ checked, indeterminate = false, onChange, disabled = false }) => (
	<button
		{...elementProps("RouterListScreen_Button1")}
		onClick={(e) => {
			e.stopPropagation();
			!disabled && onChange(!checked);
		}}
		style={{
			width: 18,
			height: 18,
			borderRadius: 4,
			border: `1px solid ${checked || indeterminate ? "#c9a84c" : "#d0cfc8"}`,
			background: checked || indeterminate ? "#c9a84c" : "transparent",
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			cursor: disabled ? "default" : "pointer",
			flexShrink: 0,
			transition: "all 0.15s ease",
		}}
	>
		{checked && <CheckIcon />}
		{indeterminate && !checked && (
			<div style={{ width: 8, height: 2, background: "white", borderRadius: 1 }} />
		)}
	</button>
);

// ─── Spinner ──────────────────────────────────────────────────────────────────
const Spinner = ({ size = 28, color = "#c9a84c" }) => (
	<div
		style={{
			width: size,
			height: size,
			border: `3px solid #e8dcc8`,
			borderTop: `3px solid ${color}`,
			borderRadius: "50%",
			animation: "spin 0.8s linear infinite",
			flexShrink: 0,
		}}
	/>
);

// ─── Drawer Shell ─────────────────────────────────────────────────────────────
function DrawerShell({ onClose, children }) {
	return (
		<div style={S.overlay} onClick={onClose} {...elementProps("RouterList_Modal")}>
			<div style={S.drawer} onClick={(e) => e.stopPropagation()}>
				{children}
			</div>
		</div>
	);
}

// ─── Panel 1: Selected Devices ────────────────────────────────────────────────
function SelectedDevicesPanel({
	selectedByRouter,
	onClose,
	onBack,
	onProceed,
	onRemove,
	theme,
}) {
	const total = selectedByRouter.reduce((s, r) => s + r.devices.length, 0);
	return (
		<>
			<div
				style={{
					...S.drawerHeader,
					borderBottom: `1px solid ${theme.colors.divider1}`,
					background: theme.colors.card1,
				}}
			>
				<div>
					<h2 style={{ ...S.drawerTitle, color: theme.colors.textPrimary }}>
						Selected Devices ({total})
					</h2>
					<p style={{ ...S.drawerSub, color: theme.colors.textSecondary }}>
						Across {selectedByRouter.length} router{selectedByRouter.length !== 1 ? "s" : ""}
					</p>
				</div>
				<button {...elementProps("RouterListScreen_Close_Button")} style={S.iconBtn} onClick={onClose}>
					<CloseIcon size={16} color={theme.colors.textPrimary} />
				</button>
			</div>
			<div style={{ ...S.drawerBody, background: theme.colors.card1 }}>
				{selectedByRouter.map((r) => (
					<div key={r.router_ssid} style={{ marginBottom: 16 }}>
						<div style={S.routerGroupLabel}>{r.router_ssid}</div>
						{r.devices.map((d, i) => {
							const initials = d.name
								.split(" ")
								.slice(0, 2)
								.map((w) => w[0])
								.join("")
								.toUpperCase();
							return (
								<div
									key={d._id}
									style={{ ...S.selectedDeviceRow, background: theme.colors.primaryLight }}
								>
									<div style={{ ...S.deviceAvatar, background: theme.colors.primaryBrand }}>
										{initials.slice(0, 2)}
									</div>
									<div style={{ flex: 1 }}>
										<div style={{ ...S.deviceName, color: theme.colors.primaryBrand }}>{d.name}</div>
										<div style={{ ...S.deviceLoc, color: theme.colors.textSecondary }}>
											{d.location_details.slice(0, 2).join(" > ")}
										</div>
									</div>
									<button {...elementProps("RouterListScreen_Button3")} style={S.iconBtn} onClick={() => onRemove(d._id)}>
										<CloseIcon size={12} color={theme.colors.textPrimary} />
									</button>
								</div>
							);
						})}
					</div>
				))}
			</div>
			<div
				style={{
					...S.drawerFooter,
					background: theme.colors.card1,
					borderTop: `1px solid ${theme.colors.divider1}`,
				}}
			>
				<button
					{...elementProps("RouterListScreen_Back_Button")}
					style={{
						...S.cancelBtn,
						background: theme.colors.card1,
						border: `1px solid ${theme.colors.divider1}`,
						color: theme.colors.textSecondary,
					}}
					onClick={onBack}
				>
					Back
				</button>
				<button
					{...elementProps("RouterListScreen_Proceed_Button")}
					style={{ ...S.nextBtn, background: theme.colors.primaryBrand }}
					onClick={onProceed}
				>
					Proceed
				</button>
			</div>
		</>
	);
}

// ─── Panel 2: Router Form ─────────────────────────────────────────────────────
function RouterFormPanel({
	formData,
	setFormData,
	selectedByRouter,
	onBack,
	onSubmit,
	onClose,
	submitting,
	theme,
}) {
	const total = selectedByRouter.reduce((s, r) => s + r.devices.length, 0);
	const [showPassword, setShowPassword] = useState(false);

	return (
		<>
			<div
				style={{
					...S.drawerHeader,
					borderBottom: `1px solid ${theme.colors.divider1}`,
					background: theme.colors.card1,
				}}
			>
				<div>
					<h2 style={{ ...S.drawerTitle, color: theme.colors.textPrimary }}>
						Selected Devices ({total})
					</h2>
					<p style={{ ...S.drawerSub, color: theme.colors.textSecondary }}>
						Across {selectedByRouter.length} router{selectedByRouter.length !== 1 ? "s" : ""}
					</p>
				</div>
				<button {...elementProps("RouterListScreen_Button6")} style={S.iconBtn} onClick={!submitting ? onClose : undefined}>
					<CloseIcon size={16} color={theme.colors.textPrimary} />
				</button>
			</div>
			<div style={{ ...S.drawerBody, background: theme.colors.card1 }}>
				<p style={{ ...S.routerGroupLabel, marginBottom: 14, color: theme.colors.textSecondary }}>
					To Provide Internet To The Device
				</p>
				<div style={S.formGroup}>
					<label style={{ ...S.formLabel, color: theme.colors.textPrimary }}>Router</label>
					<input
						style={{
							...S.formInput,
							background: theme.colors.card2,
							borderColor: theme.colors.divider1,
							color: theme.colors.textPrimary,
						}}
						value={formData.ssid}
						onChange={(e) => setFormData((p) => ({ ...p, ssid: e.target.value }))}
						placeholder="Router name / SSID"
						disabled={submitting}
						{...elementProps("RouterList_SSIDInput")}
					/>
				</div>
				<div style={S.formGroup}>
					<label style={{ ...S.formLabel, color: theme.colors.textPrimary }}>Password</label>
					<div style={{ position: "relative" }}>
						<input
							type={showPassword ? "text" : "password"}
							style={{
								...S.formInput,
								background: theme.colors.card2,
								borderColor: theme.colors.divider1,
								color: theme.colors.textPrimary,
								paddingRight: 40, // make room for the icon
							}}
							value={formData.password}
							onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
							placeholder="Enter Password"
							disabled={submitting}
							{...elementProps("RouterList_PasswordInput")}
						/>
						<button
							{...elementProps("RouterListScreen_Button_Button")}
							type="button"
							onClick={() => setShowPassword((prev) => !prev)}
							disabled={submitting}
							style={{
								position: "absolute",
								right: 20,
								top: "50%",
								transform: "translateY(-50%)",
								background: "none",
								border: "none",
								padding: 0,
								cursor: submitting ? "not-allowed" : "pointer",
								color: theme.colors.textSecondary,
								display: "flex",
								alignItems: "center",
								opacity: submitting ? 0.4 : 1,
							}}
						>
							{!showPassword ? (
								// Eye-off icon (hide)
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width="18"
									height="18"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
								>
									<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
									<path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
									<line x1="1" y1="1" x2="23" y2="23" />
								</svg>
							) : (
								// Eye icon (show)
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width="18"
									height="18"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
								>
									<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
									<circle cx="12" cy="12" r="3" />
								</svg>
							)}
						</button>
					</div>
				</div>
				<div
					style={{
						...S.infoBox,
						background: theme.colors.primaryLight,
						borderColor: theme.colors.primaryLight,
					}}
				>
					<InfoIcon />
					<span style={{ ...S.infoText, color: theme.colors.primaryBrand }}>
						The Innomate device only supports 2.4GHz routers. Ensure to connect to a 2.4GHz router.
					</span>
				</div>
				<div
					style={{
						...S.infoBox,
						background: theme.colors.primaryLight,
						borderColor: theme.colors.primaryLight,
					}}
				>
					<InfoIcon />
					<span style={{ ...S.infoText, color: theme.colors.primaryBrand }}>
						Make sure the router should be powered on during the setup. This router has been sent to
						your device.
					</span>
				</div>

				{/* Inline loader shown while waiting for event emitter response */}
				{submitting && (
					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: 12,
							marginTop: 20,
							padding: "14px 16px",
							background: "#fffbf0",
							borderRadius: 20,
							border: "1px solid #f0e8cc",
						}}
					>
						<Spinner size={20} />
						<div>
							<div
								style={{
									fontSize: 13,
									color: theme.colors.primaryBrand,
									// fontFamily: "system-ui, sans-serif",
								}}
							>
								Configuring routers...
							</div>
							<div
								style={{
									fontSize: 12,
									color: !theme.colors.textPrimary,
									// fontFamily: "system-ui, sans-serif",
									marginTop: 2,
								}}
							>
								Please wait while devices are being updated.
							</div>
						</div>
					</div>
				)}
			</div>
			<div
				style={{
					...S.drawerFooter,
					background: theme.colors.card1,
					borderTop: `1px solid ${theme.colors.divider1}`,
				}}
			>
				<button
					{...elementProps("RouterListScreen_Button8")}
					style={{
						...S.cancelBtn,
						background: theme.colors.card1,
						border: `1px solid ${theme.colors.divider1}`,
						color: theme.colors.textSecondary,
					}}
					onClick={!submitting ? onBack : undefined}
					disabled={submitting}
				>
					Back
				</button>
				<button
					{...elementProps("RouterListScreen_Button9")}
					style={{
						...S.nextBtn,
						opacity: submitting ? 0.7 : 1,
						display: "flex",
						alignItems: "center",
						gap: 8,
						minWidth: 100,
						justifyContent: "center",
						background: theme.colors.primaryBrand,
					}}
					onClick={!submitting ? onSubmit : undefined}
					disabled={submitting}
				>
					{submitting ? (
						<>
							<Spinner size={15} color="white" />
							Submitting
						</>
					) : (
						"Submit"
					)}
				</button>
			</div>
		</>
	);
}

// ─── Panel 3: Router Update Failed ───────────────────────────────────────────
function RouterUpdateFailedPanel({ onClose, onBack, theme }) {
	return (
		<>
			<div
				style={{
					...S.drawerHeader,
					borderBottom: `1px solid ${theme.colors.divider1}`,
					background: theme.colors.card1,
				}}
			>
				<div>
					<h2 style={{ ...S.drawerTitle, color: theme.colors.textPrimary }}>
						Router Update Failed
					</h2>
				</div>
				<button {...elementProps("RouterListScreen_Close_Button")} style={S.iconBtn} onClick={onClose}>
					<CloseIcon size={16} color={theme.colors.textPrimary} />
				</button>
			</div>
			<div
				style={{
					...S.drawerBody,
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					justifyContent: "center",
					gap: 24,
					paddingTop: 48,
					background: theme.colors.card1,
				}}
			>
				<RouterFailedIllustration />
				<p
					style={{
						textAlign: "center",
						// color: "#797979",
						fontSize: 13,
						// fontFamily: "system-ui, sans-serif",
						lineHeight: 1.7,
						maxWidth: 270,
						color: theme.colors.textSecondary,
					}}
				>
					Possible Failure Reasons
					<br />
					Power lost, Out of signal range, Connection timeout.
				</p>
			</div>
			<div
				style={{
					...S.drawerFooter,
					background: theme.colors.card1,
					borderTop: `1px solid ${theme.colors.divider1}`,
				}}
			>
				<button
					{...elementProps("RouterListScreen_Back_Button")}
					style={{
						...S.nextBtn,
						flex: 1,
						textAlign: "center",
						background: theme.colors.primaryBrand,
					}}
					onClick={onBack}
				>
					Back
				</button>
			</div>
		</>
	);
}

// ─── Panel 4: Router Update Summary (overview) ───────────────────────────────
// Mirrors RN RouterBothImmediateLaterUpdateStatus / RouterImmediateUpdateStatus
function RouterUpdateSummaryPanel({ summaryData, onClose, onDone, onViewDetails, theme }) {
	const summary = summaryData?.[0] || {};
	const successCount = summary.success_count ?? 0;
	const failedCount = summary.failed_count ?? 0;
	const hasSuccess = successCount > 0;
	const hasFailed = failedCount > 0;
	const hasWaiting = (summary.success_devices || []).some((d) => d.immediate === false);

	return (
		<>
			<div
				style={{
					...S.drawerHeader,
					borderBottom: `1px solid ${theme.colors.divider1}`,
					background: theme.colors.card1,
				}}
			>
				<div>
					<h2 style={{ ...S.drawerTitle, color: theme.colors.textPrimary }}>
						Routine Update Summary
					</h2>
				</div>
				<button {...elementProps("RouterListScreen_Close_Button")} style={S.iconBtn} onClick={onClose}>
					<CloseIcon size={16} color={theme.colors.textPrimary} />
				</button>
			</div>
			<div
				style={{
					...S.drawerBody,
					background: theme.colors.card1,
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					justifyContent: "center",
					paddingTop: 24,
					paddingBottom: 16,
				}}
			>
				<div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
					<RouterSummaryIllustration />
				</div>

				{/* Deferred update notice */}
				{hasWaiting && (
					<p
						style={{
							textAlign: "center",
							// color: "#797979",
							fontSize: 13,
							// fontFamily: "system-ui, sans-serif",
							lineHeight: 1.65,
							marginBottom: 16,
							color: theme.colors.textSecondary,
						}}
					>
						Your device will update the SSID and password shortly. Please change your router's SSID
						and password now. The device will try to reconnect within a few minutes after you make
						these changes.
					</p>
				)}

				{/* Count summary */}
				<p
					style={{
						textAlign: "center",
						fontWeight: 600,
						fontSize: 13,
						// color: "#4a4a4a",
						// fontFamily: "system-ui, sans-serif",
						marginBottom: 10,
						color: theme.colors.textPrimary,
					}}
				>
					The update process has
				</p>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 8,
						marginBottom: 16,
					}}
				>
					{hasSuccess && (
						<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
							<SuccessCircleIcon size={18} />
							<span
								style={{
									fontSize: 13,
									// fontFamily: "system-ui, sans-serif",
									color: theme.colors.textPrimary,
								}}
							>
								{successCount} device{successCount !== 1 ? "s" : ""} connected
							</span>
						</div>
					)}
					{hasFailed && (
						<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
							<FailureCircleIcon size={18} />
							<span
								style={{
									fontSize: 13,
									// fontFamily: "system-ui, sans-serif",
									color: theme.colors.textPrimary,
								}}
							>
								{failedCount} device{failedCount !== 1 ? "s" : ""} not connected
							</span>
						</div>
					)}
				</div>

				{/* Failure reasons */}
				{hasFailed && (
					<div
						style={{
							background: theme.colors.primaryLight,
							border: "1px solid #f0e0c0",
							borderRadius: 10,
							padding: "12px 14px",
							marginBottom: 14,
						}}
					>
						<p
							style={{
								textAlign: "center",
								fontSize: 13,
								color: theme.colors.primaryBrand,
								// fontFamily: "system-ui, sans-serif",
								marginBottom: 6,
							}}
						>
							Possibility of Failure Reasons
						</p>
						<p
							style={{
								textAlign: "center",
								fontSize: 12,
								color: theme.colors.textSecondary,
								// fontFamily: "system-ui, sans-serif",
								lineHeight: 1.5,
							}}
						>
							SSID Or Password Incorrect Power lost, Out of signal range, Connection timeout.
						</p>
					</div>
				)}

				{/* Note box */}
				<div
					style={{
						background: theme.colors.primaryLight,
						border: `1px solid ${theme.colors.primaryLight}`,
						borderRadius: 10,
						padding: "12px 14px",
					}}
				>
					<p
						style={{
							fontSize: 12,
							color: theme.colors.primaryBrand,
							// fontFamily: "system-ui, sans-serif",
							lineHeight: 1.65,
							margin: 0,
						}}
					>
						<strong>Note:</strong> If not connected with your new SSID/password, please try again.
					</p>
				</div>
			</div>
			<div
				style={{
					...S.drawerFooter,
					background: theme.colors.card1,
					borderTop: `1px solid ${theme.colors.divider1}`,
				}}
			>
				<button
					{...elementProps("RouterListScreen_ViewDetails_Button")}
					style={{
						...S.cancelBtn,
						background: theme.colors.card1,
						border: `1px solid ${theme.colors.divider1}`,
						color: theme.colors.textSecondary,
					}}
					onClick={onViewDetails}
				>
					View Details
				</button>
				<button {...elementProps("RouterListScreen_Done_Button")} style={{ ...S.nextBtn, background: theme.colors.primaryBrand }} onClick={onDone}>
					Done
				</button>
			</div>
		</>
	);
}

// ─── Panel 5: Router Update Details ──────────────────────────────────────────
// Mirrors RN RouterUpdateSummary_Screen — partitions devices into failed/updated/waiting
function RouterUpdateDetailsPanel({ summaryData, onBack, onClose, onDone, theme }) {
	const summary = summaryData?.[0] || {};
	const totalAll = (summary.success_count ?? 0) + (summary.failed_count ?? 0);

	// Partition — same logic as RN RouterUpdateSummary_Screen useMemo
	const failed = (summary.failed_devices || []).map((d) => ({ ...d, group: "FAILED" }));
	const updated = [];
	const waiting = [];
	(summary.success_devices || []).forEach((d) => {
		if (d.immediate === false) waiting.push({ ...d, group: "WAITING" });
		else updated.push({ ...d, group: "UPDATED" });
	});

	const DeviceRow = ({ item, theme }) => {
		const isFailed = item.group === "FAILED";
		const isWaiting = item.group === "WAITING";
		return (
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: 12,
					padding: "18px 14px",
					borderRadius: 20,
					marginBottom: 6,
					background: isFailed
						? theme.colors.redVeryLight
						: isWaiting
							? theme.colors.primaryLight
							: theme.colors.greenLight,
					// border: `1px solid ${isFailed ? "#fcd4d4" : isWaiting ? "#f0e8cc" : "#bbf7d0"}`,
				}}
			>
				{isFailed ? <FailureCircleIcon size={20} /> : <SuccessCircleIcon size={20} />}
				<div style={{ flex: 1, minWidth: 0 }}>
					<div
						style={{
							fontSize: 14,
							fontWeight: 600,
							color: theme.colors.textPrimary,
							// fontFamily: "system-ui, sans-serif",
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
						}}
					>
						{item.name || "Device"}
					</div>
					<div
						style={{
							fontSize: 12,
							color: theme.colors.textSecondary,
							// fontFamily: "system-ui, sans-serif",
							marginTop: 2,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
						}}
					>
						{(item.location_details || []).join(" > ")}
					</div>
				</div>
			</div>
		);
	};

	const Section = ({ title, items, accent, theme }) => {
		if (!items.length) return null;
		return (
			<div style={{ marginBottom: 20 }}>
				<div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
					<span
						style={{
							fontSize: 13,
							color: accent,
							// fontFamily: "system-ui, sans-serif",
							textTransform: "uppercase",
							letterSpacing: "0.4px",
						}}
					>
						{title}
					</span>
					<span
						style={{
							fontSize: 12,
							color: theme.colors.textSecondary,
							// fontFamily: "system-ui, sans-serif",
						}}
					>
						({items.length})
					</span>
				</div>
				{items.map((d, i) => (
					<DeviceRow key={d._id || d.serial_no || i} item={d} theme={theme} />
				))}
			</div>
		);
	};

	return (
		<>
			<div
				style={{
					...S.drawerHeader,
					borderBottom: `1px solid ${theme.colors.divider1}`,
					background: theme.colors.card1,
				}}
			>
				<div>
					<h2 style={{ ...S.drawerTitle, color: theme.colors.textPrimary }}>Status</h2>
					<p style={{ ...S.drawerSub, color: theme.colors.textSecondary }}>
						{summary.router_ssid} : {summary.success_count ?? 0}/{totalAll}
					</p>
				</div>
				<button {...elementProps("RouterListScreen_Close_Button")} style={S.iconBtn} onClick={onClose}>
					<CloseIcon size={16} color={theme.colors.textPrimary} />
				</button>
			</div>
			<div style={{ ...S.drawerBody, background: theme.colors.card1 }}>
				<Section title="Failed" items={failed} accent={theme.colors.textSecondary} theme={theme} />
				<Section
					title="Connected"
					items={updated}
					accent={theme.colors.textSecondary}
					theme={theme}
				/>
				<Section
					title="Waiting for update"
					items={waiting}
					accent={theme.colors.textSecondary}
					theme={theme}
				/>
				{failed.length === 0 && updated.length === 0 && waiting.length === 0 && (
					<p
						style={{
							textAlign: "center",
							color: theme.colors.textSecondary,
							fontSize: 13,
							// fontFamily: "system-ui, sans-serif",
							paddingTop: 40,
						}}
					>
						No device details available.
					</p>
				)}
			</div>
			<div
				style={{
					...S.drawerFooter,
					background: theme.colors.card1,
					borderTop: `1px solid ${theme.colors.divider1}`,
				}}
			>
				{/* Back goes to summary, not to form — mirrors RN navigation stack */}
				<button
					{...elementProps("RouterListScreen_Back_Button")}
					style={{
						...S.cancelBtn,
						background: theme.colors.card1,
						border: `1px solid ${theme.colors.divider1}`,
						color: theme.colors.textSecondary,
					}}
					onClick={onBack}
				>
					Back
				</button>
				<button {...elementProps("RouterListScreen_Done_Button")} style={S.nextBtn} onClick={onDone}>
					Done
				</button>
			</div>
		</>
	);
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
// Drawer state machine:
//   "closed" → "selected" → "form" → (submitting inline) →
//   "failed" | "summary" → "details"
// Back navigation: details → summary, summary/failed → closed, form → selected, selected → closed

export default function RouterList_Screen() {
	const { theme } = useTheme();
	const user_id = useSelector((state) => state.user_state.user_id);
	const [routers, setRouters] = useState([]);
	const [deviceMap, setDeviceMap] = useState({});
	const [loading, setLoading] = useState(true);
	const [selectedRouter, setSelectedRouter] = useState(null);
	const [multiSelectMode, setMultiSelectMode] = useState(false);
	const [checkedRouters, setCheckedRouters] = useState({});
	const [checkedDevices, setCheckedDevices] = useState({});
	const [loadingDevices, setLoadingDevices] = useState({});

	// "closed" | "selected" | "form" | "failed" | "summary" | "details"
	const [drawerView, setDrawerView] = useState("closed");
	const [submitting, setSubmitting] = useState(false);
	const [summaryData, setSummaryData] = useState(null);
	const [formData, setFormData] = useState({ ssid: "", password: "" });
	const [networkError, setNetworkError] = useState(null);

	const noDeviceConnectStatus = useRef(null);
	const noDeviceConnectTimeout = useRef(null);
	const updateTimeout = useRef(null);
	const immConFlgStatus = useRef(null);

	// Refs to keep latest values accessible inside stable event-emitter callbacks
	const formDataRef = useRef(formData);
	useEffect(() => {
		formDataRef.current = formData;
	}, [formData]);
	const routersRef = useRef(routers);
	useEffect(() => {
		routersRef.current = routers;
	}, [routers]);
	const deviceMapRef = useRef(deviceMap);
	useEffect(() => {
		deviceMapRef.current = deviceMap;
	}, [deviceMap]);

	// ── routerUpdateTimeout: fires if no emitter response within 45s ──────────
	const routerUpdateTimeout = useCallback(() => {
		setSubmitting(false);
		setDrawerView("failed");
	}, []);

	// ── routerChangeUpdateStatus: handles emitter event from server ───────────
	// Mirrors RN routerChangeUpdateStatus logic
	const routerChangeUpdateStatus = useCallback(async (data) => {
		// data = {
		// 	device_status: [{ serial_no: "SMZ00020260219TH", status: true, immediate: false }],
		// 	device_status: [{ serial_no: "SPL00020260313IA", status: true, immediate: false }],
		// };
		if (updateTimeout.current) {
			clearTimeout(updateTimeout.current);
			updateTimeout.current = null;
		}
		// Case: server says no device is connected → failed screen
		if (data?.device_status === "no_device_connected") {
			noDeviceConnectStatus.current = true;
			setSubmitting(false);
			setDrawerView("failed");
			return;
		}

		if (!Array.isArray(data?.device_status) || data?.device_status?.length === 0) return;

		// Update status for immediately-connected serials
		const serialList = data.device_status.reduce((acc, d) => {
			if (d?.status && d?.immediate) acc.push(d.serial_no);
			return acc;
		}, []);

		if (serialList.length > 0) {
			try {
				await updateRouterStatus({
					serial_list: serialList,
					router_mac: "00:00:00:00:00:00",
					router_ssid: formDataRef.current.ssid,
				});
			} catch (_) {
				/* non-fatal */
			}
		}
		const routersWithDevices = routersRef.current.map((r) => ({
			...r,
			dev_list: deviceMapRef.current[r.router_ssid] || [],
		}));
		// Build summary details using shared helper
		const { details } = processAndSendDeviceData(
			routersWithDevices,
			data.device_status,
			formDataRef.current.ssid,
		);
		setSubmitting(false);
		setSummaryData(details);
		setDrawerView("summary");
	}, []);

	const fetchRouterList = () => {
		setNetworkError(null);
		setLoading(true);
		getRouterList(getUserBasedPayload())
			.then((res) => {
				if (!res) throw new Error("Network error");
				setRouters(res || []);
				if (res?.length) {
					const router_ssid = res[0].router_ssid;
					setSelectedRouter(router_ssid);
					setLoadingDevices((p) => ({ ...p, [router_ssid]: true }));
					return getDevicesByRouter([{ router_ssid }], getUserBasedPayload()).then((data) => {
						if (!data) throw new Error("Network error");
						const map = {};
						data.forEach((d) => {
							map[d.router_ssid] = d.dev_list;
						});
						setDeviceMap(map);
						setLoadingDevices((p) => ({ ...p, [router_ssid]: false }));
						setLoading(false);
					});
				} else {
					setLoading(false);
				}
			})
			.catch((err) => {
				setNetworkError(err instanceof Error ? err : new Error("Network error"));
				setLoading(false);
			});
	};

	// ── Mount: subscribe to event emitter + load routers ─────────────────────
	useEffect(() => {
		appEventEmitter.on("router_change_update_status", routerChangeUpdateStatus);
		fetchRouterList();
		return () => {
			appEventEmitter.off("router_change_update_status", routerChangeUpdateStatus);
			if (updateTimeout.current) clearTimeout(updateTimeout.current);
			if (noDeviceConnectTimeout.current) clearTimeout(noDeviceConnectTimeout.current);
		};
	}, [routerChangeUpdateStatus]);

	// ── Lazy load devices for a router ────────────────────────────────────────
	const loadDevices = useCallback(
		(router_ssid) => {
			if (deviceMap[router_ssid]) return;
			setLoadingDevices((p) => ({ ...p, [router_ssid]: true }));
			getDevicesByRouter([{ router_ssid }], getUserBasedPayload()).then((data) => {
				setDeviceMap((p) => {
					const next = { ...p };
					data.forEach((d) => {
						next[d.router_ssid] = d.dev_list;
					});
					return next;
				});
				setLoadingDevices((p) => ({ ...p, [router_ssid]: false }));
			});
		},
		[deviceMap],
	);

	// ── Selection handlers ────────────────────────────────────────────────────
	const handleRouterClick = (ssid) => {
		if (multiSelectMode) {
			const newVal = !checkedRouters[ssid];
			setCheckedRouters((p) => ({ ...p, [ssid]: newVal }));
			const devs = deviceMap[ssid] || [];
			if (!deviceMap[ssid]) loadDevices(ssid);
			setCheckedDevices((p) => {
				const next = { ...p };
				devs.forEach((d) => {
					next[d._id] = newVal;
				});
				return next;
			});
		} else {
			setSelectedRouter(ssid);
			loadDevices(ssid);
		}
	};

	const handleDeviceCheck = (deviceId, val, routerSsid) => {
		setCheckedDevices((p) => ({ ...p, [deviceId]: val }));
		if (multiSelectMode) {
			const devs = deviceMap[routerSsid] || [];
			const newChecked = { ...checkedDevices, [deviceId]: val };
			const anyChecked = devs.some((d) => newChecked[d._id]);
			if (!anyChecked && checkedRouters[routerSsid]) {
				setCheckedRouters((p) => ({ ...p, [routerSsid]: false }));
			}
		}
	};

	const currentDevices = deviceMap[selectedRouter] || [];
	const currentCheckedCount = currentDevices.filter((d) => checkedDevices[d._id]).length;
	const currentAllChecked =
		currentDevices.length > 0 && currentCheckedCount === currentDevices.length;
	const currentIndeterminate = currentCheckedCount > 0 && !currentAllChecked;

	const toggleSelectAllDevices = () => {
		const newVal = !currentAllChecked;
		const next = { ...checkedDevices };
		currentDevices.forEach((d) => {
			next[d._id] = newVal;
		});
		setCheckedDevices(next);
		if (multiSelectMode) setCheckedRouters((p) => ({ ...p, [selectedRouter]: newVal }));
	};

	const toggleSelectAllRouters = () => {
		const allChecked = routers.every((r) => checkedRouters[r.router_ssid]);
		const newVal = !allChecked;
		const newRouterChecks = {};
		routers.forEach((r) => {
			newRouterChecks[r.router_ssid] = newVal;
		});
		setCheckedRouters(newRouterChecks);
		const nextDevices = { ...checkedDevices };
		routers.forEach((r) => {
			(deviceMap[r.router_ssid] || []).forEach((d) => {
				nextDevices[d._id] = newVal;
			});
		});
		setCheckedDevices(nextDevices);
		routers.forEach((r) => {
			if (!deviceMap[r.router_ssid]) loadDevices(r.router_ssid);
		});
	};

	const allRoutersChecked =
		routers.length > 0 && routers.every((r) => checkedRouters[r.router_ssid]);
	const someRoutersChecked = routers.some((r) => checkedRouters[r.router_ssid]);
	const totalSelectedDevices = Object.values(checkedDevices).filter(Boolean).length;
	const selectedRoutersCount = Object.values(checkedRouters).filter(Boolean).length;

	const getSelectedByRouter = () => {
		const result = [];
		routers.forEach((r) => {
			const devs = (deviceMap[r.router_ssid] || []).filter((d) => checkedDevices[d._id]);
			if (devs.length) result.push({ router_ssid: r.router_ssid, devices: devs });
		});
		return result;
	};

	const routerCheckedCount = (ssid) =>
		(deviceMap[ssid] || []).filter((d) => checkedDevices[d._id]).length;
	const removeDevice = (deviceId) => setCheckedDevices((p) => ({ ...p, [deviceId]: false }));

	const canNext = multiSelectMode ? totalSelectedDevices > 0 : currentCheckedCount > 0;
	const displayCount = multiSelectMode ? totalSelectedDevices : currentCheckedCount;
	const displayRouterCount = multiSelectMode ? selectedRoutersCount : 1;

	// ── Submit ────────────────────────────────────────────────────────────────
	const handleRouterModify = async () => {
		try {
			const hasEmojiInSSID = hasEmoji(formData?.ssid);
			const hasEmojiInPassword = hasEmoji(formData?.password);
			if (hasEmojiInPassword || hasEmojiInSSID) {
				toastError(
					"Wi-Fi networks with emoji passwords are not supported. Please change the Wi-Fi password and try again",
				);
				return;
			}
			if (formData.ssid.trim() === "") {
				toastError("SSID field cannot be empty");
				return;
			}

			// Reset stale refs
			if (noDeviceConnectStatus.current) noDeviceConnectStatus.current = false;
			if (noDeviceConnectTimeout.current) {
				clearTimeout(noDeviceConnectTimeout.current);
				noDeviceConnectTimeout.current = null;
			}
			if (updateTimeout.current) {
				clearTimeout(updateTimeout.current);
				updateTimeout.current = null;
			}

			setSubmitting(true);

			const deviceInfoPromises = [];
			let allFlagsZero = true;
			const selectedByRouter = getSelectedByRouter();

			for (let i = 0; i < selectedByRouter.length; i++) {
				const router = selectedByRouter[i]; // { router_ssid, devices[] }
				const devList = router.devices; // FIXED: was router.dev_list
				const isMatchingRouter =
					router.router_ssid?.toLowerCase() === formData.ssid?.toLowerCase();
				const immConFlag = isMatchingRouter ? 0 : 1;
				if (immConFlag !== 0) allFlagsZero = false;

				for (let j = 0; j < devList.length; j++) {
					const { frame } = await wifi_config_encode(
						"00:00:00:00:00:00",
						formData.ssid,
						formData.password,
						2,
						devList[j].app_id,
						immConFlag,
					);
					deviceInfoPromises.push({
						serial_no: devList[j].serial_no,
						frame,
						immediate: immConFlag,
					});
				}
			}

			if (deviceInfoPromises.length === 0) {
				setSubmitting(false);
				toastError("No devices found");
				return;
			}

			await handleProceedModify({
				user_id: user_id,
				device_info: deviceInfoPromises,
				req_id: Date.now(),
				router_mac: "00:00:00:00:00:00",
				router_ssid: formData.ssid,
			});

			immConFlgStatus.current = allFlagsZero;

			// Start 45s watchdog — if emitter never fires, show failed
			updateTimeout.current = setTimeout(() => routerUpdateTimeout(), 45000);

			// Remains in "submitting" state (spinner visible) until emitter fires
			// or timeout fires — both call setSubmitting(false) and transition drawer
		} catch (err) {
			setSubmitting(false);
			toastError("Something went wrong. Please try again.");
		}
	};

	// ── Drawer navigation ─────────────────────────────────────────────────────
	const closeDrawer = () => {
		if (submitting) return;
		setDrawerView("closed");
		setSummaryData(null);
	};

	const handleDone = () => {
		setDrawerView("closed");
		setSummaryData(null);
		fetchRouterList();
	};

	// ── Early returns ─────────────────────────────────────────────────────────
	if (networkError) {
		return (
			<div style={{ height: "100%", width: "100%", background: theme.colors.background }}>
				<NetworkErrorScreen
					loading={false}
					error={networkError}
					onRetry={fetchRouterList}
					theme={theme}
					style={{ height: "100%", width: "100%" }}
				/>
			</div>
		);
	}

	if (loading) {
		return (
			<div style={{ ...S.loadingContainer, background: theme.colors.background }}>
				<Spinner />
				<p
					style={{
						color: theme.colors.textPrimary,
						marginTop: 12,
						//  fontFamily: "Georgia, serif"
					}}
				>
					Loading routers...
				</p>
			</div>
		);
	}

	if (routers.length === 0) return <NoDevicesScreen />;

	return (
		<div style={{ ...S.page, background: theme.colors.background }} {...elementProps("RouterList_Container")}>
			{/* Header */}
			<div style={S.header}>
				{/* <button {...elementProps("RouterListScreen_Button18")} style={S.backBtn}>←</button> */}
				<div>
					<h1 style={{ ...S.pageTitle, color: theme.colors.textPrimary }}>Router Configuration</h1>
					<p style={{ ...S.pageSubtitle, color: theme.colors.textSecondary }}>
						Configure and manage your network settings for seamless device connectivity.
					</p>
				</div>
			</div>

			<div style={S.twoCol}>
				{/* LEFT: Routers List */}
				<div
					style={{
						...S.card,
						background: theme.colors.card1,
						borderRadius: 36,
					}}
				>
					<div style={{ ...S.cardHeader, borderBottom: `1px solid ${theme.colors.divider1}` }}>
						<span style={{ ...S.cardTitle, color: theme.colors.textPrimary }}>Routers List</span>
						{!multiSelectMode ? (
							<button
								{...elementProps("RouterListScreen_Button19")}
								style={{ ...S.linkBtn, color: theme.colors.primaryBrand }}
								onClick={() => setMultiSelectMode(true)}
							>
								Multi Select
							</button>
						) : (
							<div style={{ display: "flex", alignItems: "center", gap: 10 }}>
								<button
									{...elementProps("RouterListScreen_Button20")}
									style={{ ...S.linkBtn, color: theme.colors.primaryBrand }}
									onClick={() => {
										setMultiSelectMode(false);
										setCheckedRouters({});
									}}
								>
									Cancel
								</button>
								<Checkbox
									checked={allRoutersChecked}
									indeterminate={someRoutersChecked && !allRoutersChecked}
									onChange={toggleSelectAllRouters}
								/>
								<span style={{ ...S.labelSmall, color: theme.colors.primaryBrand }}>Select All</span>
							</div>
						)}
					</div>
					<div style={S.routerList}>
						{routers.map((r) => {
							const isActive = selectedRouter === r.router_ssid;
							const rChecked = !!checkedRouters[r.router_ssid];
							const devCount = routerCheckedCount(r.router_ssid);
							return (
								<div
									key={r.router_ssid}
									style={{
										...S.routerItem,
										background: theme.colors.card1,

										// borderBottom: `1px solid ${theme.colors.divider1}`,
										// ...(isActive && !multiSelectMode ? S.routerItemActive : {}),
										...(isActive
											? {
													background: !multiSelectMode && theme.colors.primaryLight,
													borderLeft: !multiSelectMode && `3px solid ${theme.colors.primaryBrand}`,
													borderRadius: 24,
												}
											: {}),
									}}
									onClick={() => handleRouterClick(r.router_ssid)}
								>
									{multiSelectMode && (
										<Checkbox checked={rChecked} onChange={() => handleRouterClick(r.router_ssid)} />
									)}
									<div style={S.routerIcon}>
										<RouterIcon size={16} color={isActive && !multiSelectMode ? "#c9a84c" : "#9b8c6e"} />
									</div>
									<div style={{ flex: 1 }}>
										<div
											style={{
												...S.routerName,
												color: isActive ? theme.colors.primaryBrand : theme.colors.textPrimary,
											}}
										>
											{r.router_ssid}
										</div>
										<div style={{ ...S.routerSub, color: theme.colors.textSecondary }}>
											{multiSelectMode && devCount > 0
												? `${devCount} / ${r.device_count} devices selected`
												: `${r.device_count} Devices Connected`}
										</div>
									</div>
									<ChevronRight color={theme.colors.textPrimary} />
								</div>
							);
						})}
					</div>
				</div>

				{/* RIGHT: Device List */}
				<div
					style={{
						...S.card,
						background: theme.colors.card1,
						borderRadius: 36,
					}}
				>
					<div style={{ ...S.cardHeader, borderBottom: `1px solid ${theme.colors.divider1}` }}>
						<span style={{ ...S.cardTitle, color: theme.colors.textPrimary }}>{selectedRouter}</span>
						<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
							<Checkbox
								checked={currentAllChecked}
								indeterminate={currentIndeterminate}
								onChange={toggleSelectAllDevices}
							/>
							<span style={{ ...S.labelSmall, color: theme.colors.primaryBrand }}>Select All</span>
						</div>
					</div>
					<div style={S.deviceTable}>
						<div
							style={{
								...S.tableHeader,
								background: theme.colors.card1,
								borderBottom: `1px solid ${theme.colors.divider1}`,
							}}
						>
							<span style={{ ...S.colHeader, color: theme.colors.primaryBrand }}>Device Name</span>
							<span style={{ ...S.colHeader, color: theme.colors.primaryBrand }}>
								Hierarchy Location
							</span>
						</div>
						<div style={S.deviceList}>
							{loadingDevices[selectedRouter] ? (
								<div style={S.loadingRow}>
									<Spinner />
								</div>
							) : currentDevices.length === 0 ? (
								<div style={{ ...S.emptyRow, color: theme.colors.textSecondary }}>
									No devices for this router
								</div>
							) : (
								currentDevices.map((d) => {
									const checked = !!checkedDevices[d._id];
									return (
										<div
											key={d._id}
											style={{
												...S.deviceRow,
												background: checked ? theme.colors.primaryLight : theme.colors.card1,
												borderBottom: `1px solid ${theme.colors.divider1}`,
											}}
											onClick={() => handleDeviceCheck(d._id, !checked, selectedRouter)}
										>
											<Checkbox
												checked={checked}
												onChange={(v) => handleDeviceCheck(d._id, v, selectedRouter)}
											/>
											<span style={{ ...S.deviceName, color: theme.colors.textPrimary }}>{d.name}</span>
											<span style={{ ...S.deviceLoc, color: theme.colors.primaryBrand }}>
												{d.location_details.join(" > ")}
											</span>
										</div>
									);
								})
							)}
						</div>
					</div>
					<div style={S.cardFooter}>
						<div>
							{displayCount > 0 && (
								<>
									<div style={{ ...S.selectedCount, color: theme.colors.green }}>
										{displayCount} Devices Selected
									</div>
									<div style={{ ...S.selectedSub, color: theme.colors.textSecondary }}>
										Across {displayRouterCount} Router{displayRouterCount > 1 ? "s" : ""}
									</div>
								</>
							)}
						</div>
						<div style={{ display: "flex", gap: 10 }}>
							{/* <button
								{...elementProps("RouterListScreen_Button21")}
								style={{
									...S.cancelBtn,
									background: theme.colors.card1,
									border: `1px solid ${theme.colors.divider1}`,
									color: theme.colors.textSecondary,
								}}
							>
								Cancel
							</button> */}
							<button
								style={{
									...S.nextBtn,
									opacity: canNext ? 1 : 0.5,
									cursor: canNext ? "pointer" : "not-allowed",
									background: theme.colors.primaryBrand,
								}}
								onClick={canNext ? () => setDrawerView("selected") : undefined}
								{...elementProps("RouterList_NextButton")}
							>
								Next
							</button>
						</div>
					</div>
				</div>
			</div>

			{/* ── Drawer ── */}
			{drawerView !== "closed" && (
				<DrawerShell onClose={submitting ? undefined : closeDrawer}>
					{drawerView === "selected" && (
						<SelectedDevicesPanel
							selectedByRouter={getSelectedByRouter()}
							onClose={closeDrawer}
							onBack={closeDrawer}
							onProceed={() => {
								setFormData({ ssid: "", password: "" });
								setDrawerView("form");
							}}
							onRemove={removeDevice}
							theme={theme}
						/>
					)}

					{drawerView === "form" && (
						<RouterFormPanel
							formData={formData}
							setFormData={setFormData}
							selectedByRouter={getSelectedByRouter()}
							onBack={() => setDrawerView("selected")}
							onSubmit={handleRouterModify}
							onClose={closeDrawer}
							submitting={submitting}
							theme={theme}
						/>
					)}

					{drawerView === "failed" && (
						<RouterUpdateFailedPanel onClose={handleDone} onBack={handleDone} theme={theme} />
					)}

					{drawerView === "summary" && (
						<RouterUpdateSummaryPanel
							summaryData={summaryData}
							onClose={handleDone}
							onDone={handleDone}
							onViewDetails={() => setDrawerView("details")}
							theme={theme}
						/>
					)}

					{drawerView === "details" && (
						<RouterUpdateDetailsPanel
							summaryData={summaryData}
							onBack={() => setDrawerView("summary")} // details → summary
							onClose={handleDone}
							onDone={handleDone}
							theme={theme}
						/>
					)}
				</DrawerShell>
			)}
		</div>
	);
}

// ─── No Devices Screen ────────────────────────────────────────────────────────
function NoDevicesScreen() {
	return (
		<div style={S.page}>
			<div style={S.header}>
				<button {...elementProps("RouterListScreen_Button22")} style={S.backBtn}>←</button>
				<div>
					<h1 style={S.pageTitle}>Router Configuration</h1>
					<p style={S.pageSubtitle}>
						Configure and manage your network settings for seamless device connectivity.
					</p>
				</div>
			</div>
			<div style={S.emptyState}>
				<h3 style={S.emptyTitle}>No Devices Found</h3>
				<NoDeviceIllustration />
				<p style={S.emptyText}>There are no devices connected yet.</p>
			</div>
		</div>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = {
	page: {
		// fontFamily: "'Georgia', serif",
		minHeight: "100vh",
		padding: "28px 10px",
		color: "#3d3520",
	},
	loadingContainer: {
		display: "flex",
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		height: "100vh",
		background: "#f5f2ec",
	},
	header: { display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 24 },
	backBtn: {
		background: "none",
		border: "none",
		fontSize: 20,
		cursor: "pointer",
		color: "#7a6840",
		padding: "2px 6px",
		marginTop: 2,
	},
	pageTitle: {
		margin: 0,
		fontSize: 22,
		color: "#2a2010",
		letterSpacing: "-0.3px",
	},
	pageSubtitle: {
		margin: "4px 0 0",
		fontSize: 13,
		color: "#9b8c6e",
		// fontFamily: "system-ui, sans-serif",
	},
	twoCol: { display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" },
	card: {
		background: "white",
		// borderRadius: 16,
		boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
		flex: 1,
		minWidth: 300,
		display: "flex",
		flexDirection: "column",
		overflow: "hidden",
	},
	cardHeader: {
		display: "flex",
		justifyContent: "space-between",
		alignItems: "center",
		padding: "18px 20px 14px",
	},
	cardTitle: { fontSize: 16, color: "#2a2010" },
	linkBtn: {
		background: "none",
		border: "none",
		color: "#c9a84c",
		cursor: "pointer",
		fontSize: 13,
		// fontFamily: "system-ui, sans-serif",
		fontWeight: 600,
	},
	labelSmall: {
		fontSize: 13,
		color: "#7a6840",
		// fontFamily: "system-ui, sans-serif"
	},
	routerList: { overflowY: "auto", maxHeight: 520 },
	routerItem: {
		display: "flex",
		alignItems: "center",
		gap: 10,
		padding: "14px 20px",
		cursor: "pointer",
		// borderBottom: "1px solid #f8f6f2",
		transition: "background 0.15s",
		background: "white",
		margin: "10px 14px",
	},
	routerItemActive: { background: "#fdf8ec", borderLeft: "3px solid #c9a84c" },
	routerIcon: {
		width: 34,
		height: 34,
		borderRadius: 24,
		background: "#f5f2ec",
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	routerName: {
		fontSize: 14,
		fontWeight: 600,
		//  fontFamily: "system-ui, sans-serif"
	},
	routerSub: {
		fontSize: 12,
		color: "#9b8c6e",
		marginTop: 2,
		// fontFamily: "system-ui, sans-serif",
	},
	tableHeader: {
		display: "flex",
		gap: 12,
		padding: "10px 20px",
		background: "#faf8f4",
	},
	colHeader: {
		fontSize: 13,
		fontWeight: 600,
		color: "#c9a84c",
		flex: 1,
		// fontFamily: "system-ui, sans-serif",
	},
	deviceTable: { flex: 1 },
	deviceList: { overflowY: "auto", maxHeight: 400 },
	deviceRow: {
		display: "flex",
		alignItems: "center",
		gap: 12,
		padding: "13px 20px",
		cursor: "pointer",
		transition: "background 0.12s",
	},
	deviceName: {
		fontSize: 14,
		fontWeight: 600,
		flex: 1,
		color: "#2a2010",
		// fontFamily: "system-ui, sans-serif",
	},
	deviceLoc: {
		fontSize: 12,
		color: "#9b8c6e",
		//  fontFamily: "system-ui, sans-serif",
		flex: 1.5,
	},
	loadingRow: { display: "flex", justifyContent: "center", padding: 30 },
	emptyRow: {
		textAlign: "center",
		padding: 30,
		color: "#9b8c6e",
		fontSize: 13,
		// fontFamily: "system-ui, sans-serif",
	},
	cardFooter: {
		display: "flex",
		justifyContent: "space-between",
		alignItems: "center",
		padding: "16px 20px",
		borderTop: "1px solid #f0ede5",
		marginTop: "auto",
	},
	selectedCount: { fontSize: 14, color: "#c9a84c" },
	selectedSub: {
		fontSize: 12,
		color: "#9b8c6e",
		//  fontFamily: "system-ui, sans-serif"
	},
	cancelBtn: {
		padding: "9px 22px",
		borderRadius: 36,
		border: "1.5px solid #d0cfc8",
		background: "white",
		cursor: "pointer",
		fontSize: 14,
		color: "#5a4e35",
		// fontFamily: "system-ui, sans-serif",
	},
	nextBtn: {
		padding: "9px 26px",
		borderRadius: 36,
		border: "none",
		background: "#c9a84c",
		color: "white",
		cursor: "pointer",
		fontSize: 14,
		fontWeight: 600,
		// fontFamily: "system-ui, sans-serif",
	},
	overlay: {
		position: "fixed",
		inset: 0,
		background: "rgba(0,0,0,0.28)",
		zIndex: 100,
		display: "flex",
		justifyContent: "flex-end",
	},
	drawer: {
		width: 380,
		background: "white",
		height: "100%",
		boxShadow: "-4px 0 28px rgba(0,0,0,0.14)",
		display: "flex",
		flexDirection: "column",
		animation: "slideIn 0.25s ease",
	},
	drawerHeader: {
		display: "flex",
		justifyContent: "space-between",
		alignItems: "flex-start",
		padding: "24px 20px 16px",
		borderBottom: "1px solid #f0ede5",
	},
	drawerTitle: { margin: 0, fontSize: 18, color: "#2a2010" },
	drawerSub: {
		margin: "4px 0 0",
		fontSize: 13,
		color: "#9b8c6e",
		// fontFamily: "system-ui, sans-serif",
	},
	drawerBody: { flex: 1, overflowY: "auto", padding: "20px" },
	drawerFooter: {
		display: "flex",
		gap: 10,
		justifyContent: "flex-end",
		padding: "16px 20px",
		borderTop: "1px solid #f0ede5",
	},
	routerGroupLabel: {
		fontSize: 14,
		color: "#7a6840",
		marginBottom: 8,
		// fontFamily: "system-ui, sans-serif",
	},
	selectedDeviceRow: {
		display: "flex",
		alignItems: "center",
		gap: 12,
		padding: "10px 12px",
		borderRadius: 36,
		background: "#faf8f4",
		marginBottom: 8,
	},
	deviceAvatar: {
		width: 36,
		height: 36,
		borderRadius: 10,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		color: "white",
		fontSize: 12,
		// fontFamily: "system-ui, sans-serif",
		flexShrink: 0,
	},
	iconBtn: {
		background: "none",
		border: "none",
		cursor: "pointer",
		color: "#9b8c6e",
		display: "flex",
		alignItems: "center",
		padding: 4,
		borderRadius: 6,
	},
	formGroup: { marginBottom: 16 },
	formLabel: {
		display: "block",
		fontSize: 13,
		fontWeight: 600,
		color: "#5a4e35",
		marginBottom: 6,
		// fontFamily: "system-ui, sans-serif",
	},
	formInput: {
		width: "100%",
		padding: "10px 14px",
		borderRadius: 20,
		border: "1.5px solid #e0dcd2",
		fontSize: 14,
		// fontFamily: "system-ui, sans-serif",
		outline: "none",
		boxSizing: "border-box",
		color: "#2a2010",
	},
	infoBox: {
		display: "flex",
		gap: 10,
		alignItems: "flex-start",
		padding: "10px 12px",
		borderRadius: 20,
		background: "#fffbf0",
		border: "1px solid #f0e8cc",
		marginBottom: 10,
	},
	infoText: {
		fontSize: 12,
		color: "#7a6840",
		// fontFamily: "system-ui, sans-serif",
		lineHeight: 1.5,
	},
	emptyState: {
		display: "flex",
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		minHeight: 400,
		gap: 16,
	},
	emptyTitle: { fontSize: 20, color: "#2a2010", margin: 0 },
	emptyText: {
		fontSize: 14,
		color: "#9b8c6e",
		//  fontFamily: "system-ui, sans-serif"
	},
};