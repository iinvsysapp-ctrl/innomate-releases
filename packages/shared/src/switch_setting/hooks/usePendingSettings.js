/**
 * usePendingSettings
 *
 * Global hook — call ONCE in App.jsx (or your root layout).
 *
 * Mirrors mobile SwitchScheduleComponent's pendingSettings useEffect exactly:
 *   • Watches redux ui_state.pendingSetting
 *   • On each item with status === "success", calls devices/update-thermo-info
 *   • On 200 response, dispatches updateDeviceSettings + removePendingSetting
 *   • Shows toast for paramId == 2 (temperature update)
 *
 * Why here and NOT in SwitchInfoScreen:
 *   Web navigation unmounts SwitchInfoScreen when the user goes to a settings
 *   sub-route. If the API call lived there, navigating away before the call
 *   fires would silently drop the update.  A hook in App.jsx is always mounted
 *   so it processes the queue regardless of which route is active.
 */

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	apiService,
	removePendingSetting,
	toastSuccess,
	updateDeviceSettings,
} from "@packages/shared";

export function usePendingSettings({ serial_no, relayId, device_Id } = {}) {
	const dispatch = useDispatch();
	const pendingSettings = useSelector((state) => state.ui_state.pendingSetting);

	useEffect(() => {
		if (!pendingSettings?.length) return;

		// Only process items that are ready
		const ready = pendingSettings.filter((item) => item.status === "success");
		if (!ready.length) return;

		const processAll = async () => {
			for (const item of ready) {
				try {
					// Mirrors mobile: build setting_value the same way
					const hasValue = item.value !== undefined;
					const hasToggle = item.toggle !== undefined;
					const setting_value =
						hasValue && hasToggle
							? { value: item.value, status: item.toggle }
							: hasValue
								? item.value
								: item.toggle;

					const payload = {
						device_id: device_Id,
						setting_key: item.key,
						switch_id: relayId,
						setting_value,
					};

					const response = await apiService({
						url: "devices/update-thermo-info",
						data: payload,
					});

					if (response?.status >= 200 && response?.status <= 299) {
						dispatch(
							updateDeviceSettings({
								serial_no,
								relayId,
								settings: { [item.key]: setting_value },
							}),
						);

						// Mirrors mobile: toast only for temperature (paramId 2)
						if (item.paramId === 2) {
							toastSuccess("Temperature updated successfully");
						}
					}
				} catch (err) {
					console.error("[usePendingSettings] update failed:", err);
				} finally {
					// Always remove from queue so we don't retry forever
					dispatch(removePendingSetting({ paramId: item.paramId }));
				}
			}
		};

		processAll();
		// Re-run whenever the queue changes
	}, [pendingSettings]);
}
