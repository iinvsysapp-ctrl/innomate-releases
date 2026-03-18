import React from "react";

class DialogService {
	static show = (message) => {};
	static hide = () => {};

	static setDialogMethods(show, hide) {
		DialogService.show = show;
		DialogService.hide = hide;
	}
}

export default DialogService;
