import {
  ENV_MODE,
  PRODUCT_TYPE,
  DEV_CORE_API_URL,
  STAGE_CORE_API_URL,
  PROD_CORE_API_URL,
  DEV_CORE_API_URL_CONNECTSEI,
  STAGE_CORE_API_URL_CONNECTSEI,
  PROD_CORE_API_URL_CONNECTSEI,
  STAGE_CORE_API_URL_PROSERV,
  PROD_CORE_API_URL_PROSERV,
  DEV_CORE_API_URL_PROSERV,
} from '@env';

let CONFIG = {};
export const APP_IDENTIFIER = 'com.iinvsys.innomate';

console.log(ENV_MODE, PRODUCT_TYPE, 'ENV & PRODUCT');

switch (PRODUCT_TYPE) {
  case 'CONNECTSEI':
    switch (ENV_MODE) {
      case 'STAGING':
        CONFIG.BASEURL = STAGE_CORE_API_URL_CONNECTSEI;
        CONFIG.CONSOLE = true;
        break;
      case 'PRODUCTION':
        CONFIG.BASEURL = PROD_CORE_API_URL_CONNECTSEI;
        CONFIG.CONSOLE = false;
        break;
      case 'DEVELOPMENT':
      default:
        CONFIG.BASEURL = DEV_CORE_API_URL_CONNECTSEI;
        CONFIG.CONSOLE = true;
        break;
    }
    break;

  case 'PROSERV':
    switch (ENV_MODE) {
      case 'STAGING':
        CONFIG.BASEURL = STAGE_CORE_API_URL_PROSERV;
        CONFIG.CONSOLE = true;
        break;
      case 'PRODUCTION':
        CONFIG.BASEURL = PROD_CORE_API_URL_PROSERV;
        CONFIG.CONSOLE = false;
        break;
      case 'DEVELOPMENT':
      default:
        CONFIG.BASEURL = DEV_CORE_API_URL_PROSERV;
        CONFIG.CONSOLE = true;
        break;
    }
    break;

  default:
    switch (ENV_MODE) {
      case 'STAGING':
        CONFIG.BASEURL = STAGE_CORE_API_URL;
        CONFIG.CONSOLE = true;
        break;
      case 'PRODUCTION':
        CONFIG.BASEURL = PROD_CORE_API_URL;
        CONFIG.CONSOLE = false;
        break;
      case 'DEVELOPMENT':
      default:
        CONFIG.BASEURL = DEV_CORE_API_URL;
        CONFIG.CONSOLE = true;
        break;
    }
    break;
}

export default CONFIG;
