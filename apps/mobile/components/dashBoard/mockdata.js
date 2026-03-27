export const dashboardStats = [
	{
		label: "Total Devices",
		value: "248",
		sub: "1 online",
		icon: "⚡",
		color: "#C8922A",
		bgColor: "#FFF8EE",
	},
	{
		label: "Powered ON Apt Meter",
		value: "186",
		sub: "Energy Units",
		icon: "🔋",
		color: "#16A34A",
		bgColor: "#F0FDF4",
	},
	{
		label: "Powered Off Apt Meter",
		value: "62",
		sub: "1 offline",
		icon: "📴",
		color: "#DC2626",
		bgColor: "#FEF2F2",
	},
	{
		label: "Total kWh",
		value: "234",
		sub: "kWh",
		icon: "⚙️",
		color: "#C8922A",
		bgColor: "#FFF8EE",
	},
	{
		label: "Total Energy kWh",
		value: "240 kWh",
		sub: "",
		icon: "🔌",
		color: "#6B7280",
		bgColor: "#F3F4F6",
	},
	{
		label: "Energy Cost",
		value: "₹ 8,340",
		sub: "",
		icon: "💰",
		color: "#C8922A",
		bgColor: "#FFF8EE",
	},
];

export const recentAlerts = [
	{
		id: "AC-008",
		type: "critical",
		title: "CRITICAL - Device Offline",
		desc:
			"Device offline in the last 6 hours. System health level: Critical. Immediate attention required.",
		time: "2 Hours Ago",
		actionLabel: "Schedule Energy",
		color: "#DC2626",
		bgColor: "#FEF2F2",
		borderColor: "#FECACA",
	},
	{
		id: "AC-003",
		type: "warning",
		title: "WARNING - Device Offline",
		desc: "Low Voltage Intermittent last 24 Hours: 205V. Attention Needed.",
		time: "4 Hours Ago",
		actionLabel: "Schedule Energy",
		color: "#D97706",
		bgColor: "#FFFBEB",
		borderColor: "#FDE68A",
	},
	{
		id: "AC-516",
		type: "critical",
		title: "CRITICAL - Device Error",
		desc: "Voltage exceeding safe threshold: 240V. Immediate action required.",
		time: "6 Hours Ago",
		actionLabel: "Schedule Energy",
		color: "#DC2626",
		bgColor: "#FEF2F2",
		borderColor: "#FECACA",
	},
];

export const annualData = [
	{ month: "Apr", value: 300 },
	{ month: "May", value: 350 },
	{ month: "Jun", value: 345 },
	{ month: "Jul", value: 320 },
	{ month: "Aug", value: 250 },
	{ month: "Sep", value: 289 },
	{ month: "Oct", value: 331 },
	{ month: "Nov", value: 350 },
	{ month: "Dec", value: 292 },
	{ month: "Jan", value: 210 },
	{ month: "Feb", value: 250 },
	{ month: "Mar", value: 130 },
];

export const comparisonData = [
	{ name: "Apartment A", value: 3988 },
	{ name: "Apartment B", value: 4540 },
];

export const costSavings = [
	{
		month: "MARCH 2024",
		amount: "₹ 45,600",
		label: "Saved",
		trend: "+12.5%",
		trendUp: true,
		vs: "vs February 2024",
	},
	{
		month: "FEBRUARY 2024",
		amount: "₹ 38,200",
		label: "Overspent",
		trend: "-12.5%",
		trendUp: false,
		vs: "vs January 2024",
	},
	{
		month: "JANUARY 2024",
		amount: "₹ 45,600",
		label: "Saved",
		trend: "+12.5%",
		trendUp: true,
		vs: "vs December 2024",
	},
];

export const devices = [
	{
		switch: "AC-008",
		name: "Server Unit",
		location: "Apartment 2 - Floor 5 - Room",
		status: "ON",
		runtime: "11hr : 2 4Hrs",
		isOn: true,
	},
	{
		switch: "AC-210",
		name: "Server Unit",
		location: "Apartment 2 - Floor 5 - Room 1",
		status: "ON",
		runtime: "12hr : 3 6Hrs",
		isOn: true,
	},
	{
		switch: "AC-007",
		name: "Office Unit",
		location: "Apartment 2 - Floor 5 - Room 2",
		status: "ON",
		runtime: "4hr : 2 2Hrs",
		isOn: true,
	},
];

export const aiInsight = {
	building: "Building A - Floor 3",
	device: "AC and Hall units",
	powerConsumption: "Higher than normal",
	insight:
		"Power consumption in Building A and Hall units has been consistently higher than normal during peak hours. Consider scheduling maintenance and adjusting temperature settings.",
};
