export const TOP_EMAIL_DOMAINS = {
	"gmail.com": true,
	"yahoo.com": true,
	"hotmail.com": true,
	"outlook.com": true,
	"aol.com": true,
	"icloud.com": true,
	"mail.com": true,
	"live.com": true,
	"msn.com": true,
	"yahoo.co.jp": true,
	"comcast.net": true,
	"qq.com": true,
	"163.com": true,
	"163.net": true,
	"126.com": true,
	"sina.com": true,
	"yahoo.co.uk": true,
	"bellsouth.net": true,
	"yahoo.com.br": true,
	"163.com": true,
	"126.com": true,
	"sina.com": true,
	"yahoo.co.uk": true,
	"bellsouth.net": true,
	"yahoo.com.br": true,
	"rocketmail.com": true,
	"yahoo.co.in": true,
	"verizon.net": true,
	"yahoo.ca": true,
	"live.co.uk": true,
	"aol.co.uk": true,
	"cox.net": true,
	"yahoo.fr": true,
	"hotmail.co.uk": true,
	"ymail.com": true,
	"yahoo.com.au": true,
	"earthlink.net": true,
	"optonline.net": true,
	"me.com": true,
	"mail.ru": true,
	"sbcglobal.net": true,
	"shaw.ca": true,
	"yahoo.es": true,
	"att.net": true,
	"rogers.com": true,
	"yahoo.de": true,
	"btinternet.com": true,
	"centurylink.net": true,
	"yahoo.co.id": true,
	"web.de": true,
	"charter.net": true,
	"gmx.com": true,
	"windstream.net": true,
	"mac.com": true,
	"blueyonder.co.uk": true,
	"telus.net": true,
	"libero.it": true,
	"mail.yahoo.com": true,
	"terra.com.br": true,
	"rambler.ru": true,
	"netzero.net": true,
	"alice.it": true,
	"sky.com": true,
	"frontier.com": true,
	"videotron.ca": true,
	"gmx.de": true,
	"t-online.de": true,
	"earthlink.net": true,
	"optonline.net": true,
	"me.com": true,
	"mail.ru": true,
	"sbcglobal.net": true,
	"shaw.ca": true,
	"yahoo.es": true,
	"att.net": true,
	"rogers.com": true,
	"yahoo.de": true,
	"btinternet.com": true,
	"centurylink.net": true,
	"yahoo.co.id": true,
	"web.de": true,
	"charter.net": true,
	"gmx.com": true,
	"windstream.net": true,
	"mac.com": true,
	"blueyonder.co.uk": true,
	"telus.net": true,
	"libero.it": true,
	"mail.yahoo.com": true,
	"terra.com.br": true,
	"rambler.ru": true,
	"rediffmail.com": true,
	"netzero.net": true,
	"alice.it": true,
	"sky.com": true,
	"frontier.com": true,
	"videotron.ca": true,
	"gmx.de": true,
	"t-online.de": true,
	"iinvsys.org": true,
};

export const Default_Duration_ON = 0;
export const Default_Duration_OFF = 20;
export const Default_Infinity_Toggle = true;
export const DEV_SOCKET_IO_ADDRESS_TRUE = "http://ftp.iinvsys.com:55540/true";
export const DEV_SOCKET_IO_ADDRESS_FALSE = "http://192.168.10.34:55540/false";
export const HomeAnalyticsPrecision = false;
export const SERVER = 4;

export const Energy_Saving_Config = {
	E_Default: {
		energy_config_mode: 0,
		initial_dur: 50,
		rly_off_dur: 7,
		rly_on_dur: 15,
		low_tmp: 20,
		high_tmp: 25,
	},
	E_Mode1: {
		energy_config_mode: 1,
		initial_dur: 30,
		rly_off_dur: 30,
		rly_on_dur: 15,
		low_tmp: 24,
		high_tmp: 29,
		percent: 60,
	},
	E_Mode2: {
		energy_config_mode: 2,
		initial_dur: 40,
		rly_off_dur: 15,
		rly_on_dur: 15,
		low_tmp: 22,
		high_tmp: 27,
		percent: 40,
	},
	E_Mode3: {
		energy_config_mode: 3,
		initial_dur: 50,
		rly_off_dur: 7,
		rly_on_dur: 15,
		low_tmp: 20,
		high_tmp: 25,
		percent: 20,
	},
	E_Mode4: {
		energy_config_mode: 4,
		initial_dur: 50,
		rly_off_dur: 7,
		rly_on_dur: 15,
		low_tmp: 20,
		high_tmp: 25,
	},
};

let APP_CONFIG = {};

let ENV_MODE = "DEVELOPMENT";
switch (ENV_MODE) {
	case "DEVELOPMENT":
		APP_CONFIG = {
			CORE_URL: {
				HOSTNAME: "user.webserver.lan",
				PORT: 55531,
				PATH: "",
			},
			SOCKET_IO: "https://user.webserver.lan:55540",
			ANALYTICS_URL: {
				HOSTNAME: "user.webserver.lan",
				PORT: 55576,
				PATH: "",
			},

			// BASE_URL: process.env.REACT_APP_DEV_BASE_URL,
			// ACCESS_CONTROL_INTERAL_URL: process.env.REACT_APP_DEV_ACCESS_CONTROL_INTERAL_URL,
			// BASE_URL_DEVICE_COUNT: process.env.REACT_APP_DEV_BASE_URL_DEVICE_COUNT,
			// DEVICE_LOG_DOWNLOAD_URL: process.env.REACT_APP_DEV_DEVICE_LOG_DOWNLOAD_URL,
			// DEV_APP_LOG_DOWNLOAD_URL: process.env.REACT_APP_DEV_APP_LOG_DOWNLOAD_URL,
			// LOG_FILTER: process.env.REACT_APP_DEV_LOG_FILTER,
		};
		break;
	//  case "STAGING":
	//   APP_CONFIG = {
	//    BASE_URL: process.env.REACT_APP_STAGE_BASE_URL,
	//    ACCESS_CONTROL_INTERAL_URL: process.env.REACT_APP_STAGE_ACCESS_CONTROL_INTERAL_URL,
	//    BASE_URL_DEVICE_COUNT: process.env.REACT_APP_STAGE_BASE_URL_DEVICE_COUNT,
	//    DEVICE_LOG_DOWNLOAD_URL: process.env.REACT_APP_STAGE_DEVICE_LOG_DOWNLOAD_URL,
	//    DEV_APP_LOG_DOWNLOAD_URL: process.env.REACT_APP_STAGE_APP_LOG_DOWNLOAD_URL,
	//    LOG_FILTER: process.env.REACT_APP_STAGE_LOG_FILTER,
	//   };
	//   break;
	case "PRODUCTION":
		APP_CONFIG = {
			CORE_URL: {
				HOSTNAME: "ac.mgmt.iinvsys.com",
				PORT: 55576,
				PATH: "/core1",
			},
			SOCKET_IO: "https://ac.mgmt.iinvsys.com:55576",
			ANALYTICS_URL: {
				HOSTNAME: "ac.mgmt.iinvsys.com",
				PORT: 55576,
				PATH: "/analytical1",
			},

			// BASE_URL: process.env.REACT_APP_PROD_BASE_URL,
			// ACCESS_CONTROL_INTERAL_URL: process.env.REACT_APP_PROD_ACCESS_CONTROL_INTERAL_URL,
			// BASE_URL_DEVICE_COUNT: process.env.REACT_APP_PROD_BASE_URL_DEVICE_COUNT,
			// DEVICE_LOG_DOWNLOAD_URL: process.env.REACT_APP_PROD_DEVICE_LOG_DOWNLOAD_URL,
			// DEV_APP_LOG_DOWNLOAD_URL: process.env.REACT_APP_PROD_APP_LOG_DOWNLOAD_URL,
			// LOG_FILTER: process.env.REACT_APP_PROD_LOG_FILTER,
		};
		break;
}
export { APP_CONFIG };

// console.log("getting path form constant page ==>", window.electron.soundPath);
// export const ALARM_SOUND = "/assets/sounds/BuzzerSound.mp3";
export const ALARM_SOUND = window?.electron?.soundPath;
//  ? window.electron.soundPath
//  : "/assets/sounds/BuzzerSound.mp3";

const LOGIN = 100;
const ANALYTICS = 101;
const SCHEDULER = 102;
const PERIODIC = 103;
const CURRENT_DEVICE_STATUS = 104;
const CONNECTION_STATUS = 105;
const MESSAGE_TRANSFER = 106;
const ERROR = "ERROR";
const INFO = "INFO";
const SUCCESS = "SUCCESS";
const FAILED = "FAILED";
const GENERAL = 107;
const API = 108;

const DEVICEABBREVAATION = {
	smaZer: "smz",
	sZephyr: "sac",
	smAmpMax: "max",
	vidhyuraksha: "msp",
};

const PRODUCTID = {
	1: "smz",
	6: "sac",
	0: "max",
	// vidhyuraksha: "msp",
};

const PRODUCTNAMES = {
	0: "SMAMP MAX",
	1: "SMAZER",
	6: "SZEPHYR",
	7: "VIDHYURAKSHA",
};

export const DIALOGS = {
	BOTH_ENABLED_WARNING: {
		title: "Temperature Based ON/OFF",
		desc:
			"Energy Saving Mode and schedules are currently enabled. " +
			"Turning ON Temperature-based ON/OFF will disable both Energy Saving Mode " +
			"and all configured schedules. Do you want to continue?",
	},

	SCHEDULE_WARNING: {
		title: "Temperature Based ON/OFF",
		desc:
			"Schedules are currently enabled. Turning ON Temperature-based ON/OFF " +
			"will disable all configured schedules. Any running schedule will stop now " +
			"but will still end at its original time.",
	},

	ENERGY_SAVING_WARNING: {
		title: "Temperature Based ON/OFF",
		desc:
			"Energy Saving Mode is currently enabled. Turning ON Temperature-based ON/OFF " +
			"will disable Energy Saving Mode. Do you want to continue?",
	},
};

export {
	LOGIN,
	ANALYTICS,
	SCHEDULER,
	PERIODIC,
	CURRENT_DEVICE_STATUS,
	CONNECTION_STATUS,
	MESSAGE_TRANSFER,
	ERROR,
	INFO,
	SUCCESS,
	FAILED,
	GENERAL,
	API,
	DEVICEABBREVAATION,
	PRODUCTNAMES,
	PRODUCTID,
};
