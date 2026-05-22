// import React, { useState, useEffect } from "react";
// import DialogService from "./popUpClass.jsx";
// import DoubleButTitleDesc from "./CustomPopUp/DoubleButTitDesc.jsx";
// import { useTheme } from "@innomate/theme";
// import { motion, AnimatePresence } from "framer-motion";
// import { elementProps } from "@packages/shared";
// const GlobalCustomDialog = () => {
// 	const [dialogs, setDialogs] = useState([]);
// 	const { theme } = useTheme();

// 	useEffect(() => {
// 		DialogService.setDialogMethods(showDialog, hideDialog);
// 	}, []);

// 	const showDialog = (msg) => {
// 		setDialogs((prev) => [
// 			...prev,
// 			{
// 				...msg,
// 				ispopup: msg.ispopup !== undefined ? msg.ispopup : true,
// 				closePopup: msg.closePopup !== undefined ? msg.closePopup : true,
// 			},
// 		]);
// 	};

// 	const hideDialog = () => {
// 		setDialogs((prev) => prev.slice(0, -1));
// 	};

// 	const handleChangeText = (text) => {
// 		setDialogs((prev) => {
// 			const updated = [...prev];
// 			if (updated.length > 0) {
// 				updated[updated.length - 1] = {
// 					...updated[updated.length - 1],
// 					input2Value: text,
// 				};
// 			}
// 			return updated;
// 		});
// 	};

// 	const cancel_dismissModal = (dialogParams) => {
// 		dialogParams?.but1Func && dialogParams.but1Func();
// 		hideDialog();
// 	};

// 	const submit_dismissModal = (dialogParams) => {
// 		dialogParams?.but2Func && dialogParams.but2Func(dialogParams?.input2Value);
// 		if (dialogParams.isClose !== false) {
// 			hideDialog();
// 		}
// 	};

// 	const renderPopUp = (dialogParams) => {
// 		switch (dialogParams.model) {
// 			// case 1:
// 			// 	return (
// 			// 		<DoubleButInpCheckIcon
// 			// 			{...dialogParams}
// 			// 			handleChange={dialogParams.input2Func || handleChangeText}
// 			// 			cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
// 			// 			submit_dismissModal={() => submit_dismissModal(dialogParams)}
// 			// 		/>
// 			// 	);
// 			// case 2:
// 			// 	return (
// 			// 		<DoubleButInpImgCheckIcon
// 			// 			{...dialogParams}
// 			// 			handleChange={dialogParams.input2Func || handleChangeText}
// 			// 			cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
// 			// 			submit_dismissModal={() => submit_dismissModal(dialogParams)}
// 			// 		/>
// 			// 	);
// 			case 3:
// 				return (
// 					<DoubleButTitleDesc
// 						{...dialogParams}
// 						cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
// 						submit_dismissModal={() => submit_dismissModal(dialogParams)}
// 					/>
// 				);
// 			// case 4:
// 			// 	return (
// 			// 		<DoubleButInpTitleDesc
// 			// 			{...dialogParams}
// 			// 			handleChange={dialogParams.input2Func || handleChangeText}
// 			// 			cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
// 			// 			submit_dismissModal={() => submit_dismissModal(dialogParams)}
// 			// 		/>
// 			// 	);
// 			// case 5:
// 			// 	return (
// 			// 		<SingleButTitleDesc
// 			// 			{...dialogParams}
// 			// 			submit_dismissModal={() => submit_dismissModal(dialogParams)}
// 			// 		/>
// 			// 	);
// 			// case 6:
// 			// 	return (
// 			// 		<DoubleButTitleDesc1
// 			// 			{...dialogParams}
// 			// 			cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
// 			// 			submit_dismissModal={() => submit_dismissModal(dialogParams)}
// 			// 		/>
// 			// 	);
// 			// case 7:
// 			// 	return (
// 			// 		<dialogParams.component
// 			// 			title={dialogParams?.title}
// 			// 			onSubmit={() => submit_dismissModal(dialogParams)}
// 			// 			onClose={hideDialog}
// 			// 		/>
// 			// 	);
// 			default:
// 				return null;
// 		}
// 	};

// 	return (
// 		<AnimatePresence>
// 			{dialogs.map((dialogParams, index) => (
// 				<motion.div
// 					key={dialogParams.title ?? index}
// 					{...elementProps("GlobalCustomDialog_Overlay")}
// 					className="fixed inset-0 flex items-center justify-center bg-black/50 z-1000"
// 					initial={{ opacity: 0 }}
// 					animate={{ opacity: 1 }}
// 					exit={{ opacity: 0 }}
// 					transition={{ duration: 0.2 }}
// 				>
// 					<motion.div
// 						initial={{ scale: 0.85, opacity: 0, y: 20 }}
// 						animate={{ scale: 1, opacity: 1, y: 0 }}
// 						exit={{ scale: 0.85, opacity: 0, y: 20 }}
// 						transition={{
// 							type: "spring",
// 							stiffness: 260,
// 							damping: 20,
// 						}}
// 						className="p-8 flex flex-col rounded-[56px] shadow-lg w-[90vw] sm:w-[70vw] md:w-[60vw] lg:w-[500px] max-w-[500px]  max-h-[85vh] overflow-y-auto"
// 						style={{ backgroundColor: theme.colors.card1 }}
// 					>
// 						{renderPopUp(dialogParams)}
// 					</motion.div>
// 				</motion.div>
// 			))}
// 		</AnimatePresence>
// 	);
// };

// export default GlobalCustomDialog;
