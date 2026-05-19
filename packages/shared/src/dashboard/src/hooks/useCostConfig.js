// shared/src/hooks/useCostConfig.js
import { useState, useCallback } from "react";
import { addCostConfig } from "../domain";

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
				});

				if (result.success) {
					setConfigOpen(false);
					onSuccess?.(result);
				} else {
					setSaveError(result.message ?? "Failed to save configuration.");
				}
			} catch (e) {
				console.error("[useCostConfig] unexpected error:", e);
				setSaveError(e?.message ?? "Unexpected error. Please try again.");
			} finally {
				setSaving(false);
			}
		},
		[userId, onSuccess],
	);

	return { configOpen, openConfig, closeConfig, saveTariff, saving, saveError };
}
