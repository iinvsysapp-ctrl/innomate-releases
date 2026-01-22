import { StringSchema } from "yup";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";

export const ScanQrText = {
 1: Globalstrings.qRStep1,
 2: Globalstrings.qRStep2,
 //   3: "3 : GO To Admin User Mobile",
};
export const EnterOTP = {
 1: Globalstrings.enterOTPStep1,
 2: Globalstrings.enterOTPStep2,
 // 3: "3 : Entre The PIN In Your Mobile",
};
export const AutoLink = {
 1: Globalstrings.autoLinkStep1,
 2: Globalstrings.autoLinkStep2,
 //   3: "3 : GO To Admin User Mobile",
};

// export const QRScanLotti = "../assets/lotte/qr-code-scanner.json";
// export const generatePinLotti = "../assets/lotte/password-unlock.json";
// export const searchLotti = "../assets/lotte/searching.json";

const lottipath = {
 QRScanLotti: require("../Application_Configuration_Modules/commonAssets/lottie/qr-code-scanner.json"),
 generatePinLotti: require("../Application_Configuration_Modules/commonAssets/lottie/password-unlock.json"),
 searchLotti: require("../Application_Configuration_Modules/commonAssets/lottie/searching.json"),
};

export default lottipath;
