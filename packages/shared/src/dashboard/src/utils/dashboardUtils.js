// shared/src/dashboard/utils/dashboardUtils.js

const num = (v, fallback = 0) => {
	const n = Number(v);
	return Number.isFinite(n) ? n : fallback;
};

const pct = (a, b) => (b > 0 ? Math.round((a / b) * 1000) / 10 : 0);
const round = (v, p = 3) => Math.round(v * 10 ** p) / 10 ** p;

export const normalizeOverview = (o = {}) => {
	const totalDevices = num(o.total_devices ?? o.totalDevices);
	const totalAppliances = num(o.total_switch_count ?? o.totalSwitchCount ?? o.totalAppliances);

	const poweredOn = num(o.on_device_count ?? o.onDeviceCount ?? o.powered_on ?? o.poweredOn);
	const poweredOff = num(
		o.off_device_count ?? o.offDeviceCount ?? o.powered_off ?? o.poweredOff,
		Math.max(totalAppliances - poweredOn, 0),
	);

	const critical = num(
		o.critical_device_count ?? o.criticalDeviceCount ?? o.critical_devices ?? o.criticalDevices,
	);
	const connected = num(
		o.connected_device_count ?? o.connectedDeviceCount ?? o.connected ?? o.connectivity,
	);

	return {
		totalDevices,
		totalAppliances,
		poweredOn,
		poweredOff,
		critical,
		connected,
		notConnected: Math.max(totalDevices - connected, 0),

		// Energy fields aren't in this endpoint — keep them at 0 until a separate energy API lands
		energyConsumed: num(o.energy_consumed_kwh ?? o.energyConsumedKwh),
		energyConsumedLastMonth: num(o.energy_last_month_kwh ?? o.energyLastMonthKwh),
		energyCost: num(o.energy_cost ?? o.energyCost),
		energyCostLastMonth: num(o.energy_cost_last_month ?? o.energyCostLastMonth),

		percentages: {
			on: pct(poweredOn, totalAppliances), // appliance-based
			off: pct(poweredOff, totalAppliances), // appliance-based
			critical: pct(critical, totalDevices), // device-based
			connectivity: pct(connected, totalDevices), // device-based
		},
	};
};

export const normalizeDeviceHealth = (d = {}) => ({
	critical: num(d.critical),
	needsAttention: num(d.needs_attention ?? d.needsAttention),
	powerFluctuations: num(d.power_fluctuations ?? d.powerFluctuations),
	runtimeAlerts: num(d.runtime_alerts ?? d.runtimeAlerts),
});

export const normalizeEnergy = (e = {}) => {
	const rows = Array.isArray(e) ? e : (e.data ?? e.series ?? []);

	const points = rows.map((r) => {
		const ts = num(r.x ?? r.timestamp ?? r.date);
		return {
			ts,
			value: num(r?.y?.value ?? r.value ?? r.kwh),
			unit: r?.y?.unit ?? "Units",
		};
	});

	// Build skeleton: 12 months ending with the current month, in chronological order
	const now = new Date();
	const buckets = [];
	for (let i = 11; i >= 0; i--) {
		const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
		buckets.push({
			key: `${d.getFullYear()}-${d.getMonth()}`,
			label: MONTHS_SHORT[d.getMonth()],
			year: d.getFullYear(),
			monthIndex: d.getMonth(),
			value: 0,
			daysWithData: 0,
		});
	}
	const byKey = Object.fromEntries(buckets.map((b) => [b.key, b]));

	// Fold daily points into their month bucket
	points.forEach((p) => {
		if (!p.ts) return;
		const d = new Date(p.ts);
		const key = `${d.getFullYear()}-${d.getMonth()}`;
		const bucket = byKey[key];
		if (!bucket) return; // outside the 12-month window — skip
		bucket.value += p.value;
		if (p.value > 0) bucket.daysWithData += 1;
	});

	// Round each bucket
	buckets.forEach((b) => (b.value = round(b.value)));

	// Identify "this month" and "last month" by position in the skeleton
	const thisBucket = buckets[buckets.length - 1];
	const prevBucket = buckets[buckets.length - 2];

	const thisMonth = thisBucket?.value ?? 0;
	const lastMonth = prevBucket?.value ?? 0;

	// Month-over-month delta
	let changePct = null;
	let direction = "flat";
	if (lastMonth > 0) {
		const delta = thisMonth - lastMonth;
		changePct = round(Math.abs(delta / lastMonth) * 100, 1);
		direction = delta > 0 ? "up" : delta < 0 ? "down" : "flat";
	} else if (thisMonth > 0) {
		direction = "up";
	}

	// Aggregates across the visible 12 months
	const total = round(buckets.reduce((s, b) => s + b.value, 0));
	const monthsWithData = buckets.filter((b) => b.value > 0).length;
	const monthlyAvg = monthsWithData ? round(total / monthsWithData) : 0;
	const peak = round(buckets.reduce((m, b) => Math.max(m, b.value), 0));
	const hasData = buckets.some((b) => b.value > 0);
	const unit = points[0]?.unit ?? "Units";

	return {
		// chart consumes these
		series: buckets,
		hasData,
		unit,

		// header stats (12-month view)
		total,
		monthlyAvg,
		peak,

		// overview chip consumes these
		thisMonth,
		lastMonth,
		changePct,
		direction,
	};
};
export const normalizePowerChart = (p = {}) => {
	const year = num(p.year ?? new Date().getFullYear());

	// Empty case (e.g. no device selected yet, or empty response)
	const emptySkeleton = MONTHS_SHORT.map((label, idx) => ({
		label,
		monthIndex: idx,
		year,
		highVoltage: 0,
		lowVoltage: 0,
		highCurrent: 0,
		lowCurrent: 0,
		totalEvents: 0,
	}));

	if (!p || (Array.isArray(p) && p.length === 0))
		return {
			series: emptySkeleton,
			year,
			hasData: false,
			totalEvents: 0,
		};

	// Variant A: { months: [{ high_voltage, low_voltage, ... }, ...] } — 12 entries
	if (Array.isArray(p.months) && p.months.length === 12) {
		const series = p.months.map((m, idx) => {
			const hv = num(m.high_voltage ?? m.highVoltage ?? m.highV);
			const lv = num(m.low_voltage ?? m.lowVoltage ?? m.lowV);
			const ha = num(m.high_current ?? m.highCurrent ?? m.highA);
			const la = num(m.low_current ?? m.lowCurrent ?? m.lowA);
			return {
				label: MONTHS_SHORT[idx],
				monthIndex: idx,
				year,
				highVoltage: hv,
				lowVoltage: lv,
				highCurrent: ha,
				lowCurrent: la,
				totalEvents: hv + lv + ha + la,
			};
		});
		return finalize(series, year);
	}

	// Variant B: { data: [{ x: epoch_ms, y: {...} }] } — like the energy API
	const rows = Array.isArray(p) ? p : (p.data ?? p.series ?? []);
	if (rows.length) {
		const byMonth = emptySkeleton.slice();
		rows.forEach((r) => {
			const ts = num(r.x ?? r.timestamp);
			const d = ts ? new Date(ts) : null;
			if (!d || d.getFullYear() !== year) return;
			const bucket = byMonth[d.getMonth()];
			const y = r.y ?? r;
			bucket.highVoltage += num(y.high_voltage ?? y.highVoltage ?? y.highV);
			bucket.lowVoltage += num(y.low_voltage ?? y.lowVoltage ?? y.lowV);
			bucket.highCurrent += num(y.high_current ?? y.highCurrent ?? y.highA);
			bucket.lowCurrent += num(y.low_current ?? y.lowCurrent ?? y.lowA);
		});
		byMonth.forEach((b) => {
			b.totalEvents = b.highVoltage + b.lowVoltage + b.highCurrent + b.lowCurrent;
		});
		return finalize(byMonth, year);
	}

	return { series: emptySkeleton, year, hasData: false, totalEvents: 0 };
};
const finalize = (series, year) => {
	const totalEvents = series.reduce((s, b) => s + b.totalEvents, 0);
	return {
		series,
		year,
		hasData: totalEvents > 0,
		totalEvents,
	};
};
export const getLast12MonthsEpoch = () => {
	const now = new Date();
	const start = new Date(now.getFullYear(), now.getMonth() - 11, 1, 0, 0, 0);
	const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
	return {
		startEpoch: Math.floor(start.getTime() / 1000),
		endEpoch: Math.floor(end.getTime() / 1000),
	};
};

export const getLast12MonthsRange = () => {
	const now = new Date();
	const endYear = now.getFullYear();
	const endMonth = now.getMonth() + 1; // current month

	const startDate = new Date(now);
	startDate.setMonth(startDate.getMonth() - 11); // go back 11 months
	const startYear = startDate.getFullYear();
	const startMonth = startDate.getMonth() + 1;

	const pad = (n) => String(n).padStart(2, "0");

	return {
		start: `${startYear}-${pad(startMonth)}`, // "2025-06"
		end: `${endYear}-${pad(endMonth)}`, // "2026-05"
	};
};

export const normalizeAlerts = (raw = {}) => {
	const list = Array.isArray(raw) ? raw : (raw.alerts ?? []);

	return {
		total: raw.total ?? list.length,
		page: raw.page ?? 1,
		totalPages: raw.totalPages ?? 1,
		alerts: list.map((a) => ({
			id: a.id ?? a._id,
			label: a.label ?? "",
			content: a.content ?? a.message ?? "",
			timestamp: a.timestamp ?? a.created_at,
			acknowledged: a.acknowledged ?? false,
			location: {
				id: a.location?.id ?? null,
				path: a.location?.path ?? "",
			},
			device: {
				id: a.device?.id ?? null,
				name: a.device?.name ?? a.device ?? "",
			},
			switchInfo: {
				id: a.switch?.id ?? null,
				name: a.switch?.name ?? "",
				type: a.switch?.type ?? "",
			},
			lastVoltage: a.last_voltage ?? null,
			lastCurrent: a.last_current ?? null,
			disconTime: a.discon_time ?? null,
			notifiedUserCount: a.notified_user_count ?? 0,
		})),
	};
};
const CURRENCY_SYMBOL_MAP = { INR: "₹", USD: "$", EUR: "€", AED: "د.إ" };

/** Map a raw monthly-cost item into the shape SavingsRow expects. */
const normalizeCostMonth = (item) => {
	const sym = CURRENCY_SYMBOL_MAP[item.currency] ?? item.currency ?? "";
	const pct = item.percentage_change ?? 0;
	const amountNum = num(item.amount);
	const kwhNum = num(item.total_kwh);
	return {
		// keep all raw fields so callers can still access year / month / currency
		...item,
		// raw numerics preserved for config-aware filtering in the UI layer
		amount_raw: amountNum,
		kwh_raw: kwhNum,
		// ── UI shape consumed by SavingsRow ──
		trendUp: pct >= 0,
		trend: pct !== 0 ? `${Math.abs(pct).toFixed(1)}%` : "—",
		amount: `${sym}${amountNum.toFixed(2)}`,
		label: `${kwhNum.toFixed(2)} kWh`,
		vs: "vs prev month",
	};
};

export const normalizeCostSavings = (c = {}) => {
	if (Array.isArray(c)) {
		// Return null (→ noConfig state) only when the API gave us nothing at all
		if (c.length === 0) return null;
		// Map every item; let CostSavings.jsx decide which ones to display
		return c.map(normalizeCostMonth);
	}

	return {
		thisMonth: num(c.this_month ?? c.thisMonth),
		lastMonth: num(c.last_month ?? c.lastMonth),
		projected: num(c.projected),
		savedKwh: num(c.saved_kwh ?? c.savedKwh),
	};
};
const formatRuntime = (rt) => {
	if (!rt) return "Inactive";
	if (typeof rt === "string") return rt;
	const { hr = 0, min = 0, sec = 0 } = rt;
	if (hr === 0 && min === 0 && sec === 0) return "Inactive";
	if (hr === 0) return `${min}m ${sec}s`;
	return `${hr}h ${min}m`;
};

const formatEnergy = (en) => {
	if (en == null) return null;
	if (typeof en === "number") return en;
	const { value, unit, magnitude } = en;
	if (!value) return null;
	return `${value}${magnitude || ""} ${unit || ""}`.trim();
};

export const normalizeDeviceMonitoring = (raw) =>
	raw.map((d) => ({
		id: d.device_id,
		switch_id: d.swt_id,
		name: d.appliance_name,
		device_name: d.device_name ?? "Device",
		type: d.switch_type || "—",
		status: d.status === 1 || d.status === "ON" ? "ON" : "OFF",
		alert: d.is_over_time ? "Sustained Usage" : null,
		energy: formatEnergy(d.energy_consume),
		runtime: formatRuntime(d.runtime),
		hardware_version: d.hardware_version,
		firmware_version: d.firmware_version,
		location: d.location,
	}));
export const normalizeEnergyComparison = (raw = {}) => {
	// handles both envelope and bare array
	const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
	if (!list.length) return null;

	return {
		locations: list.map((loc) => ({
			locationId: loc.location_id ?? loc.locationId ?? "",
			name: loc.name ?? "Unknown",
			energy: {
				value: round(num(loc?.energy?.value)),
				unit: loc.energy?.unit || "Units",
				magnitude: loc.energy?.magnitude ?? "",
			},
			deviceIds: Array.isArray(loc.device_ids) ? loc.device_ids : [],
		})),
		hasData: list.some((l) => num(l?.energy?.value) > 0),
		totalEnergy: round(list.reduce((s, l) => s + num(l?.energy?.value), 0)),
		unit: list.find((l) => num(l?.energy?.value) > 0)?.energy?.unit ?? "Units",
	};
};
const MONTHS_SHORT = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
];
