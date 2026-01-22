/**
 * @format
 */
require("react-native");
import { AppRegistry } from "react-native";
import App from "./App";
import { name as appName } from "./app.json";
import { Provider } from "react-redux";
import { store } from "./Redux_Architecture/store";
import ErrorBoundary from "./Application_Configuration_Modules/Utility_Layer/errorHandling";
import { CustomCodepush } from "./Application_Configuration_Modules/App_CodePush/CustomCodepush";
import { APP_CONFIG } from "./constants";

const isCodePush = APP_CONFIG.CONSOLE == false;
const RootApp = () => {
 return (
  <ErrorBoundary>
   <Provider store={store}>
    <App />
   </Provider>
   {isCodePush ? <CustomCodepush /> : <></>}
  </ErrorBoundary>
 );
};

AppRegistry.registerComponent(appName, () => RootApp);
