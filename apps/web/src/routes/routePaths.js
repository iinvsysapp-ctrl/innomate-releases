/**
 * Route Paths Configuration
 * Centralized route path constants for the application
 */

export const ROUTE_PATHS = {
	// Auth Routes (OpenStack)
	LOGIN: "/",
	REGISTER: "/register",
	FORGOT_PASSWORD: "/forgot-password",
	RESET_PASSWORD: "/reset-password",
	OTP_VERIFICATION: "/otp-verification",
	SECURITY_QUESTION: "/security-question",
	VERIFICATION: "/verification",
	SECURITY_OTP: "/security-otp",

	// Native app deep link (handled by SetupRedirect, outside the auth gate)
	SETUP: "/setup",

	// Main Routes (LoggedInStack)
	HOME: "/home",
	DASHBOARD: "/dashboard",
	COST_SAVINGS: "/costsavings",
	DEVICE_MONITORING: "/device-monitoring",
	RECENT_ALERTS: "/recent-alerts",
	BMS_Dashboard: "/bms-dashboard",
	IBMS_Dashboard: "/ibms-dashboard",

	// Device Management
	DEVICES: "/devices",
	LINK_DEVICE: "/linkDevice",
	DEVICE_DETAILS: "/devices/:deviceId",
	DEVICE_ANALYTICS: "/devices/:deviceId/analytics",
	DEVICE_SETTINGS: "/devices/:deviceId/settings",
	UNLINKED_DEVICES: "/unlinked-devices",

	// Hierarchy Management
	// ADD_TITLE: "/create-hierarchy",
	ADD_FIELD: "/add-field",
	ADD_FIELD_DATA: "/add-field-data",
	HIERARCHY_HOME: "/hierarchy",
	CREATE_HIERARCHY: "/hierarchy/create",
	MANAGE_HIERARCHY: "/hierarchy/manage",
	COMPARTMENT: "/compartment",

	// Statistics & Analytics
	STATISTICS: "/statistics",
	ACTIVE_DURATION: "/active-duration",
	ANALYTICS: "/analytics",

	// RouterConfiguration
	ROUTER_LIST: "/routerList",

	//Scene
	SCENELIST: "/sceneList",
	SCENE_ADD_EDIT: "/scene/add-edit",

	// Settings & Profile
	SETTINGS: "/settings",
	PROFILE: "/profile",
	ACCOUNT: "/account",
	SECURITY: "/security",
	NOTIFICATIONS: "/notifications",

	//Device Settings
	DEVICE_SETTINGS: "/device-settings",

	// Share Control
	SHARE_CONTROL: "/share-control",
	SHARE_CONTROL_EDIT: "/share-control/edit",
	SHARE_CONTROL_PAGE: "/share-control-page",
	SHARE_TO_ME_INFO: "/share-to-me-info",

	// Help & Support
	HELP: "/help",
	SUPPORT: "/support",
	USER_GUIDE: "/user-guide",

	// Switches & Smart Panel
	SMART_PANEL: "/smart-panel",
	SWITCHES: "/switches",
	SWITCH_INFO: "/switch-info",

	// Scheduler
	SCHEDULES: "/schedules",
	ADD_SCHEDULE: "/schedules/add",
	EDIT_SCHEDULE: "/schedules/:scheduleId/edit",

	//firmware
	FIRMWARE: "/firmware",

	// Error Pages
	NOT_FOUND: "*",

	// SHARE_CONTROL_REMOVE: "/share-control/remove/:userId",
};
