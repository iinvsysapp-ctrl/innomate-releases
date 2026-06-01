/**
 * Session metadata for the app-log transport (web build).
 * No DeviceInfo on web — app_version can be wired to the web package version later.
 */
export const getLogMeta = () => ({
	platform: "web",
	app_version: "0.0.0",
});
