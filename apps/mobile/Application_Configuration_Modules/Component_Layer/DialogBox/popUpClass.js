// // popUpClass.js
// import RootSiblings from "react-native-root-siblings";
// import React from "react";
// import GlobalCustomDialog from "./popUpConfiguration";

// class DialogService {
// 	static _sibling = null;
// 	static _dialogs = [];

// 	static show(params) {
// 		this._dialogs = [
// 			...this._dialogs,
// 			{
// 				...params,
// 				ispopup: params.ispopup !== undefined ? params.ispopup : true,
// 				closePopup: params.closePopup !== undefined ? params.closePopup : true,
// 			},
// 		];
// 		this._render();
// 	}

// 	static hide() {
// 		this._dialogs = this._dialogs.slice(0, -1);
// 		this._render();
// 	}

// 	static _render() {
// 		const element = (
// 			<GlobalCustomDialog dialogs={this._dialogs} onHide={() => DialogService.hide()} />
// 		);

// 		if (this._sibling) {
// 			this._sibling.update(element);
// 		} else {
// 			this._sibling = new RootSiblings(element);
// 		}

// 		// Destroy when no dialogs left
// 		if (this._dialogs.length === 0 && this._sibling) {
// 			this._sibling.destroy();
// 			this._sibling = null;
// 		}
// 	}
// }

// export default DialogService;
