const ENV_MODE = import.meta.env.VITE_ENV_MODE;

let CONFIG = {};
console.log(ENV_MODE, "ENV_MODE");

switch (ENV_MODE) {
	case "STAGING":
		CONFIG.BASEURL = import.meta.env.VITE_STAGE_CORE_API_URL;
		CONFIG.CONSOLE = true;
		break;

	case "PRODUCTION":
		CONFIG.BASEURL = import.meta.env.VITE_PROD_CORE_API_URL;
		CONFIG.CONSOLE = false;
		break;

	case "DEVELOPMENT":
	default:
		CONFIG.BASEURL = import.meta.env.VITE_DEV_CORE_API_URL;
		CONFIG.CONSOLE = true;
		break;
}

export default CONFIG;
