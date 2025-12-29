import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import "./utils/storageAdapter";
import { Provider } from "react-redux";
import store from "../../../packages/shared/src/redux/store.js";

createRoot(document.getElementById("root")).render(
	<Provider store={store}>
		<App />
	</Provider>
);
