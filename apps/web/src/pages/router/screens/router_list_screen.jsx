import { getDevicesByRouter, getRouterList, getUserBasedPayload } from "@packages/shared";
import { useState, useEffect, useCallback } from "react";

// ─── Icons ────────────────────────────────────────────────────────────────────
const RouterIcon = ({ size = 18, color = "currentColor" }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="1.8"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<rect x="2" y="14" width="20" height="6" rx="2" />
		<path d="M6 14V8" />
		<path d="M12 14V8" />
		<path d="M18 14V8" />
		<path d="M8 8c0-2.2 1.8-4 4-4s4 1.8 4 4" />
		<circle cx="6" cy="17" r="1" fill={color} stroke="none" />
		<circle cx="10" cy="17" r="1" fill={color} stroke="none" />
		<circle cx="14" cy="17" r="1" fill={color} stroke="none" />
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

const ChevronRight = () => (
	<svg
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d="M9 18l6-6-6-6" />
	</svg>
);

const CloseIcon = ({ size = 14 }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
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

// ─── Checkbox Component ───────────────────────────────────────────────────────
const Checkbox = ({ checked, indeterminate = false, onChange, disabled = false }) => (
	<button
		onClick={(e) => {
			e.stopPropagation();
			!disabled && onChange(!checked);
		}}
		style={{
			width: 18,
			height: 18,
			borderRadius: 4,
			border: `2px solid ${checked || indeterminate ? "#c9a84c" : "#d0cfc8"}`,
			background: checked || indeterminate ? "#c9a84c" : "white",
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

// ─── Main Component ───────────────────────────────────────────────────────────
export default function RouterList_Screen() {
	const [routers, setRouters] = useState([]);
	const [deviceMap, setDeviceMap] = useState({});
	const [loading, setLoading] = useState(true);
	const [selectedRouter, setSelectedRouter] = useState(null);
	const [multiSelectMode, setMultiSelectMode] = useState(false);
	const [checkedRouters, setCheckedRouters] = useState({});
	const [checkedDevices, setCheckedDevices] = useState({});
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [formOpen, setFormOpen] = useState(false);
	const [formData, setFormData] = useState({ router: "", password: "" });
	const [loadingDevices, setLoadingDevices] = useState({});

	// Load routers + first router's devices
	useEffect(() => {
		getRouterList(getUserBasedPayload()).then((res) => {
			setRouters(res || []);
			if (res?.length) {
				const router_ssid = res[0].router_ssid;
				setSelectedRouter(router_ssid);
				setLoadingDevices((p) => ({ ...p, [router_ssid]: true }));
				getDevicesByRouter([{ router_ssid }], getUserBasedPayload()).then((data) => {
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
		});
	}, []);

	// Load devices when router selected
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

	const handleRouterClick = (ssid) => {
		if (multiSelectMode) {
			// Toggle router check
			const newVal = !checkedRouters[ssid];
			setCheckedRouters((p) => ({ ...p, [ssid]: newVal }));
			// Auto-check/uncheck all devices of this router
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
			// If all devices unchecked, uncheck router
			const devs = deviceMap[routerSsid] || [];
			const newChecked = { ...checkedDevices, [deviceId]: val };
			const anyChecked = devs.some((d) => newChecked[d._id]);
			if (!anyChecked && checkedRouters[routerSsid]) {
				setCheckedRouters((p) => ({ ...p, [routerSsid]: false }));
			}
		}
	};

	const currentDevices = deviceMap[selectedRouter] || [];

	// Checked devices for current router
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
		if (multiSelectMode) {
			setCheckedRouters((p) => ({ ...p, [selectedRouter]: newVal }));
		}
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
		// Load all unloaded routers
		routers.forEach((r) => {
			if (!deviceMap[r.router_ssid]) loadDevices(r.router_ssid);
		});
	};

	const allRoutersChecked =
		routers.length > 0 && routers.every((r) => checkedRouters[r.router_ssid]);
	const someRoutersChecked = routers.some((r) => checkedRouters[r.router_ssid]);

	// Total selected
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

	const handleNext = () => {
		setDrawerOpen(true);
	};
	const handleProceed = () => {
		setFormOpen(true);
	};

	const removeDevice = (deviceId) => {
		setCheckedDevices((p) => ({ ...p, [deviceId]: false }));
	};

	const canNext = multiSelectMode ? totalSelectedDevices > 0 : currentCheckedCount > 0;

	// For non-multi-select mode: count checked devices in current router
	const displayCount = multiSelectMode ? totalSelectedDevices : currentCheckedCount;
	const displayRouterCount = multiSelectMode ? selectedRoutersCount : 1;

	const routerCheckedCount = (ssid) => {
		return (deviceMap[ssid] || []).filter((d) => checkedDevices[d._id]).length;
	};

	if (loading) {
		return (
			<div style={styles.loadingContainer}>
				<div style={styles.spinner} />
				<p style={{ color: "#a89060", marginTop: 12, fontFamily: "Georgia, serif" }}>
					Loading routers...
				</p>
			</div>
		);
	}

	if (routers.length === 0) {
		return <NoDevicesScreen />;
	}

	return (
		<div style={styles.page}>
			{/* Header */}
			<div style={styles.header}>
				<button style={styles.backBtn}>←</button>
				<div>
					<h1 style={styles.pageTitle}>Router Configuration</h1>
					<p style={styles.pageSubtitle}>
						Configure and manage your network settings for seamless device connectivity.
					</p>
				</div>
			</div>

			<div style={styles.twoCol}>
				{/* LEFT: Routers List */}
				<div style={styles.card}>
					<div style={styles.cardHeader}>
						<span style={styles.cardTitle}>Routers List</span>
						{!multiSelectMode ? (
							<button style={styles.linkBtn} onClick={() => setMultiSelectMode(true)}>
								Multi Select
							</button>
						) : (
							<div style={{ display: "flex", alignItems: "center", gap: 10 }}>
								<button
									style={styles.linkBtn}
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
								<span style={styles.labelSmall}>Select All</span>
							</div>
						)}
					</div>

					<div style={styles.routerList}>
						{routers.map((r) => {
							const isActive = selectedRouter === r.router_ssid;
							const rChecked = !!checkedRouters[r.router_ssid];
							const devCount = routerCheckedCount(r.router_ssid);
							return (
								<div
									key={r.router_ssid}
									style={{
										...styles.routerItem,
										...(isActive && !multiSelectMode ? styles.routerItemActive : {}),
									}}
									onClick={() => handleRouterClick(r.router_ssid)}
								>
									{multiSelectMode && (
										<Checkbox checked={rChecked} onChange={(v) => handleRouterClick(r.router_ssid)} />
									)}
									<div style={styles.routerIcon}>
										<RouterIcon size={16} color={isActive && !multiSelectMode ? "#c9a84c" : "#9b8c6e"} />
									</div>
									<div style={{ flex: 1 }}>
										<div
											style={{
												...styles.routerName,
												color: isActive && !multiSelectMode ? "#c9a84c" : "#3d3520",
											}}
										>
											{r.router_ssid}
										</div>
										<div style={styles.routerSub}>
											{multiSelectMode && devCount > 0
												? `${devCount} / ${r.device_count} devices selected`
												: `${r.device_count} Devices Connected`}
										</div>
									</div>
									<ChevronRight />
								</div>
							);
						})}
					</div>
				</div>

				{/* RIGHT: Device List */}
				<div style={styles.card}>
					<div style={styles.cardHeader}>
						<span style={styles.cardTitle}>{selectedRouter}</span>
						<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
							<Checkbox
								checked={currentAllChecked}
								indeterminate={currentIndeterminate}
								onChange={toggleSelectAllDevices}
							/>
							<span style={styles.labelSmall}>Select All</span>
						</div>
					</div>

					<div style={styles.deviceTable}>
						<div style={styles.tableHeader}>
							<span style={styles.colHeader}>Device Name</span>
							<span style={styles.colHeader}>Hierarchy Location</span>
						</div>
						<div style={styles.deviceList}>
							{loadingDevices[selectedRouter] ? (
								<div style={styles.loadingRow}>
									<div style={styles.spinner} />
								</div>
							) : currentDevices.length === 0 ? (
								<div style={styles.emptyRow}>No devices for this router</div>
							) : (
								currentDevices.map((d) => {
									const checked = !!checkedDevices[d._id];
									const loc = d.location_details.join(" > ");
									return (
										<div
											key={d._id}
											style={{ ...styles.deviceRow, background: checked ? "#faf7f0" : "white" }}
											onClick={() => handleDeviceCheck(d._id, !checked, selectedRouter)}
										>
											<Checkbox
												checked={checked}
												onChange={(v) => handleDeviceCheck(d._id, v, selectedRouter)}
											/>
											<span style={styles.deviceName}>{d.name}</span>
											<span style={styles.deviceLoc}>{loc}</span>
										</div>
									);
								})
							)}
						</div>
					</div>

					{/* Footer */}
					<div style={styles.cardFooter}>
						<div>
							{displayCount > 0 && (
								<>
									<div style={styles.selectedCount}>{displayCount} Devices Selected</div>
									<div style={styles.selectedSub}>
										Across {displayRouterCount} Router{displayRouterCount > 1 ? "s" : ""}
									</div>
								</>
							)}
						</div>
						<div style={{ display: "flex", gap: 10 }}>
							<button style={styles.cancelBtn}>Cancel</button>
							<button
								style={{
									...styles.nextBtn,
									opacity: canNext ? 1 : 0.5,
									cursor: canNext ? "pointer" : "not-allowed",
								}}
								onClick={canNext ? handleNext : undefined}
							>
								Next
							</button>
						</div>
					</div>
				</div>
			</div>

			{/* Drawer Overlay */}
			{drawerOpen && (
				<div style={styles.overlay} onClick={() => setDrawerOpen(false)}>
					<div style={styles.drawer} onClick={(e) => e.stopPropagation()}>
						{!formOpen ? (
							<SelectedDevicesPanel
								selectedByRouter={getSelectedByRouter()}
								onClose={() => setDrawerOpen(false)}
								onBack={() => setDrawerOpen(false)}
								onProceed={handleProceed}
								onRemove={removeDevice}
							/>
						) : (
							<RouterFormPanel
								formData={formData}
								setFormData={setFormData}
								selectedByRouter={getSelectedByRouter()}
								onBack={() => setFormOpen(false)}
								onSubmit={() => alert("Configuration submitted!")}
								onClose={() => {
									setDrawerOpen(false);
									setFormOpen(false);
								}}
							/>
						)}
					</div>
				</div>
			)}
		</div>
	);
}

// ─── Sub-panels ───────────────────────────────────────────────────────────────
function SelectedDevicesPanel({ selectedByRouter, onClose, onBack, onProceed, onRemove }) {
	const total = selectedByRouter.reduce((s, r) => s + r.devices.length, 0);
	return (
		<>
			<div style={styles.drawerHeader}>
				<div>
					<h2 style={styles.drawerTitle}>Selected Devices ({total})</h2>
					<p style={styles.drawerSub}>
						Across {selectedByRouter.length} router{selectedByRouter.length !== 1 ? "s" : ""}
					</p>
				</div>
				<button style={styles.iconBtn} onClick={onClose}>
					<CloseIcon size={16} />
				</button>
			</div>
			<div style={styles.drawerBody}>
				{selectedByRouter.map((r) => (
					<div key={r.router_ssid} style={{ marginBottom: 16 }}>
						<div style={styles.routerGroupLabel}>{r.router_ssid}</div>
						{r.devices.map((d, i) => {
							const initials = d.name
								.split(" ")
								.slice(0, 2)
								.map((w) => w[0])
								.join("")
								.toUpperCase();
							return (
								<div key={d._id} style={styles.selectedDeviceRow}>
									<div
										style={{ ...styles.deviceAvatar, background: i % 2 === 0 ? "#c9a84c" : "#e8b86d" }}
									>
										{initials.slice(0, 2)}
									</div>
									<div style={{ flex: 1 }}>
										<div style={styles.deviceName}>{d.name}</div>
										<div style={styles.deviceLoc}>{d.location_details.slice(0, 2).join(" > ")}</div>
									</div>
									<button style={styles.iconBtn} onClick={() => onRemove(d._id)}>
										<CloseIcon size={12} />
									</button>
								</div>
							);
						})}
					</div>
				))}
			</div>
			<div style={styles.drawerFooter}>
				<button style={styles.cancelBtn} onClick={onBack}>
					Back
				</button>
				<button style={styles.nextBtn} onClick={onProceed}>
					Proceed
				</button>
			</div>
		</>
	);
}

function RouterFormPanel({
	formData,
	setFormData,
	selectedByRouter,
	onBack,
	onSubmit,
	onClose,
}) {
	const total = selectedByRouter.reduce((s, r) => s + r.devices.length, 0);
	return (
		<>
			<div style={styles.drawerHeader}>
				<div>
					<h2 style={styles.drawerTitle}>Selected Devices ({total})</h2>
					<p style={styles.drawerSub}>
						Across {selectedByRouter.length} router{selectedByRouter.length !== 1 ? "s" : ""}
					</p>
				</div>
				<button style={styles.iconBtn} onClick={onClose}>
					<CloseIcon size={16} />
				</button>
			</div>
			<div style={styles.drawerBody}>
				<p style={{ ...styles.routerGroupLabel, marginBottom: 14 }}>
					To Provide Internet To The Device
				</p>
				<div style={styles.formGroup}>
					<label style={styles.formLabel}>Router</label>
					<input
						style={styles.formInput}
						value={formData.router}
						onChange={(e) => setFormData((p) => ({ ...p, router: e.target.value }))}
						placeholder="Router name / SSID"
					/>
				</div>
				<div style={styles.formGroup}>
					<label style={styles.formLabel}>Password</label>
					<input
						type="password"
						style={styles.formInput}
						value={formData.password}
						onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
						placeholder="Enter Password"
					/>
				</div>
				<div style={styles.infoBox}>
					<InfoIcon />
					<span style={styles.infoText}>
						The Innomate device only supports 2.4GHz routers. Ensure to connect to a 2.4GHz router.
					</span>
				</div>
				<div style={styles.infoBox}>
					<InfoIcon />
					<span style={styles.infoText}>
						Make sure your mobile is connected to the router, which should be powered on during the
						setup. This router has been sent to your device.
					</span>
				</div>
			</div>
			<div style={styles.drawerFooter}>
				<button style={styles.cancelBtn} onClick={onBack}>
					Back
				</button>
				<button style={styles.nextBtn} onClick={onSubmit}>
					Submit
				</button>
			</div>
		</>
	);
}

function NoDevicesScreen() {
	return (
		<div style={styles.page}>
			<div style={styles.header}>
				<button style={styles.backBtn}>←</button>
				<div>
					<h1 style={styles.pageTitle}>Router Configuration</h1>
					<p style={styles.pageSubtitle}>
						Configure and manage your network settings for seamless device connectivity.
					</p>
				</div>
			</div>
			<div style={styles.emptyState}>
				<h3 style={styles.emptyTitle}>No Devices Found</h3>
				<NoDeviceIllustration />
				<p style={styles.emptyText}>There are no devices connected yet.</p>
			</div>
		</div>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = {
	page: {
		fontFamily: "'Georgia', serif",
		background: "#f5f2ec",
		minHeight: "100vh",
		padding: "28px 32px",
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
	spinner: {
		width: 28,
		height: 28,
		border: "3px solid #e8dcc8",
		borderTop: "3px solid #c9a84c",
		borderRadius: "50%",
		animation: "spin 0.8s linear infinite",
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
		fontWeight: 700,
		color: "#2a2010",
		letterSpacing: "-0.3px",
	},
	pageSubtitle: {
		margin: "4px 0 0",
		fontSize: 13,
		color: "#9b8c6e",
		fontFamily: "system-ui, sans-serif",
	},
	twoCol: { display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" },
	card: {
		background: "white",
		borderRadius: 16,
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
		borderBottom: "1px solid #f0ede5",
	},
	cardTitle: { fontWeight: 700, fontSize: 16, color: "#2a2010" },
	linkBtn: {
		background: "none",
		border: "none",
		color: "#c9a84c",
		cursor: "pointer",
		fontSize: 13,
		fontFamily: "system-ui, sans-serif",
		fontWeight: 600,
	},
	labelSmall: { fontSize: 13, color: "#7a6840", fontFamily: "system-ui, sans-serif" },
	routerList: { overflowY: "auto", maxHeight: 520 },
	routerItem: {
		display: "flex",
		alignItems: "center",
		gap: 10,
		padding: "14px 20px",
		cursor: "pointer",
		borderBottom: "1px solid #f8f6f2",
		transition: "background 0.15s",
		background: "white",
	},
	routerItemActive: { background: "#fdf8ec", borderLeft: "3px solid #c9a84c" },
	routerIcon: {
		width: 34,
		height: 34,
		borderRadius: 8,
		background: "#f5f2ec",
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	routerName: { fontSize: 14, fontWeight: 600, fontFamily: "system-ui, sans-serif" },
	routerSub: {
		fontSize: 12,
		color: "#9b8c6e",
		marginTop: 2,
		fontFamily: "system-ui, sans-serif",
	},
	tableHeader: {
		display: "flex",
		gap: 12,
		padding: "10px 20px",
		background: "#faf8f4",
		borderBottom: "1px solid #f0ede5",
	},
	colHeader: {
		fontSize: 13,
		fontWeight: 600,
		color: "#c9a84c",
		flex: 1,
		fontFamily: "system-ui, sans-serif",
	},
	deviceTable: { flex: 1 },
	deviceList: { overflowY: "auto", maxHeight: 400 },
	deviceRow: {
		display: "flex",
		alignItems: "center",
		gap: 12,
		padding: "13px 20px",
		borderBottom: "1px solid #f8f6f2",
		cursor: "pointer",
		transition: "background 0.12s",
	},
	deviceName: {
		fontSize: 14,
		fontWeight: 600,
		flex: 1,
		color: "#2a2010",
		fontFamily: "system-ui, sans-serif",
	},
	deviceLoc: { fontSize: 12, color: "#9b8c6e", fontFamily: "system-ui, sans-serif", flex: 1.5 },
	loadingRow: { display: "flex", justifyContent: "center", padding: 30 },
	emptyRow: {
		textAlign: "center",
		padding: 30,
		color: "#9b8c6e",
		fontSize: 13,
		fontFamily: "system-ui, sans-serif",
	},
	cardFooter: {
		display: "flex",
		justifyContent: "space-between",
		alignItems: "center",
		padding: "16px 20px",
		borderTop: "1px solid #f0ede5",
		marginTop: "auto",
	},
	selectedCount: { fontSize: 14, fontWeight: 700, color: "#c9a84c" },
	selectedSub: { fontSize: 12, color: "#9b8c6e", fontFamily: "system-ui, sans-serif" },
	cancelBtn: {
		padding: "9px 22px",
		borderRadius: 10,
		border: "1.5px solid #d0cfc8",
		background: "white",
		cursor: "pointer",
		fontSize: 14,
		color: "#5a4e35",
		fontFamily: "system-ui, sans-serif",
	},
	nextBtn: {
		padding: "9px 26px",
		borderRadius: 10,
		border: "none",
		background: "#c9a84c",
		color: "white",
		cursor: "pointer",
		fontSize: 14,
		fontWeight: 600,
		fontFamily: "system-ui, sans-serif",
	},
	// Drawer
	overlay: {
		position: "fixed",
		inset: 0,
		background: "rgba(0,0,0,0.25)",
		zIndex: 100,
		display: "flex",
		justifyContent: "flex-end",
	},
	drawer: {
		width: 360,
		background: "white",
		height: "100%",
		boxShadow: "-4px 0 24px rgba(0,0,0,0.12)",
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
	drawerTitle: { margin: 0, fontSize: 18, fontWeight: 700, color: "#2a2010" },
	drawerSub: {
		margin: "4px 0 0",
		fontSize: 13,
		color: "#9b8c6e",
		fontFamily: "system-ui, sans-serif",
	},
	drawerBody: { flex: 1, overflowY: "auto", padding: "16px 20px" },
	drawerFooter: {
		display: "flex",
		gap: 10,
		justifyContent: "flex-end",
		padding: "16px 20px",
		borderTop: "1px solid #f0ede5",
	},
	routerGroupLabel: {
		fontSize: 14,
		fontWeight: 700,
		color: "#7a6840",
		marginBottom: 8,
		fontFamily: "system-ui, sans-serif",
	},
	selectedDeviceRow: {
		display: "flex",
		alignItems: "center",
		gap: 12,
		padding: "10px 12px",
		borderRadius: 10,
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
		fontWeight: 700,
		fontFamily: "system-ui, sans-serif",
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
	// Form
	formGroup: { marginBottom: 16 },
	formLabel: {
		display: "block",
		fontSize: 13,
		fontWeight: 600,
		color: "#5a4e35",
		marginBottom: 6,
		fontFamily: "system-ui, sans-serif",
	},
	formInput: {
		width: "100%",
		padding: "10px 14px",
		borderRadius: 10,
		border: "1.5px solid #e0dcd2",
		fontSize: 14,
		fontFamily: "system-ui, sans-serif",
		outline: "none",
		boxSizing: "border-box",
		color: "#2a2010",
	},
	infoBox: {
		display: "flex",
		gap: 10,
		alignItems: "flex-start",
		padding: "10px 12px",
		borderRadius: 8,
		background: "#fffbf0",
		border: "1px solid #f0e8cc",
		marginBottom: 10,
	},
	infoText: {
		fontSize: 12,
		color: "#7a6840",
		fontFamily: "system-ui, sans-serif",
		lineHeight: 1.5,
	},
	// Empty state
	emptyState: {
		display: "flex",
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		minHeight: 400,
		gap: 16,
	},
	emptyTitle: { fontSize: 20, fontWeight: 700, color: "#2a2010", margin: 0 },
	emptyText: { fontSize: 14, color: "#9b8c6e", fontFamily: "system-ui, sans-serif" },
};

// Inject keyframes
if (typeof document !== "undefined") {
	const style = document.createElement("style");
	style.textContent = `
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
  `;
	document.head.appendChild(style);
}
