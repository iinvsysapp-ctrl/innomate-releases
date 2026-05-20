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
export const getAlertsAPI = (limit = 10, signal) =>
	apiService({
		method: "get",
		url: DASHBOARD_SUB_URL.ALERTS,
		signal,
		skipToast: true,
	});

export const getCostSavingsAPI = (userId, startMonth, endMonth, signal) =>
	apiService({
		method: "get",
		baseUrl: APP_CONFIG.BASEURL1,
		url: `${DASHBOARD_SUB_URL.COST_SAVINGS}?user_id=${userId}&start=${startMonth}&end=${endMonth}`,
		signal,
		skipToast: true,
	});

export const addCostSavingsAPI = ({ userId, currency, slabs, parent_location_id }) => {
	let payload = {
		user_id: userId,
		currency: currency,
		slabs: slabs,
		parent_location_id: parent_location_id,
	};
	return apiService({
		method: "post",
		baseUrl: APP_CONFIG.BASEURL1,
		url: DASHBOARD_SUB_URL.ENERGY_COST,
		data: payload,
		skipToast: true,
	});
};

export const getEnergyCostAPI = (userId) =>
	apiService({
		method: "get",
		baseUrl: APP_CONFIG.BASEURL1,
		url: `${DASHBOARD_SUB_URL.ENERGY_COST}?user_id=${userId}`,
		// signal,
		skipToast: true,
	});

export const updateAlertAPI = (alert_id) =>
	apiService({
		method: "get",
		baseUrl: APP_CONFIG.BASEURL1,
		url: `${DASHBOARD_SUB_URL.ALERTS}?alert_id=${alert_id}/ack`,
		// signal,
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
