import { VITE_APP_VERSION } from "../../../../../apps/web/src/constant";

export const getLogMeta = () => ({
	platform: "web",
	app_version: VITE_APP_VERSION,
});
