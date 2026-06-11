// shared/src/dashboard/domain/dashboardDomain.js
import { ALL_DASHBOARD_SECTIONS, DASHBOARD_SECTIONS } from "../constants/urls";
import {
	getDeviceHealthAPI,
	getUnackCountAPI,
	getPowerChartAPI,
	getAlertsAPI,
	getCostSavingsAPI,
	getDeviceMonitoringAPI,
	getUserDeviceSummaryAPI,
	getMonthlyEnergyAPI,
	getMonthlyEnergyChartAPI,
	getEnergyCostAPI,
	getEnergyComparisonAPI,
	addCostSavingsAPI,
	deleteEnergyCostAPI,
	backfillEnergyCostAPI,
	updateAlertAPI,
} from "../services/dashboardService";
import {
	normalizeOverview,
	normalizeDeviceHealth,
	normalizeEnergy,
	normalizePowerChart,
	normalizeAlerts,
	normalizeCostSavings,
	normalizeDeviceMonitoring,
	normalizeEnergyComparison,
} from "../utils/dashboardUtils";

const ok = (r) => r?.status >= 200 && r?.status <= 299;

const errorMessage = (e, fallback = "Something went wrong") =>
	e?.response?.data?.message || e?.response?.data?.error || e?.message || fallback;

const isAborted = (e) => e?.name === "CanceledError" || e?.code === "ERR_CANCELED";

const SECTION_REGISTRY = {
	[DASHBOARD_SECTIONS.OVERVIEW]: {
		api: (signal, ctx) => getUserDeviceSummaryAPI(ctx.userId, signal),
		normalize: normalizeOverview,
	},

	[DASHBOARD_SECTIONS.ENERGY]: {
		api: (signal, ctx) =>
			getMonthlyEnergyChartAPI(
				{
					userId: ctx.userId,
					timezone: ctx.timezone,
					startEpoch: ctx.energy?.startEpoch,
					endEpoch: ctx.energy?.endEpoch,
					usageType: ctx.energy?.usageType ?? "energy",
					sharedInfo: ctx.sharedInfo,
				},
				signal,
			),
		normalize: normalizeEnergy,
	},
	[DASHBOARD_SECTIONS.POWER_CHART]: {
		api: (signal, ctx) => {
			return getPowerChartAPI(ctx.powerChart?.filter ?? "all", signal);
		},
		normalize: normalizePowerChart,
	},
	[DASHBOARD_SECTIONS.DEVICE_HEALTH]: {
		api: async (signal, ctx) => {
			const [healthRes, unackRes] = await Promise.allSettled([
				getDeviceHealthAPI(signal),
				getUnackCountAPI(signal),
			]);
			const healthData =
				healthRes.status === "fulfilled" && ok(healthRes.value)
					? (healthRes.value?.data?.data ?? healthRes.value?.data ?? {})
					: {};
			const unacknowledgedCount =
				unackRes.status === "fulfilled"
					? (unackRes.value?.data?.data?.unacknowledged_count ??
					   unackRes.value?.data?.unacknowledged_count ??
					   0)
					: 0;
			return {
				status: 200,
				data: { data: { ...healthData, unacknowledged_count: unacknowledgedCount } },
			};
		},
		normalize: normalizeDeviceHealth,
	},

	[DASHBOARD_SECTIONS.ALERTS]: {
		api: (signal, ctx) => getAlertsAPI({ userId: ctx.userId, limit: 4, page: 1 }, signal),
		normalize: normalizeAlerts,
	},
	[DASHBOARD_SECTIONS.COST_SAVINGS]: {
		api: (signal, ctx) =>
			getCostSavingsAPI(
				ctx.userId,
				ctx.startMonth,
				ctx.endMonth,
				ctx.timezone,
				ctx.sharedInfo,
				false, // include_weeks — dashboard cards don't need weekly breakdown
				signal,
			),
		normalize: normalizeCostSavings,
	},
	// [DASHBOARD_SECTIONS.ENERGY_COST]: {
	// 	api: (signal, ctx) => getEnergyCostAPI(ctx.userId, signal),
	// 	normalize: normalizeCostSavings,
	// },
	[DASHBOARD_SECTIONS.ENERGY_COMPARISON]: {
		api: (signal, ctx) =>
			getEnergyComparisonAPI(
				{
					user_id: ctx.userId,
					start_epoch: ctx.energy?.startEpoch,
					end_epoch: ctx.energy?.endEpoch,
					timezone: ctx.timezone,
					sharedInfo: ctx.sharedInfo,
				},
				signal,
			),
		normalize: normalizeEnergyComparison,
	},
	[DASHBOARD_SECTIONS.DEVICE_MONITORING]: {
		api: (signal, ctx) =>
			getDeviceMonitoringAPI(
				{
					user_id: ctx.userId,
					month: ctx.deviceMonitoring?.month ?? new Date().getMonth() + 1,
					year: ctx.deviceMonitoring?.year ?? new Date().getFullYear(),
					timezone: ctx.timezone,
					sort_by: ctx.deviceMonitoring?.sortBy ?? "energy_consume",
					sort_order: ctx.deviceMonitoring?.sortOrder ?? "desc",
					page: ctx.deviceMonitoring?.page ?? 1,
					limit: ctx.deviceMonitoring?.limit ?? 20,
					shared: !!ctx.sharedInfo?.isShared,
					overtime_threshold_hours: ctx.deviceMonitoring?.overtimeThresholdHours ?? 150,
				},
				signal,
			),
		normalize: normalizeDeviceMonitoring,
	},
};
// Run one section: returns { success, data?, message?, aborted? }
const runSection = async (key, signal, ctx = {}) => {
	const entry = SECTION_REGISTRY[key];
	if (!entry) return { success: false, message: `Unknown section: ${key}` };

	try {
		const response = await entry.api(signal, ctx); // ← pass ctx down
		if (ok(response)) {
			const raw = response.data?.data ?? response.data ?? {};
			return { success: true, data: entry.normalize(raw) };
		}
		return { success: false, message: response?.data?.message ?? "Request failed" };
	} catch (e) {
		if (isAborted(e)) return { success: false, aborted: true };
		return { success: false, message: errorMessage(e) };
	}
};

export const fetchDashboardBatch = async (sections, signal, ctx = {}) => {
	const keys = Array.isArray(sections) && sections.length ? sections : ALL_DASHBOARD_SECTIONS;

	const results = await Promise.allSettled(
		keys.map((key) => runSection(key, signal, ctx)), // ← forward ctx
	);

	if (signal?.aborted) {
		return { success: false, aborted: true };
	}

	const data = {};
	const errors = {};
	let successCount = 0;

	results.forEach((res, idx) => {
		const key = keys[idx];
		if (res.status === "fulfilled") {
			const payload = res.value;
			if (payload.success) {
				data[key] = payload.data;
				successCount++;
			} else if (!payload.aborted) {
				errors[key] = payload.message;
			}
		} else {
			errors[key] = res.reason?.message ?? "Unexpected error";
		}
	});

	return {
		success: successCount > 0,
		data,
		errors,
		fetchedAt: Date.now(),
		partial: successCount > 0 && Object.keys(errors).length > 0,
	};
};

export const fetchSection = async (key, signal, ctx = {}) => {
	const result = await runSection(key, signal, ctx);
	return { ...result, key, fetchedAt: Date.now() };
};

export const getEnergyMonitor = async ({
	userId,
	timezone,
	startEpoch,
	endEpoch,
	usageType,
	sharedInfo,
}) => {
	try {
		const response = await getMonthlyEnergyChartAPI({
			userId: userId,
			timezone: timezone,
			startEpoch: startEpoch,
			endEpoch: endEpoch,
			usageType: usageType ?? "energy",
			sharedInfo: sharedInfo,
		});

		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				node: response.data?.node,
				message: response.data?.message,
			};
		}

		return { success: false, message: response?.data?.message };
	} catch {
		return { success: false, message: "Network error" };
	}
};
export const getEnergyCost = async (userId, { year, month } = {}) => {
	try {
		const response = await getEnergyCostAPI({ userId, year, month });

		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				data: response.data?.data,
				message: response.data?.message,
			};
		}

		return { success: false, message: response?.data?.message };
	} catch {
		return { success: false, message: "Network error" };
	}
};

export const updateAlert = async (alertId) => {
	try {
		const response = await updateAlertAPI(alertId);

		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				data: response.data?.data,
				message: response.data?.message,
			};
		}

		return {
			success: false,
			message: response?.data?.message ?? response?.data?.error ?? "Request failed",
		};
	} catch (e) {
		// Axios throws on 4xx/5xx — extract the real server message if available
		const msg =
			e?.response?.data?.message ??
			e?.response?.data?.error ??
			e?.message ??
			"Network error";
		return { success: false, message: msg };
	}
};
export const addCostConfig = async ({
	userId,
	currency,
	locationId, // → parent_location_id
	slabs, // [{ from, to, rate }] → mapped to API shape below
	billMonth, // "YYYY-MM" → split into year + month
}) => {
	const [year, month] = billMonth
		? billMonth.split("-").map(Number)
		: [new Date().getFullYear(), new Date().getMonth() + 1];

	const body = {
		userId,
		currency,
		parent_location_id: locationId,
		year,
		month,
		slabs: slabs.map((s) => ({
			from_kwh: s.from,
			to_kwh: s.to === "" || s.to == null ? null : s.to,
			cost_per_kwh: s.rate,
		})),
	};

	try {
		const response = await addCostSavingsAPI(body);

		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				data: response.data?.data,
				message: response.data?.message,
			};
		}

		return {
			success: false,
			message: response?.data?.message ?? "Request failed",
		};
	} catch (e) {
		return {
			success: false,
			message: e?.response?.data?.message || e?.message || "Network error",
		};
	}
};

export const deleteEnergyCost = async ({ parentLocationId, year, month } = {}) => {
	try {
		const response = await deleteEnergyCostAPI({
			parent_location_id: parentLocationId,
			year,
			month,
		});

		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				data: response.data?.data,
				message: response.data?.message,
			};
		}

		return { success: false, message: response?.data?.message ?? "Request failed" };
	} catch (e) {
		return {
			success: false,
			message: e?.response?.data?.message || e?.message || "Network error",
		};
	}
};

export const backfillEnergyCost = async ({ year, month }) => {
	try {
		const response = await backfillEnergyCostAPI({ year, month });

		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				data: response.data?.data,
				message: response.data?.message,
			};
		}

		return { success: false, message: response?.data?.message ?? "Request failed" };
	} catch (e) {
		return {
			success: false,
			message: e?.response?.data?.message || e?.message || "Network error",
		};
	}
};
