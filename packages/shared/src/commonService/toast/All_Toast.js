import toast from "react-hot-toast";

export const toastShow = (message) => {
	if (!message) return;
	toast.error(message);
};

export const toastShowONOFF = (message, callback = null) => {
	if (!message) return;
	toast(message, {
		onClose: () => {
			if (typeof callback === "function") {
				try {
					callback();
				} catch (e) {}
			}
		},
	});
};
