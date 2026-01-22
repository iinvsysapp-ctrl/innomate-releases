import React from "react";

class DialogService {
	static show = (message) => {};
	static hide = () => {};
	static _isVisibleCheck = () => false;

	static setDialogMethods(show, hide, isVisibleCheck) {
		DialogService.show = show;
		DialogService.hide = hide;
		DialogService._isVisibleCheck = isVisibleCheck;
	}

	static isDialogVisible() {
		return DialogService._isVisibleCheck();
	}
}

export default DialogService;
