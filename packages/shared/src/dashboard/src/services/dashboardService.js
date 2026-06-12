// shared/src/dashboard/services/dashboardService.js
import { apiService } from "../../../commonService";
import { DASHBOARD_SUB_URL } from "../constants/urls";
import { APP_CONFIG } from "@packages/shared";

export const getUserDeviceSummaryAPI = (userId, signal) =>
	apiService({
		method: "get",
		url: `${DASHBOARD_SUB_URL.OVERVIEW}?user_id=${userId}`,
		signal,
		skipToast: true,
	});

export const getDeviceHealthAPI = (signal) =>
	apiService({
		method: "get",
		url: DASHBOARD_SUB_URL.DEVICE_HEALTH,
		signal,
		skipToast: true,
	});
export const getMonthlyEnergyAPI = ({ userId, timezone, startEpoch, endEpoch }, signal) => {
	const qs =
		`user_id=${encodeURIComponent(userId)}` +
		`&timezone=${timezone}` + // ← raw, no encoding
		`&start_epoch=${startEpoch}` +
		`&end_epoch=${endEpoch}`;

	return apiService({
		method: "get",
		baseUrl: APP_CONFIG.BASEURL1,
		url: `${DASHBOARD_SUB_URL.ENERGY}?${qs}`,
		signal,
		skipToast: true,
	});
};
/**
 * Monthly energy chart.
 * @param {Object} params
 * @param {string} params.userId
 * @param {string} params.timezone        e.g. "Asia/Kolkata"
 * @param {number} params.startEpoch
 * @param {number} params.endEpoch
 * @param {string} [params.usageType]     "energy" | "cost" (default "energy")
 * @param {Object} [params.sharedInfo]    { isShared: boolean, assignedFrom?: string }
 * @param {AbortSignal} [signal]
 */
export const getMonthlyEnergyChartAPI = (
	{ userId, timezone, startEpoch, endEpoch, usageType = "energy", sharedInfo },
	signal,
) => {
	const body = {
		user_id: userId,
		timezone,
		start_epoch: startEpoch,
		end_epoch: endEpoch,
		shared: !!sharedInfo?.isShared,
		usage_type: usageType,
	};
	// Only include assignedFrom when shared AND we have a value
	if (sharedInfo?.isShared && sharedInfo?.assignedFrom) {
		body.assignedFrom = sharedInfo.assignedFrom;
	}

	return apiService({
		method: "post",
		baseUrl: APP_CONFIG.BASEURL1,
		url: DASHBOARD_SUB_URL.ENERGY_CHART,
		data: body,
		signal,
		skipToast: true,
	});
};
export const getPowerChartAPI = (filter = "all", signal) => {
	const url =
		filter === "all"
			? DASHBOARD_SUB_URL.POWER_CHART
			: `${DASHBOARD_SUB_URL.POWER_CHART}?filter=${filter}`;

	return apiService({
		method: "get",
		url,
		signal,
		skipToast: true,
	});
};
export const getAlertsAPI = ({ userId, limit = 10, page = 1 } = {}, signal) => {
	let qs = `limit=${limit}&page=${page}`;
	if (userId) qs += `&user_id=${userId}`;
	return apiService({
		method: "get",
		baseUrl: APP_CONFIG.BASEURL,
		url: `${DASHBOARD_SUB_URL.ALERTS}?${qs}`,
		signal,
		skipToast: true,
	});
};

export const getCostSavingsAPI = (
	userId,
	startMonth,
	endMonth,
	timezone,
	shared,
	include_weeks, // accepted for call-site compatibility; backend rejects this param
	signal,
) =>
	apiService({
		method: "get",
		baseUrl: APP_CONFIG.BASEURL1,
		// NOTE: do NOT send `include_weeks` — the backend returns 422
		// ("include_weeks" is not allowed) when this query param is present.
		url: `${DASHBOARD_SUB_URL.COST_SAVINGS}?user_id=${userId}&start=${startMonth}&end=${endMonth}&timezone=${timezone}&shared=${!!shared?.isShared}&include_weeks=${include_weeks}`,
		signal,
		skipToast: true,
	});

export const addCostSavingsAPI = ({
	userId,
	currency,
	slabs,
	parent_location_id,
	year,
	month,
}) => {
	const payload = {
		user_id: userId,
		currency,
		slabs,
		parent_location_id,
		year,
		month,
	};
	return apiService({
		method: "post",
		baseUrl: APP_CONFIG.BASEURL1,
		url: DASHBOARD_SUB_URL.ENERGY_COST,
		data: payload,
		skipToast: true,
	});
};

export const getEnergyCostAPI = ({ userId, year, month } = {}) => {
	let qs = `user_id=${userId}`;
	if (year != null && month != null) qs += `&year=${year}&month=${month}`;
	return apiService({
		method: "get",
		baseUrl: APP_CONFIG.BASEURL1,
		url: `${DASHBOARD_SUB_URL.ENERGY_COST}?${qs}`,
		skipToast: true,
	});
};

export const deleteEnergyCostAPI = ({ parent_location_id, year, month } = {}) => {
	let qs = `parent_location_id=${parent_location_id}`;
	if (year != null && month != null) qs += `&year=${year}&month=${month}`;
	return apiService({
		method: "delete",
		baseUrl: APP_CONFIG.BASEURL1,
		url: `${DASHBOARD_SUB_URL.ENERGY_COST}?${qs}`,
		skipToast: true,
	});
};

export const backfillEnergyCostAPI = ({ year, month }) =>
	apiService({
		method: "post",
		baseUrl: APP_CONFIG.BASEURL1,
		url: DASHBOARD_SUB_URL.ENERGY_COST_BACKFILL,
		data: { year, month },
		skipToast: true,
	});

export const updateAlertAPI = (alert_id) =>
	apiService({
		method: "patch",
		baseUrl: APP_CONFIG.BASEURL,
		url: `${DASHBOARD_SUB_URL.ALERTS}/${alert_id}/ack`,
		skipToast: true,
	});

export const getUnackCountAPI = (signal) =>
	apiService({
		method: "get",
		url: DASHBOARD_SUB_URL.ALERTS_UNACK_COUNT,
		signal,
		skipToast: true,
	});

export const getDeviceMonitoringAPI = (payload, signal) =>
	apiService({
		method: "post",
		baseUrl: APP_CONFIG.BASEURL1,
		url: DASHBOARD_SUB_URL.DEVICE_MONITORING,
		data: payload,
		signal,
		skipToast: true,
	});

export const getEnergyComparisonAPI = (payload, signal) => {
	const body = {
		user_id: payload?.user_id,
		timezone: payload?.timezone,
		start_epoch: payload?.start_epoch,
		end_epoch: payload?.end_epoch,
		shared: !!payload?.sharedInfo?.isShared,
	};
	if (payload?.sharedInfo?.isShared && payload?.sharedInfo?.assignedFrom) {
		body.assignedFrom = payload?.sharedInfo?.assignedFrom;
	}

	return apiService({
		method: "post",
		baseUrl: APP_CONFIG.BASEURL1,
		url: DASHBOARD_SUB_URL.ENERGY_COMPARISON,
		data: body,
		signal,
		skipToast: true,
	});
};
