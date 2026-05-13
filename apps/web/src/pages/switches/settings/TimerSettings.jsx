import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { apiService, toastError, toastSuccess, updateDeviceSettings, useTheme, elementProps } from "@packages/shared";
import SettingToggleCard from "./SettingToggleCard";

const NumericInput = ({ value, onChange, placeholder, unit, error, colors, max }) => (
	<div className="flex flex-col gap-1 flex-1">
		<div
			className="flex items-center gap-2 rounded-xl px-4"
			style={{ background: colors.card2, height: 52 }}
		>
			<input
				{...elementProps("TimerSettings_Input")}
				type="number"
				min={0}
				max={max}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				className="flex-1 bg-transparent outline-none text-sm font-semibold"
				style={{ color: colors.textPrimary }}
			/>
			<span className="text-xs font-medium" style={{ color: colors.textSecondary }}>
				{unit}
			</span>
		</div>
		<AnimatePresence>
			{error && (
				<motion.p
					initial={{ opacity: 0, y: -4 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0 }}
					className="text-xs"
					style={{ color: colors.red }}
				>
					{error}
				</motion.p>
			)}
		</AnimatePresence>
	</div>
);

const TimerSettings = ({ switchData: relay_id, serial_no, colors, onBack, deviceData }) => {
	const dispatch = useDispatch();
	const settingsDetails = useSelector((s) => s.settings_state?.settings_data?.[serial_no]);
	const associativeDevices = useSelector((s) => s.deviceDetails_state?.associativeDevices);
	const device_Id = associativeDevices?.[serial_no]?.device_Id ?? deviceData?.device_Id;
	const connectivity = useSelector(
		(s) => s.deviceStatus_state?.connection?.[serial_no]?.connection,
	);

	const switchSetting = settingsDetails?.[relay_id];
	const access = deviceData?.access ?? null;

	const [timerOn, setTimerOn] = useState(switchSetting?.set_timer || false);
	const [hours, setHours] = useState(String(Math.floor((switchSetting?.timer_dur ?? 0) / 60)));
	const [minutes, setMinutes] = useState(String((switchSetting?.timer_dur ?? 0) % 60));
	const [hoursErr, setHoursErr] = useState("");
	const [minsErr, setMinsErr] = useState("");
	const [loading, setLoading] = useState(false);
	const { theme } = useTheme();

	const canEdit = access == null || access === "1";

	const validateHours = (v) =>
		!v
			? "Required"
			: isNaN(v)
				? "Numbers only"
				: ((n) => (n < 0 || n > 23 ? "0–23" : ""))(Number(v));
	const validateMinutes = (v) =>
		!v
			? "Required"
			: isNaN(v)
				? "Numbers only"
				: ((n) => (n < 0 || n > 59 ? "0–59" : ""))(Number(v));

	const handleHoursChange = (v) => {
		const clean = v.replace(/[^0-9]/g, "");
		setHours(clean);
		setHoursErr(validateHours(clean));
	};
	const handleMinutesChange = (v) => {
		const clean = v.replace(/[^0-9]/g, "");
		setMinutes(clean);
		setMinsErr(validateMinutes(clean));
	};

	const handleSave = async () => {
		if (!connectivity) {
			toastError("Device not connected. Please try again.");
			return;
		}

		if (!canEdit) {
			toastError("No permission.");
			return;
		}

		if (timerOn) {
			const hErr = validateHours(hours);
			const mErr = validateMinutes(minutes);
			setHoursErr(hErr);
			setMinsErr(mErr);
			if (hErr || mErr) return;
			if (Number(hours) === 0 && Number(minutes) === 0) {
				toastError("Hours and minutes can't both be 0");
				return;
			}
		}

		const totalMinutes = (parseInt(hours) || 0) * 60 + (parseInt(minutes) || 0);

		setLoading(true);
		try {
			const response = await apiService({
				url: "devices/set-timer",
				data: {
					device_id: device_Id,
					switch_id: relay_id,
					set_timer: timerOn,
					timer_dur: totalMinutes,
				},
			});

			if (response?.status === 200) {
				dispatch(
					updateDeviceSettings({
						serial_no,
						relayId: relay_id,
						settings: { set_timer: timerOn, timer_dur: timerOn ? totalMinutes : 0 },
					}),
				);
				toastSuccess("Timer updated successfully.");
				onBack?.();
			} else {
				toastError("Failed to update timer.");
			}
		} finally {
			setLoading(false);
		}
	};

	return (
		<div
          {...elementProps("TimerSettings_Container")} className="flex flex-col h-full overflow-hidden">
			<div className="flex-1 overflow-y-auto">
				<SettingToggleCard
					colors={colors}
					label="Timer ON"
					isOn={timerOn}
					onToggle={(val) => (canEdit ? setTimerOn(val) : toastError("No permission."))}
					description="Configuring the Device ON duration will update the device with the entered value as the default duration for the switch to be ON."
					theme={theme}
				/>

				<AnimatePresence>
					{timerOn && (
						<motion.div
							key="timer-inputs"
							initial={{ opacity: 0, height: 0 }}
							animate={{ opacity: 1, height: "auto" }}
							exit={{ opacity: 0, height: 0 }}
							className="overflow-hidden"
						>
							<div className=" rounded-4xl p-5 mb-4" style={{ background: theme.colors.card1 }}>
								<p className="text-sm font-bold mb-4" style={{ color: theme.colors.textPrimary }}>
									Set Duration
								</p>

								<div className="flex flex-col gap-3">
									<NumericInput
										value={hours}
										onChange={handleHoursChange}
										placeholder="0–23"
										unit="hr"
										error={hoursErr}
										colors={colors}
										max={23}
									/>
									<NumericInput
										value={minutes}
										onChange={handleMinutesChange}
										placeholder="0–59"
										unit="min"
										error={minsErr}
										colors={colors}
										max={59}
									/>
								</div>

								<p className="text-xs mt-3" style={{ color: theme.colors.textSecondary }}>
									<span className="px-2" style={{ color: theme.colors.primaryBrand }}>
										Note:
									</span>
									Hours (0–23) · Minutes (0–59)
								</p>
							</div>
						</motion.div>
					)}
				</AnimatePresence>
			</div>
			<div className="flex gap-3 mt-5">
				<button
					{...elementProps("TimerSettings_Back_Button")}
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
					{...elementProps("TimerSettings_Save_Button")}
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

export default TimerSettings;