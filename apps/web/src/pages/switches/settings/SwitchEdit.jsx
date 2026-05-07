import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ScreenHeader from "../../../components/common/ScreenHeader";
import { Formik } from "formik";
import { useTheme } from "@innomate/theme";
import { getswitchTypes, getSwitchImageUrl, toastShow, elementProps, APP_CONFIG } from "@packages/shared";

import { ChevronDown, Check } from "lucide-react";
import { FONT } from "../../../config/fontConfig";
import { FAN_CONTROL, LIGHT_DIMMER } from "../../../constant";

// const getSwitchImageUrl = (filename) =>
// 	filename ? `${APP_CONFIG.BASEURL}devices/download-switch-image?file_name=${filename}` : null;

const SwitchTypeDropdown = ({ value, onChange, options, colors, theme }) => {
	const [open, setOpen] = useState(false);
	const ref = useRef(null);

	// Close on outside click
	useEffect(() => {
		const handler = (e) => {
			if (ref.current && !ref.current.contains(e.target)) setOpen(false);
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, []);

	const selected = options.find((o) => o.switch_type === value);

	return (
		<div
          {...elementProps("SwitchEdit_Container")} ref={ref} className="relative">
			<button
				{...elementProps("SwitchEdit_Button_Button")}
				type="button"
				onClick={() => setOpen((p) => !p)}
				className="w-full flex items-center justify-between gap-3 px-4 py-3 text-sm transition-all"
				style={{
					backgroundColor: colors.card2,
					color: colors.textPrimary,
					borderRadius: theme.buttons.inputsField.radius,
					border: open ? `1.5px solid ${colors.primaryBrand}` : `1.5px solid transparent`,
				}}
			>
				<div className="flex items-center gap-3 min-w-0">
					{selected ? (
						<>
							<div
								className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden"
								style={{ backgroundColor: colors.card2 }}
							>
								<img
									src={getSwitchImageUrl(selected.switch_image)}
									alt={selected.switch_type}
									className="w-7 h-7 object-contain"
									onError={(e) => {
										e.currentTarget.style.display = "none";
									}}
								/>
							</div>
							<span className="font-medium truncate capitalize">{selected.switch_type}</span>
						</>
					) : (
						<span style={{ color: colors.textSecondary }}>Select switch type…</span>
					)}
				</div>
				<motion.div
					animate={{ rotate: open ? 180 : 0 }}
					transition={{ duration: 0.2 }}
					className="flex-shrink-0"
				>
					<ChevronDown size={16} color={colors.textSecondary} />
				</motion.div>
			</button>

			{/* ── Dropdown panel ── */}
			<AnimatePresence>
				{open && (
					<motion.div
						initial={{ opacity: 0, y: -8, scaleY: 0.95 }}
						animate={{ opacity: 1, y: 0, scaleY: 1 }}
						exit={{ opacity: 0, y: -8, scaleY: 0.95 }}
						transition={{ duration: 0.18, ease: "easeOut" }}
						style={{
							backgroundColor: colors.card1,
							borderRadius: theme.buttons.inputsField.radius,
							border: `1.5px solid ${colors.primaryBrand}30`,
							transformOrigin: "top",
							zIndex: 50,
							boxShadow: "0 8px 32px rgba(0,0,0,0.13)",
						}}
						className="absolute left-0 right-0 mt-2 overflow-hidden"
					>
						{/* Scrollable list — max 5 rows visible */}
						<div className="overflow-y-auto" style={{ maxHeight: 272 }}>
							{options.map((opt, i) => {
								const isSelected = opt.switch_type === value;
								return (
									<motion.button
										key={opt._id}
										type="button"
										onClick={() => {
											onChange(opt.switch_type);
											setOpen(false);
										}}
										whileHover={{ backgroundColor: colors.card2 }}
										className="w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors"
										style={{
											backgroundColor: isSelected ? `${colors.primaryBrand}15` : "transparent",
											borderBottom:
												i < options.length - 1 ? `1px solid ${colors.primaryBrand}12` : "none",
										}}
									>
										{/* Thumbnail */}
										<div
											className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden"
											style={{ backgroundColor: colors.card2 }}
										>
											<img
												src={getSwitchImageUrl(opt.switch_image)}
												alt={opt.switch_type}
												className="w-7 h-7 object-contain"
												onError={(e) => {
													e.currentTarget.style.display = "none";
												}}
											/>
										</div>

										{/* Label */}
										<span
											className="flex-1 capitalize font-medium truncate"
											style={{ color: isSelected ? colors.primaryBrand : colors.textPrimary }}
										>
											{opt.switch_type}
										</span>

										{/* Check mark */}
										{isSelected && (
											<Check size={15} color={colors.primaryBrand} className="flex-shrink-0" />
										)}
									</motion.button>
								);
							})}
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

// ── Main SwitchEdit ───────────────────────────────────────────────────────────
const SwitchEdit = ({ switchData, colors, onBack, onSave, deviceData }) => {
	const [alltypes, setAlltypes] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const { theme } = useTheme();
	const canEditSwitchType = deviceData?.product_id == 5;
	const currentSwitch = deviceData?.switches?.find((item) => item.switch_id == switchData);
	const isDimmerSupported =
		currentSwitch?.is_dimmer_supported ?? deviceData?.is_dimmer_supported;

	useEffect(() => {
		const fetchSwitchTypes = async () => {
			const result = await getswitchTypes();
			setAlltypes(result?.SwitchTypes || []);
		};
		fetchSwitchTypes();
	}, []);

	const handleSave = async (values) => {
		setIsLoading(true);
		try {
			const selectedType = alltypes.find((t) => t.switch_type === values.switch_type);
			const prevData = deviceData?.switches?.find((item) => item.switch_id == switchData);
			if (onSave) {
				await onSave({
					...prevData,
					device_Id: deviceData?.device_Id,
					switch_name: values.switch_name,
					switch_type: values.switch_type,
					switch_id: switchData,
					switch_image: selectedType?.switch_image ?? switchData?.switch_image,
				});
			}
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="flex flex-col h-full overflow-hidden" style={{ background: colors.card1 }}>
			{/* <ScreenHeader title="Edit Switch" onBack={onBack} /> */}

			<div className="flex-1 overflow-y-auto px-5 py-5 relative">
				<Formik
					initialValues={{
						switch_name: currentSwitch?.switch_name || "",
						switch_type: currentSwitch?.switch_type || "",
					}}
					validate={(values) => {
						const errors = {};
						if (!values.switch_name.trim()) errors.switch_name = "Switch name is required";
						return errors;
					}}
					onSubmit={handleSave}
				>
					{({
						values,
						errors,
						touched,
						handleChange,
						handleBlur,
						handleSubmit,
						setFieldValue,
						isSubmitting,
					}) => (
						<form onSubmit={handleSubmit} className="flex flex-col gap-5">
							{/* ── Switch Name ── */}
							<div className="flex flex-col gap-1.5">
								<h2
									style={{ color: theme.colors.textPrimary }}
									className="font-semibold uppercase text-md "
								>
									{" "}
									Switch detail
								</h2>
								<label
									className="text-xs font-semibold  tracking-wider"
									style={{ color: colors.textSecondary }}
								>
									Switch Name
								</label>
								<input
									{...elementProps("SwitchEdit_Input")}
									type="text"
									name="switch_name"
									value={values.switch_name}
									onChange={handleChange}
									onBlur={handleBlur}
									placeholder="e.g. Living Room Light"
									autoComplete="off"
									className="w-full px-4 py-3 text-sm outline-none transition-all"
									style={{
										borderRadius: theme.buttons.inputsField.radius,
										backgroundColor: colors.card2,
										color: colors.textPrimary,
										border:
											errors.switch_name && touched.switch_name
												? `1.5px solid ${colors.red}`
												: `1.5px solid transparent`,
									}}
								/>
								{errors.switch_name && touched.switch_name && (
									<p className="text-xs" style={{ color: colors.red }}>
										{errors.switch_name}
									</p>
								)}
							</div>

							{/* ── Switch Type (only for product_type 5) ── */}
							{canEditSwitchType && (
								<div className="flex flex-col gap-1.5">
									<label
										className="text-xs font-semibold  tracking-wider"
										style={{ color: colors.textSecondary }}
									>
										Switch Type
									</label>

									{/* Custom dropdown — scrollable, image + label */}
									<SwitchTypeDropdown
										value={values.switch_type}
										onChange={(val) => {
											if (!isDimmerSupported && (val == LIGHT_DIMMER || val == FAN_CONTROL)) {
												toastShow(`${val} not supported for this switch`, "error");
												return;
											}

											if (isDimmerSupported && val == LIGHT_DIMMER) {
												toastShow(
													"Please ensure a dimmable light is connected. Using a non-dimmable device may cause flickering",
													"warning",
												);
											}

											setFieldValue("switch_type", val);
										}}
										options={alltypes}
										colors={colors}
										theme={theme}
									/>
								</div>
							)}
							<div className="flex absolute bottom-0 w-full left-0  gap-3 mt-5">
								<button
									{...elementProps("SwitchEdit_Back_Button")}
									type="button"
									onClick={onBack}
									className="w-full py-3 px-4 font-semibold text-sm transition-opacity duration-200 "
									style={{
										background: colors.card1,
										color: colors.textPrimary,
										borderRadius: theme.buttons.borderRadius,
										borderWidth: 1,
										borderColor: colors.primaryBrand,
										// border: `1.5px solid ${colors.primaryBrand}`,
									}}
								>
									Back
								</button>

								<button
									{...elementProps("SwitchEdit_Submit_Button")}
									type="submit"
									disabled={isSubmitting || isLoading}
									className="w-full py-3 px-4 font-semibold text-sm transition-opacity duration-200 disabled:opacity-50 disabled:cursor-not-allowed "
									style={{
										background: colors.primaryBrand,
										color: colors.textButton || "#fff",
										borderRadius: theme.buttons.borderRadius,
										border: "none",
										cursor: "pointer",
									}}
								>
									{isLoading || isSubmitting ? "Saving…" : "Save Changes"}
								</button>
							</div>
						</form>
					)}
				</Formik>
			</div>
		</div>
	);
};

export default SwitchEdit;
