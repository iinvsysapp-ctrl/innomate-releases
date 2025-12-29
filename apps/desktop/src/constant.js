console.log("Environment Mode:", process.env.ENV_MODE);

let CONFIG = {};

switch (process.env.ENV_MODE) {
	case "STAGING":
		CONFIG.BASEURL = process.env.STAGE_CORE_API_URL;
		CONFIG.CONSOLE = true;
		break;

	case "PRODUCTION":
		CONFIG.BASEURL = process.env.PROD_CORE_API_URL;
		CONFIG.CONSOLE = false;
		break;

	case "DEVELOPMENT":
	default:
		CONFIG.BASEURL = process.env.DEV_CORE_API_URL;
		CONFIG.CONSOLE = true;
		break;
}

export default CONFIG;
