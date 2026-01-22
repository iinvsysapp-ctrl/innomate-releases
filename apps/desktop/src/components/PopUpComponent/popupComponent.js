import React, { useState, useEffect } from "react";
import DialogService from "./popUpClass.js";
import styles from "../../styles/GlobalCustomDialog.module.css";
import DoubleButTitleDesc from "./CustomPopUp/DoubleButTitDesc.js";

const GlobalCustomDialog = () => {
	const [dialogs, setDialogs] = useState([]);

	useEffect(() => {
		DialogService.setDialogMethods(showDialog, hideDialog);
	}, []);

	const showDialog = (msg) => {
		setDialogs((prev) => [
			...prev,
			{
				...msg,
				ispopup: msg.ispopup !== undefined ? msg.ispopup : true,
				closePopup: msg.closePopup !== undefined ? msg.closePopup : true,
			},
		]);
	};

	const hideDialog = () => {
		setDialogs((prev) => prev.slice(0, -1));
	};

	const handleChangeText = (text) => {
		setDialogs((prev) => {
			const updated = [...prev];
			if (updated.length > 0) {
				updated[updated.length - 1] = {
					...updated[updated.length - 1],
					input2Value: text,
				};
			}
			return updated;
		});
	};

	const cancel_dismissModal = (dialogParams) => {
		dialogParams?.but1Func && dialogParams.but1Func();
		hideDialog();
	};

	const submit_dismissModal = (dialogParams) => {
		dialogParams?.but2Func && dialogParams.but2Func(dialogParams?.input2Value);
		if (dialogParams.isClose !== false) {
			hideDialog();
		}
	};

	const renderPopUp = (dialogParams) => {
		switch (dialogParams.model) {
			// case 1:
			// 	return (
			// 		<DoubleButInpCheckIcon
			// 			{...dialogParams}
			// 			handleChange={dialogParams.input2Func || handleChangeText}
			// 			cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
			// 			submit_dismissModal={() => submit_dismissModal(dialogParams)}
			// 		/>
			// 	);
			// case 2:
			// 	return (
			// 		<DoubleButInpImgCheckIcon
			// 			{...dialogParams}
			// 			handleChange={dialogParams.input2Func || handleChangeText}
			// 			cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
			// 			submit_dismissModal={() => submit_dismissModal(dialogParams)}
			// 		/>
			// 	);
			case 3:
				return (
					<DoubleButTitleDesc
						{...dialogParams}
						cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
						submit_dismissModal={() => submit_dismissModal(dialogParams)}
					/>
				);
			// case 4:
			// 	return (
			// 		<DoubleButInpTitleDesc
			// 			{...dialogParams}
			// 			handleChange={dialogParams.input2Func || handleChangeText}
			// 			cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
			// 			submit_dismissModal={() => submit_dismissModal(dialogParams)}
			// 		/>
			// 	);
			// case 5:
			// 	return (
			// 		<SingleButTitleDesc
			// 			{...dialogParams}
			// 			submit_dismissModal={() => submit_dismissModal(dialogParams)}
			// 		/>
			// 	);
			// case 6:
			// 	return (
			// 		<DoubleButTitleDesc1
			// 			{...dialogParams}
			// 			cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
			// 			submit_dismissModal={() => submit_dismissModal(dialogParams)}
			// 		/>
			// 	);
			// case 7:
			// 	return (
			// 		<dialogParams.component
			// 			title={dialogParams?.title}
			// 			onSubmit={() => submit_dismissModal(dialogParams)}
			// 			onClose={hideDialog}
			// 		/>
			// 	);
			default:
				return null;
		}
	};

	return (
		<>
			{dialogs.map((dialogParams, index) => (
				<div key={index} className={styles.modalOverlay}>
					<div className={styles.modalContent}>{renderPopUp(dialogParams)}</div>
				</div>
			))}
		</>
	);
};

export default GlobalCustomDialog;
