// import { CONSOLE } from "../Application_Configuration_Modules/api/base_url";

// const checkConsole_Base = [
//   {
//     title: "testCaseNum",
//     url: "Testcase",
//     icon: "edit",
//     id: "12",
//   },
//   {
//     title: "sharelog",
//     url: "Log",
//     icon: "share-alt",
//     id: "11",
//   },
// ];
// var OPTIONS = [
//   {
//     title: "accounts",
//     url: "Accounts",
//     icon: "user-alt",
//     id: "1",
//   },
//   // {
//   //     title : 'Help',
//   //     url : 'Help',
//   //     id: '2'
//   // },
//   {
//     title: "geyserInfo",
//     url: "Devices",
//     icon: "boxes",
//     id: "3",
//   },
//   {
//     title: "addDevice",
//     url: "Pairing",
//     icon: "plus",
//     id: "4",
//   },
//   // {

//   //     title : 'geyserNotification',
//   //     url : 'Notification',
//   //     icon : 'bell',
//   //     id: '5'
//   // },
//   // {

//   //     title : 'geyserMaintenance',
//   //     url : 'Maintenance',
//   //     icon : 'allergies',
//   //     id: '6'
//   // },
//   {
//     title: "deviceSettings",
//     url: "Settings",
//     icon: "cog",
//     id: "7",
//   },
//   // {
//   //   title: "virtualDevice",
//   //   url: "virtualDevices",
//   //   icon: "server",
//   //   id: "13",
//   // },

//   {
//     title: "removeDevice",
//     url: "RemoveDevice",
//     icon: "times",
//     id: "8",
//   },
//   // {

//   //     title : 'UserConfig',
//   //     url : 'UserConfig',
//   //     id: '9'
//   // },
//   {
//     title: "logout",
//     url: "Logout",
//     icon: "sign-out-alt",
//     id: "10",
//   },
//   // {
//   //   title: "notificationTest",
//   //   url: "NotificationTesting",
//   //   icon: "poll-h",
//   //   id: "14",
//   // },
//   {
//     title: "support",
//     url: "Support",
//     icon: "headset",
//     id: "15",
//   },
//   //  {
//   //   title: "Report",
//   //   url: "report",
//   //   icon: "question-circle",
//   //   id: "25",
//   //  },
// ];

// var OPTIONS_WITHOUT_DEVICE = [
//   {
//     title: "accounts",
//     url: "Accounts",
//     icon: "user-alt",
//     id: "1",
//   },
//   // {
//   //     title : 'Help',
//   //     url : 'Help',
//   //     id: '2'
//   // },

//   // {
//   //   title: "addDevice",
//   //   url: "AddNewDevice",
//   //   icon: "plus",
//   //   id: "4",
//   // },
//   {
//     title: "AlreadyPairedDevice",
//     url: "QRScanner",
//     icon: "plus",
//     id: "16",
//   },
//   // {
//   //   title: "deviceSettings",
//   //   url: "Settings",
//   //   icon: "cog",
//   //   id: "7",
//   // },
//   // {
//   //   title: "deviceStettings",
//   //   url: "Settings",
//   //   icon: "cog",
//   //   id: "7",
//   // },
//   // {
//   //   title: "geyserInfo",
//   //   url: "Devices",
//   //   icon: "boxes",
//   //   id: "3",
//   // },
//   // {

//   //     title : 'UserConfig',
//   //     url : 'UserConfig',
//   //     id: '9'
//   // },
//   // {
//   //   title: "virtualDevice",
//   //   url: "virtualDevices",
//   //   icon: "server",
//   //   id: "13",
//   // },
//   // {
//   //   title: "notificationTest",
//   //   url: "NotificationTesting",
//   //   icon: "poll-h",
//   //   id: "14",
//   // },
//   {
//     title: "logout",
//     url: "Logout",
//     icon: "sign-out-alt",
//     id: "20",
//   },
//   {
//     title: "support",
//     url: "Support",
//     icon: "headset",
//     id: "15",
//   },
//   //  {
//   //   title: "Report",
//   //   url: "report",
//   //   icon: "question-circle",
//   //   id: "10",
//   //  },
// ];
// var GUEST_OPTIONS = [
//   // {
//   //     title : 'Help',
//   //     url : 'Help',
//   //     id: '2'
//   // },
//   // {
//   //   title: "addDevice",
//   //   url: "Pairing",
//   //   icon: "plus",
//   //   id: "4",
//   // },
//   // {
//   //   title: "geyserNotification",
//   //   url: "Notification",
//   //   icon: "bell",
//   //   id: "5",
//   // },
//   // {
//   //   title: "geyserMaintenance",
//   //   url: "Maintenance",
//   //   icon: "allergies",
//   //   id: "6",
//   // },
//   // {
//   //   title: "deviceStettings",
//   //   url: "Settings",
//   //   icon: "cog",
//   //   id: "7",
//   // },
//   {
//     title: "geyserInfo",
//     url: "Devices",
//     icon: "boxes",
//     id: "3",
//   },
//   {
//     title: "deviceSettings",
//     url: "Settings",
//     icon: "cog",
//     id: "7",
//   },
//   {
//     title: "removeDevice",
//     url: "RemoveDevice",
//     icon: "times",
//     id: "8",
//   },
//   {
//     title: "logout",
//     url: "Logout",
//     icon: "sign-out-alt",
//     id: "10",
//   },
//   // {
//   //   title:'support',
//   //   url: 'Support',
//   //   icon:'question',
//   //   id:'15',
//   // },
// ];
// var GUEST_OPTIONS_WITHOUT_DEVICE = [
//   {
//     title: "addDevice",
//     url: "AddNewDevice",
//     icon: "plus",
//     id: "4",
//   },
//   // {
//   //   title: "deviceSettings",
//   //   url: "Settings",
//   //   icon: "cog",
//   //   id: "7",
//   // },
//   {
//     title: "logout",
//     url: "Logout",
//     icon: "sign-out-alt",
//     id: "10",
//   },

//   // {
//   //   title:"support",
//   //   url: "Support",
//   //   icon:"question",
//   //   id:'15',
//   // },
// ];

// if (CONSOLE) {
//   OPTIONS = OPTIONS.concat(checkConsole_Base);
//   OPTIONS_WITHOUT_DEVICE = OPTIONS_WITHOUT_DEVICE.concat(checkConsole_Base);
//   GUEST_OPTIONS = GUEST_OPTIONS.concat(checkConsole_Base);
//   GUEST_OPTIONS_WITHOUT_DEVICE = GUEST_OPTIONS_WITHOUT_DEVICE.concat(checkConsole_Base);
// }

// export { OPTIONS, OPTIONS_WITHOUT_DEVICE, GUEST_OPTIONS, GUEST_OPTIONS_WITHOUT_DEVICE };
