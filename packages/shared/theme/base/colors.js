const palette = {
	gold: "#f4f0ea",
	goldLight: "rgba(203, 175, 135, 1)",
	white: "#FFFFFF",
	black: "#000000",
	grey50: "#F5F5F5",
	grey100: "#6B6B6B",
	grey200: "#CCCCCC",
	grey300: "#B3B3B3",
	grey800: "#f4f0ea",
	grey900: "#212121",
	blue: "#1E88E5",
	yellow: "#FFC107",
	red: "#D32F2F",
	green: "#388E3C",
};

export const light = {
	// ── Core Brand ──────────────────────────────────────────────
	primary: "#C9A35F",
	primaryBrand: "#C9A35F", // from file2: text and button color
	primaryLight: "#FFF5E3",
	primaryActive: "#EFE4CF",
	primaryHover: "#F8F6F2",

	// ── Backgrounds & Surfaces ───────────────────────────────────
	background: "#F6F1EC",
	surface: palette.grey50,
	secondary: "#FFFFFF",
	onboarding: {
		background: palette.white,
	},

	// ── Text ─────────────────────────────────────────────────────
	text: "#1C1C1E",
	textPrimary: "#1C1C1E",
	textSecondary: "#6B6B6B", // from file2: for placeholder
	textButton: "#FFFFFF", // from file2
	textOnPrimary: "#FFFFFF",

	// ── Cards ────────────────────────────────────────────────────
	card: "#FFFFFF",
	card1: "#FFFFFF", // from file2: input background
	cardSecondary: "#F4F4F4",
	card2: "#F4F4F4", // from file2
	cardActive: "#FAFAFA",
	cardPassive: "#E5E7EB",
	card3: "#DADADA", // from file2
	activeCard: "#FFFAF1",

	// ── Borders & Dividers ───────────────────────────────────────
	border: "#CBCED4",
	divider: "#D8D2CA",
	divider1: "#D8D2CA", // from file2

	// ── Avatars ──────────────────────────────────────────────────
	avatarActive: "#C9A35F",
	avatarInactive: "#F5EFE6",

	// ── Semantic Colors ──────────────────────────────────────────
	error: palette.red,
	success: palette.green,
	warning: palette.yellow,
	info: palette.blue,
	disabled: palette.grey200,
	disabledText: "#ffffff",

	// ── Extended Palette ─────────────────────────────────────────
	blue: "#2E96FD", // from file2
	blueVeryLight: "#E5EEF8", // from file2
	green: "#4CAF50", // from file2
	greenLight: "#F0FDF4", // from file2
	greenHierarchy1: "#DFF3E6", // from file2
	greenHierarchy2: "#157347", // from file2
	red: "#D92D20", // from file2
	redLight: "#FF6B6B", // from file2

	// ── Shadows & Blur ───────────────────────────────────────────
	blur: "rgba(0,0,0,0.24)", // from file2
	shadow6: "rgba(0,0,0,0.06)", // from file2
	shadow8: "rgba(0,0,0,0.08)", // from file2

	// ── Buttons ──────────────────────────────────────────────────
	button: {
		primaryBg: palette.gold,
		primaryText: palette.white,
		secondaryBg: "#E5E5EA",
		secondaryText: palette.gold,
		outlineBg: "transparent",
		outlineBorder: palette.gold,
		outlineText: palette.gold,
		ghostBg: "transparent",
		ghostText: palette.gold,
		disabledBg: palette.grey200,
		disabledText: palette.grey300,
		background: palette.grey300,
		verify: {
			verifiedBackground: "#F0FDF4",
			verifyText: "#66BB6A",
			verifyIcon: "#66BB6A",
			verifiedBorder: "#66BB6A",
			UnverifiedBackground: "#E5EEF8",
			UnverifiedText: "#2E96FD",
			UnverifiedIcon: "#B3B3B3",
		},
	},

	// ── Icons ────────────────────────────────────────────────────
	icon: {
		primary: "#6B6B6B",
		cancelIconbg: "#FEF2F2",
		cancelIconColor: "#D92D20",
		deleteIconColor: "#FF6B6B",
	},

	// ── Inputs ───────────────────────────────────────────────────
	inputcolors: {
		background: palette.white,
		border: palette.grey100,
		verificationBox: "#D8D2CA",
	},
};

export const dark = {
	// ── Core Brand ──────────────────────────────────────────────
	primary: "#C9A35F",
	primaryBrand: "#C9A35F", // from file2
	primaryLight: "#C9A35F33",
	primaryActive: "#C9A35F4D",
	primaryHover: "#C9A35F14",

	// ── Backgrounds & Surfaces ───────────────────────────────────
	background: "#000",
	surface: "#1A1A1A",
	secondary: "#1E1E22",
	onboarding: {
		background: palette.black,
	},

	// ── Text ─────────────────────────────────────────────────────
	text: "#F5F5F5",
	textPrimary: "#F5F5F5",
	textSecondary: "#B3B3B3", // from file2: for placeholder
	textButton: "#FFFFFF", // from file2
	textOnPrimary: "#FFFFFF",

	// ── Cards ────────────────────────────────────────────────────
	card: "#1E1E22",
	card1: "#1E1E22", // from file2
	cardSecondary: "#2A2A2E",
	card2: "#2A2A2E", // from file2
	cardActive: "#2A2B31",
	cardPassive: "#2A2D35",
	card3: "#3A3A3A", // from file2
	activeCard: "#E2D2AC33",

	// ── Borders & Dividers ───────────────────────────────────────
	border: "#CBCED4",
	divider: "#2A2A2E",
	divider1: "#2A2A2E", // from file2

	// ── Avatars ──────────────────────────────────────────────────
	avatarActive: "#C9A35F",
	avatarInactive: "#E2D2AC33",

	// ── Semantic Colors ──────────────────────────────────────────
	error: "#EF5350",
	success: "#66BB6A",
	warning: "#FFB74D",
	info: "#42A5F5",
	disabled: "#444444",
	disabledText: "#ffffff",

	// ── Extended Palette ─────────────────────────────────────────
	blue: "#2E96FD", // from file2
	blueVeryLight: "#002041", // from file2
	green: "#66BB6A", // from file2
	greenLight: "#152A1C", // from file2
	red: "#FF4D4F", // from file2
	redLight: "#FF6B7A", // from file2

	// ── Shadows & Blur ───────────────────────────────────────────
	blur: "rgba(0,0,0,0.40)", // from file2
	shadow6: "rgba(0,0,0,0.06)", // from file2
	shadow8: "rgba(0,0,0,0.08)", // from file2

	// ── Buttons ──────────────────────────────────────────────────
	button: {
		primaryBg: palette.gold,
		primaryText: palette.white,
		secondaryBg: "#2A2A2E",
		secondaryText: palette.goldLight,
		outlineBg: "transparent",
		outlineBorder: palette.gold,
		outlineText: palette.gold,
		ghostBg: "transparent",
		ghostText: palette.goldLight,
		disabledBg: "#444444",
		disabledText: "#666666",
		background: palette.grey300,
		verify: {
			verifiedBackground: "#152A1C",
			verifyText: "#66BB6A",
			verifyIcon: "#66BB6A",
			verifiedBorder: "#66BB6A",
			UnverifiedBackground: "#1E1E22",
			UnverifiedText: "#2E96FD",
			UnverifiedIcon: "#B3B3B3",
		},
	},

	// ── Icons ────────────────────────────────────────────────────
	icon: {
		primary: "#B3B3B3",
		cancelIconbg: "#2A1517",
		cancelIconColor: "#FF4D4F",
		deleteIconColor: "#FF6B7A",
	},

	// ── Inputs ───────────────────────────────────────────────────
	inputcolors: {
		background: "#2A2A2E",
		border: palette.grey100,
		verificationBox: "#1E1E22",
	},
};

export default { light, dark };
