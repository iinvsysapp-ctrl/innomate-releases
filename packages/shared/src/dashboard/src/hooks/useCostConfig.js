// shared/src/hooks/useCostConfig.js
import { useState, useCallback } from "react";
import { addCostConfig } from "../domain";
import { toastShow } from "../../../commonService/toast";

export function useCostConfig({ userId, onSuccess } = {}) {
	const [configOpen, setConfigOpen] = useState(false);
	const [saving, setSaving] = useState(false);
	const [saveError, setSaveError] = useState(null);

	const openConfig = useCallback(() => {
		setSaveError(null);
		setConfigOpen(true);
	}, []);

	const closeConfig = useCallback(() => {
		if (saving) return;
		setConfigOpen(false);
	}, [saving]);

	const saveTariff = useCallback(
		async (payload) => {
			setSaving(true);
			setSaveError(null);

			try {
				const locationId = payload.applyToAll ? payload.levelRootId : payload.locationId;

				const result = await addCostConfig({
					userId,
					currency: payload.currency,
					locationId, // → parent_location_id in API body
					slabs: payload.slabs, // [{ from, to, rate }] — mapped inside addCostConfig
					billMonth: payload.billMonth, // "YYYY-MM" → split into year + month in domain
				});

				if (result.success) {
					toastShow("Tariff saved successfully.", "success");
					setConfigOpen(false);
					onSuccess?.(result);
				} else {
					const msg = result.message ?? "Failed to save configuration.";
					toastShow(msg);
					setSaveError(msg);
				}
			} catch (e) {
				const msg =
					e?.response?.data?.message || e?.message || "Unexpected error. Please try again.";
				toastShow(msg);
				setSaveError(msg);
			} finally {
				setSaving(false);
			}
		},
		[userId, onSuccess],
	);

	return { configOpen, openConfig, closeConfig, saveTariff, saving, saveError };
}
