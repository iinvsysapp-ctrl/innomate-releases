import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	apiService,
	getAllSwitchDetails_Temp,
	lock_mode,
	setSwitchesDetails_Temp,
	toastError,
	toastSuccess,
	updateDeviceSettings,
	useTheme,
	elementProps,
	saveConsole,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { Lock } from "lucide-react";
import Toggle from "../../../utils/Toggle";

const TABS = [
	{ key: "physical", label: "Physical Lock" },
	{ key: "app", label: "App Lock" },
];

// ── Reusable toggle ───────────────────────────────────────────────────────────

// ── Lock Card ─────────────────────────────────────────────────────────────────
const LockCard = ({ label, isOn, onToggle, description, note, colors, theme }) => (
	<div
		className="rounded-4xl p-5  mb-4"
		style={{ background: theme.colors.card1, borderColor: theme.colors.border }}
	>
		{/* Label row */}
		<div className="flex items-center justify-between gap-3 mb-4">
			<div className="flex items-center gap-2">
				<div
					className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
					style={{ background: theme.colors.background }}
				>
					<Lock size={16} color={theme.colors.primaryBrand} />
				</div>
				<span className="text-sm font-semibold" style={{ color: theme.colors.textPrimary }}>
					{label}
				</span>
			</div>
			<Toggle isOn={isOn} onToggle={onToggle} brand={theme.colors.primaryBrand} />
		</div>

		{/* Description */}
		{description && (
			<p
				className="text-xs leading-relaxed text-justify font-medium mb-4"
				style={{ color: theme.colors.textSecondary }}
			>
				{description}
			</p>
		)}

		{/* Note in brand color */}
		{note && (
			<p className="text-xs leading-relaxed" style={{ color: theme.colors.primaryBrand }}>
				<span className="font-semibold">Note: </span>
				<span style={{ color: theme.colors.textSecondary }} className="">
					{note}
				</span>
			</p>
		)}
	</div>
);

// ── Main ──────────────────────────────────────────────────────────────────────
const SwitchLock = ({ switchData: relay_id, serial_no, colors, onBack, deviceData }) => {
	const { theme } = useTheme();
	const dispatch = useDispatch();
	const settingsDetails = useSelector((s) => s.settings_state?.settings_data?.[serial_no]);
	const connectivity = useSelector(
		(s) => s.deviceStatus_state?.connection?.[serial_no]?.connection,
	);
	const associativeDevices = useSelector((s) => s.deviceDetails_state?.associativeDevices);
	const device_Id = associativeDevices?.[serial_no]?.device_Id ?? deviceData?.device_Id;

	const switchSetting = settingsDetails?.[relay_id];
	const access = deviceData?.access ?? null;
	const canEdit = access == null || access === "1";

	const [tab, setTab] = useState("physical");
	const [lockOn, setLockOn] = useState(switchSetting?.lock_on || false);
	const [appLockOn, setAppLockOn] = useState(switchSetting?.app_switch_lock || false);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (switchSetting?.lock_on !== undefined) setLockOn(switchSetting.lock_on);
		if (switchSetting?.app_switch_lock !== undefined)
			setAppLockOn(switchSetting.app_switch_lock);
	}, [switchSetting?.lock_on, switchSetting?.app_switch_lock]);

	const handlePhysicalSave = async () => {
		if (!connectivity) {
			toastError("Device not connected. Please try again.");
			return;
		}
		const ids = Object.entries(settingsDetails || {})
			.filter(([k]) => !isNaN(k))
			.map(([k, item]) =>
				String(k) === String(relay_id) ? (lockOn ? 1 : 0) : item?.lock_on ? 1 : 0,
			);

		setLoading(true);
		try {
			const { frame, trancact, datas } = await lock_mode({ manual_lock: ids.reverse() });
			await sendSocketIOMessage(frame, serial_no, undefined, "", "", 22, trancact, datas);
			await apiService({
				url: "users/create-devicelock-notification",
				data: { device_Id, switch_id: relay_id, typeOfNotify: lockOn ? 3 : 4 },
			});
			dispatch(
				updateDeviceSettings({ serial_no, relayId: relay_id, settings: { lock_on: lockOn } }),
			);
			toastSuccess(lockOn ? "Physical lock enabled." : "Physical lock disabled.");
			onBack?.();
		} catch {
			toastError("Failed to update. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	const handleAppSave = async () => {
		if (!canEdit) {
			toastError("You don't have permission to modify these settings.");
			return;
		}
		setLoading(true);
		try {
			const res = await apiService({
				method: "post",
				url: "users/enable-applock",
				data: { device_id: device_Id, switch_id: relay_id, app_switch_lock: appLockOn },
			});
			if (res?.status === 200) {
				try {
					const switchDetails = getAllSwitchDetails_Temp();
					const serialSwitchData = switchDetails?.[serial_no];
					const switchIndex = serialSwitchData?.switches?.findIndex(
						(item) => String(item?.switch_id) === String(relay_id),
					);
					if (serialSwitchData && switchIndex !== -1) {
						serialSwitchData.switches[switchIndex] = {
							...serialSwitchData.switches[switchIndex],
							app_switch_lock: appLockOn,
						};
						setSwitchesDetails_Temp(switchDetails);
					}
				} catch (error) {
					saveConsole("error", "App Switch Lock cache update", error);
				}
				dispatch(
					updateDeviceSettings({
						serial_no,
						relayId: relay_id,
						settings: { app_switch_lock: appLockOn },
					}),
				);
				toastSuccess(appLockOn ? "App lock enabled." : "App lock disabled.");
				onBack?.();
			} else {
				toastError("Failed to update App Switch Lock.");
			}
		} finally {
			setLoading(false);
		}
	};

	const handleSave = () => (tab === "physical" ? handlePhysicalSave() : handleAppSave());

	return (
		<div
			{...elementProps("SwitchLock_Container")}
			className="flex flex-col h-full overflow-hidden"
		>
			{/* <p className="text-xs mb-5 leading-relaxed" style={{ color: colors.textSecondary }}>
				Automatically turn the device on or off based on your configured settings.
			</p> */}

			<div
				className="flex rounded-full p-2 gap-1 mb-5"
				style={{ background: theme.colors.card2 }}
			>
				{TABS.map((t) => {
					const active = t.key === tab;
					return (
						<button
							{...elementProps("SwitchLock_Button1")}
							key={t.key}
							onClick={() => setTab(t.key)}
							className="flex-1 p-4 rounded-full text-[13px] font-semibold transition-all duration-200"
							style={{
								background: active ? theme.colors.primaryBrand : "transparent",
								color: active ? "#fff" : colors.textSecondary,
								border: "none",
								cursor: "pointer",
							}}
						>
							{t.label}
						</button>
					);
				})}
			</div>

			<div className="flex-1 overflow-y-auto">
				{tab === "physical" && (
					<LockCard
						colors={colors}
						label="Physical lock"
						isOn={lockOn}
						onToggle={(val) => (canEdit ? setLockOn(val) : toastError("No permission."))}
						description="The Physical Lock Mode allows users to disable a smart panel's physical switches, ensuring the device can only be controlled via the mobile app. This prevents accidental toggles and enhances security, while still offering an emergency override option."
						note="In emergencies, users can override the lock by tapping the physical switch 5 times consecutively within 10 seconds, which disables lock mode for that specific switch. The change will sync to all users once the device reconnects."
						theme={theme}
					/>
				)}

				{tab === "app" && (
					<LockCard
						colors={colors}
						label="App lock"
						isOn={appLockOn}
						onToggle={(val) => (canEdit ? setAppLockOn(val) : toastError("No permission."))}
						description="App Lock enables monitoring mode. This mode mimics the physical device behavior without user intervention from the app. Use this when you want to control devices only through physical switches while monitoring status in the app."
						// note="The App Switch Lock feature monitors devices without interaction. It simulates behavior, allowing control via switches. In emergencies, tap the switch five times to disable the lock and sync changes."
						theme={theme}
					/>
				)}
			</div>

			{/* ── Footer: Cancel + Save Changes (matches image) ── */}
			<div className="flex gap-3 mt-5">
				<button
					{...elementProps("SwitchLock_Back_Button")}
					onClick={onBack}
					disabled={loading}
					className="flex-1 py-3 rounded-full text-sm font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
					style={{
						background: "transparent",
						color: colors.textPrimary,
						border: `1.5px solid ${colors.border}`,
						cursor: "pointer",
					}}
				>
					Cancel
				</button>

				<button
					{...elementProps("SwitchLock_Save_Button")}
					onClick={handleSave}
					disabled={loading}
					className="flex-1 py-3 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
					style={{
						background: colors.primaryBrand,
						color: "#fff",
						border: "none",
						cursor: "pointer",
					}}
				>
					{loading ? "Saving…" : "Save Changes"}
				</button>
			</div>
		</div>
	);
};

export default SwitchLock;
