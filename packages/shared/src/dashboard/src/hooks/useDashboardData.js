// shared/src/dashboard/hooks/useDashboardData.js
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchDashboardBatch } from "../domain/dashboardDomain";
import { DASHBOARD_POLL_INTERVAL_MS, getUserTimezone } from "../constants/urls";
import { getLast12MonthsEpoch, getLast12MonthsRange } from "../utils/dashboardUtils";
import { getDeviceZone } from "../../../statistics_module";
import { getUserBasedPayload } from "../../../router_module";

export default function useDashboardData({
	userId,
	timezone,
	energyRange = getLast12MonthsEpoch(),
	sections,
	sharedInfo,
	powerRange = { year: new Date().getFullYear() },
	pollInterval = DASHBOARD_POLL_INTERVAL_MS,
	enabled = true,
	deviceMonitoringConfig = {},
} = {}) {
	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [error, setError] = useState(null);
	const [sectionErrors, setSectionErrors] = useState({});
	const [lastUpdated, setLastUpdated] = useState(null);

	const abortRef = useRef(null);
	const timerRef = useRef(null);
	const mountedRef = useRef(true);

	// Stable refs
	const sectionsRef = useRef(sections);
	sectionsRef.current = sections;
	const userIdRef = useRef(userId);
	userIdRef.current = userId;

	const isReady = !!userId && enabled;
	const ctxRef = useRef({});
	const { start, end } = getLast12MonthsRange();

	ctxRef.current = {
		userId,
		timezone,
		startMonth: start,
		endMonth: end,
		energy: energyRange,
		power: powerRange,
		sharedInfo,
		deviceMonitoring: deviceMonitoringConfig,
	};
	const load = useCallback(async ({ silent = false } = {}) => {
		if (!userIdRef.current) return;

		abortRef.current?.abort();
		const controller = new AbortController();
		abortRef.current = controller;

		if (silent) setRefreshing(true);
		else setLoading(true);

		let resolvedTimezone = ctxRef.current.timezone;
		if (getDeviceZone && getUserBasedPayload) {
			try {
				const tz = await getDeviceZone(getUserBasedPayload());
				if (tz?.timezone) {
					resolvedTimezone = tz.timezone;
				} else {
					resolvedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
				}
			} catch (e) {
				// fall back to default timezone silently
			}
		}
		const result = await fetchDashboardBatch(sectionsRef.current, controller.signal, {
			...ctxRef.current,
			timezone: resolvedTimezone,
		});

		if (!mountedRef.current || controller.signal.aborted) return result;

		if (result.success) {
			setData((prev) => ({ ...(prev ?? {}), ...result.data }));
			setLastUpdated(result.fetchedAt);
			setError(null);
			setSectionErrors(result.errors ?? {});
		} else if (!result.aborted) {
			setError(result.message || "Failed to load dashboard");
			setSectionErrors(result.errors ?? {});
		}

		setLoading(false);
		setRefreshing(false);
		return result;
	}, []);

	const refresh = useCallback(() => load({ silent: true }), [load]);

	useEffect(() => {
		mountedRef.current = true;

		if (!isReady) {
			setLoading(false);
			return () => {
				mountedRef.current = false;
			};
		}

		load({ silent: false });

		const startPolling = () => {
			if (pollInterval <= 0) return;
			stopPolling();
			timerRef.current = setInterval(() => {
				if (document.visibilityState === "visible") {
					load({ silent: true });
				}
			}, pollInterval);
		};
		const stopPolling = () => {
			if (timerRef.current) {
				clearInterval(timerRef.current);
				timerRef.current = null;
			}
		};
		const onVisibilityChange = () => {
			if (document.visibilityState === "visible") {
				load({ silent: true });
				startPolling();
			} else {
				stopPolling();
			}
		};

		startPolling();
		document.addEventListener("visibilitychange", onVisibilityChange);

		return () => {
			mountedRef.current = false;
			stopPolling();
			abortRef.current?.abort();
			document.removeEventListener("visibilitychange", onVisibilityChange);
		};
	}, [isReady, pollInterval, load]); // re-runs when userId arrives

	return { data, loading, refreshing, error, sectionErrors, lastUpdated, refresh };
}
