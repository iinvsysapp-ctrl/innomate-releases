const LABEL_CONFIG = {
	device_downtime: { type: "critical", subtype: "Device Downtime" },
	low_voltage:     { type: "warning",  subtype: "Low Voltage" },
	high_voltage:    { type: "warning",  subtype: "High Voltage" },
	high_current:    { type: "warning",  subtype: "High Current" },
	low_current:     { type: "warning",  subtype: "Low Current" },
};

const WHY_ACTIONS = {
	device_downtime: {
		why:     ["Power or hardware failure", "Network interruption", "Device not responding"],
		actions: ["Check device power supply", "Verify network connectivity", "Reset device"],
	},
	low_voltage: {
		why:     ["Voltage fluctuation in circuit", "Temporary sensor issue", "Load variation on phase"],
		actions: ["Monitor the voltage levels", "Check wiring and connections", "Ensure stable power supply"],
	},
	high_voltage: {
		why:     ["Grid surge from utility", "Faulty voltage regulator", "Load imbalance in circuit"],
		actions: ["Isolate affected circuit", "Inspect voltage regulator", "Contact utility provider if sustained"],
	},
	high_current: {
		why:     ["Overcurrent condition detected", "Short circuit possible", "Load exceeded rated capacity"],
		actions: ["Check connected load", "Inspect breaker and wiring", "Reduce circuit load immediately"],
	},
	low_current: {
		why:     ["Load disconnected", "Wiring or sensor fault", "Reduced demand on circuit"],
		actions: ["Verify load is connected", "Inspect wiring continuity", "Confirm sensor reading is accurate"],
	},
};

const FALLBACK = { why: ["Unknown cause"], actions: ["Inspect device and report"] };

const resolveLabel = (label = "", acknowledged = false) => {
	const cfg = LABEL_CONFIG[label] ?? { type: "warning", subtype: label.replace(/_/g, " ") };
	return { type: acknowledged ? "acknowledged" : cfg.type, subtype: cfg.subtype };
};

const formatTime = (ts) => {
	if (!ts) return { time: "--", ago: "" };
	const date = typeof ts === "number" ? new Date(ts) : new Date(ts);
	if (isNaN(date)) return { time: String(ts), ago: "" };
	const time = date
		.toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true })
		.replace(",", "");
	const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
	const ago =
		diffMin < 1    ? "just now" :
		diffMin < 60   ? `${diffMin} min ago` :
		diffMin < 1440 ? `${Math.floor(diffMin / 60)} hr ago` :
		                 `${Math.floor(diffMin / 1440)} day ago`;
	return { time, ago };
};

const getDateGroup = (ts) => {
	if (!ts) return "Earlier";
	const date = new Date(typeof ts === "number" ? ts : ts);
	if (isNaN(date)) return "Earlier";
	const now   = new Date();
	const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
	const day   = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
	if (day === today) return "Today";
	if (day === today - 86400000) return "Yesterday";
	return "Earlier";
};

const normalizeAlert = (a) => {
	const { type, subtype } = resolveLabel(a.label, a.acknowledged);
	const { time, ago } = formatTime(a.timestamp ?? a.created_at);
	const { why, actions } = WHY_ACTIONS[a.label] ?? FALLBACK;
	return {
		id:            a.id ?? a._id,
		type,
		subtype,
		time,
		ago,
		msg:           a.content ?? a.message ?? "",
		loc:           a.location?.path ?? "",
		device:        a.device?.name ?? a.switch?.name ?? "--",
		info: {
			voltage:  a.last_voltage != null ? `${a.last_voltage}V` : null,
			current:  a.last_current != null ? `${a.last_current}A` : null,
			duration: a.discon_time ? formatTime(a.discon_time * 1000).ago : a.acknowledged ? "Resolved" : "N/A",
		},
		why:           a.acknowledged ? ["Issue has been reviewed and resolved"] : why,
		actions:       a.acknowledged ? ["System functioning normal"] : actions,
		notifiedCount: a.notified_user_count ?? 0,
		dateGroup:     getDateGroup(a.timestamp ?? a.created_at),
		acknowledged:  a.acknowledged ?? false,
		_raw:          a,
	};
};

export const normalizeAlerts = (raw) => {
	const rawArr  = Array.isArray(raw) ? raw : (raw.alerts ?? []);
	const rawList = rawArr.flatMap((item) =>
		Array.isArray(item.alerts) ? item.alerts : (item.id || item._id) ? [item] : [],
	);
	return {
		alerts:     rawList.map(normalizeAlert),
		total:      raw.total ?? rawList.length,
		page:       raw.page ?? 1,
		totalPages: raw.totalPages ?? 1,
	};
};
