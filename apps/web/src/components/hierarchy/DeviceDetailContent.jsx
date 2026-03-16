import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import Breadcrumb from "../common/BreadCrumb";
import { useState, useRef, useEffect } from "react";
import { apiService, toastSuccess } from "@packages/shared";

export default function DeviceDetailContent({
	device,
	breadcrumb = [],
	onNavigate,
	onUpdateDevice,
	onRefresh,
	onClose,
}) {
	const { theme } = useTheme();
	const [deviceName, setDeviceName] = useState(device?.name ?? "");
	const [saving, setSaving] = useState(false);

	const deviceNameRef = useRef(deviceName);
	useEffect(() => {
		deviceNameRef.current = deviceName;
	}, [deviceName]);

	useEffect(() => {
		setDeviceName(device?.name ?? "");
	}, [device?.device_Id, device?.name]);

	if (!device) return null;

	const switchCount =
		device.switches?.length ?? device.switch_count ?? device.no_of_switches ?? 0;
	const parentLocation = breadcrumb[breadcrumb.length - 1]?.name ?? device.parentName ?? "—";
	const region = device?.region ?? "—";
	const timezone = device?.timezone ?? "—";
	const isDirty = deviceName !== (device.name ?? "");

	const handleSave = async () => {
		const currentName = deviceNameRef.current;
		if (!currentName || currentName === device.name || saving) return;
		setSaving(true);
		try {
			const response = await apiService({
				method: "post",
				url: `devices/updateDeviceName`,
				data: {
					device_id: device.device_Id,
					name: currentName,
				},
			});
			if (response?.status >= 200 && response?.status <= 299) {
				toastSuccess("Device name updated.");
				setDeviceName(currentName);
				onUpdateDevice?.(device.device_Id ?? device._id, { name: currentName });
				await onRefresh?.();
				onClose?.();
			}
		} finally {
			setSaving(false);
		}
	};

	return (
		<div
			className="flex flex-col h-full w-full min-h-0 overflow-hidden"
			style={{ backgroundColor: theme.colors.card }}
		>
			{/* ── HEADER ── */}
			<div className="px-5 py-3 lg:py-4 w-full">
				<div
					className="flex flex-col w-full pb-3"
					style={{ borderBottom: `1px solid ${theme.colors.divider}` }}
				>
					<h2
						className="font-bold leading-tight"
						style={{ color: theme.colors.text, fontSize: 22 }}
					>
						Device Details
					</h2>
					{breadcrumb.length > 0 && (
						<div className="mt-1">
							<Breadcrumb items={breadcrumb} onNavigate={onNavigate} />
						</div>
					)}
				</div>
			</div>

			{/* ── BODY ── */}
			<div className="flex-1 overflow-y-auto min-h-0 px-5 pb-4 flex flex-col gap-5">
				{/* Device Name */}
				<div>
					<div className="flex items-center justify-between mb-1.5">
						<label
							className="font-semibold tracking-wide"
							style={{ color: theme.colors.text, fontSize: FONT.SECONDARY, letterSpacing: "0.06em" }}
						>
							DEVICE NAME
						</label>
						{isDirty && (
							<button
								onClick={handleSave}
								disabled={saving}
								className="shrink-0 font-semibold ml-4 mt-1 cursor-pointer"
								style={{ color: theme.colors.primary, fontSize: FONT.SECONDARY }}
							>
								{saving ? "Saving…" : "Save Changes"}
							</button>
						)}
					</div>
					<input
						type="text"
						value={deviceName}
						onChange={(e) => setDeviceName(e.target.value)}
						className="w-full rounded-2xl px-4 py-3 outline-none transition-all"
						style={{
							backgroundColor: theme.colors.background,
							color: theme.colors.text,
							fontSize: FONT.BODY,
							border: `1.5px solid ${isDirty ? theme.colors.primary : "transparent"}`,
						}}
					/>
				</div>

				{/* System Information */}
				<div>
					<label
						className="block mb-3 font-semibold tracking-wide"
						style={{ color: theme.colors.text, fontSize: FONT.SECONDARY, letterSpacing: "0.06em" }}
					>
						SYSTEM INFORMATION
					</label>
					<div
						className="rounded-2xl overflow-hidden"
						style={{ border: `1px solid ${theme.colors.divider}` }}
					>
						{[
							{ label: "Switches", value: switchCount },
							{ label: "Location", value: parentLocation },
							{ label: "Region", value: region },
							{ label: "Timezone", value: timezone },
						].map((row, i, arr) => (
							<div
								key={row.label}
								className="flex items-center justify-between px-4 py-3"
								style={{
									borderBottom: i < arr.length - 1 ? `1px solid ${theme.colors.divider}` : "none",
								}}
							>
								<span
									className="font-medium shrink-0"
									style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
								>
									{row.label}
								</span>
								<span
									className="font-semibold text-right ml-4 truncate"
									style={{ color: theme.colors.text, fontSize: FONT.SECONDARY }}
								>
									{row.value}
								</span>
							</div>
						))}
					</div>
				</div>

				{/* Hardware Info */}
				{(device.hw_vrs || device.cur_firm_vrs) && (
					<div>
						<label
							className="block mb-3 font-semibold tracking-wide"
							style={{ color: theme.colors.text, fontSize: FONT.SECONDARY, letterSpacing: "0.06em" }}
						>
							HARDWARE
						</label>
						<div
							className="rounded-2xl overflow-hidden"
							style={{ border: `1px solid ${theme.colors.divider}` }}
						>
							{[
								device.hw_vrs && { label: "Hardware Version", value: device.hw_vrs },
								device.cur_firm_vrs && { label: "Firmware Version", value: device.cur_firm_vrs },
							]
								.filter(Boolean)
								.map((row, i, arr) => (
									<div
										key={row.label}
										className="flex items-center justify-between px-4 py-3"
										style={{
											borderBottom: i < arr.length - 1 ? `1px solid ${theme.colors.divider}` : "none",
										}}
									>
										<span
											className="font-medium shrink-0"
											style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
										>
											{row.label}
										</span>
										<span
											className="font-semibold text-right ml-4 font-mono"
											style={{ color: theme.colors.text, fontSize: FONT.SECONDARY }}
										>
											{row.value}
										</span>
									</div>
								))}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
