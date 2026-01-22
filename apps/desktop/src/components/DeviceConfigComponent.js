import Enable from "../assets/svg/enable.svg";
import Disable from "../assets/svg/disable.svg";
import Switch from "react-switch";
import { useEffect, useState } from "react";
import styles from "../styles/DeviceConfig.module.css";
import EnergySaveMode1 from "../svgComponents/EnergySaveMode1.js";
import EnergySaveMode2 from "../svgComponents/EnergySaveMode2.js";
import EnergySaveMode3 from "../svgComponents/EnergySaveMode3.js";
import CheckBox from "../svgComponents/CheckBox.js";

const DeviceConfigComponent = ({
	description,
	note,
	toggleDescription,
	inputDescription,
	minValue,
	maxValue,
	value,
	toggleState,
	deviceDetailsUpdate,
	closeAccordion,
	isEnergySave,
	isTempBased,
}) => {
	const [isOn, setIsOn] = useState(!!toggleState || false);
	const [thresholdValue, setThresholdValue] = useState(value || "");
	const [error, setError] = useState("");
	const [initialState, setInitialState] = useState(null);

	// Temp-based state
	const [autoOn, setAutoOn] = useState(value?.high_temp_thrs);
	const [autoOff, setAutoOff] = useState(value?.low_temp_thrs);
	const [tempErrors, setTempErrors] = useState({ on: "", off: "" });
	const tempBased_Config = {
		on: {
			min: 23,
			max: 35,
		},
		off: {
			min: 16,
			max: 27,
		},
	};
	useEffect(() => {
		setIsOn(Boolean(toggleState));
	}, [toggleState]);
	useEffect(() => {
		if (isTempBased) {
			setInitialState({
				isOn: Boolean(toggleState),
				autoOn: value?.high_temp_thrs ?? "",
				autoOff: value?.low_temp_thrs ?? "",
			});
			return;
		}

		setInitialState({
			isOn: Boolean(toggleState),
			thresholdValue: value ?? "",
		});
	}, [toggleState, value, isTempBased]);

	/** ✅ Validation for normal numeric inputs */
	const validateNumericInput = (value, min, max) => {
		if (value === "") return "Value is required.";
		if (isNaN(value)) return "Please enter a valid number.";
		if (value < min || value > max) return `Value must be between ${min} and ${max}.`;
		return "";
	};

	/** 🔍 Validation helper for temp fields */
	/** 🔍 Validation helper for temp fields */
	const validateTemp = (type, value) => {
		const config = tempBased_Config[type]; // pick the correct config (on/off)
		const min = config.min;
		const max = config.max;

		if (value === "") {
			setTempErrors((prev) => ({ ...prev, [type]: "Value is required." }));
			return false;
		}

		if (isNaN(value)) {
			setTempErrors((prev) => ({ ...prev, [type]: "Please enter a valid number." }));
			return false;
		}

		if (value < min || value > max) {
			setTempErrors((prev) => ({
				...prev,
				[type]: `Value must be between ${min}°C and ${max}°C.`,
			}));
			return false;
		}

		// Cross-check logic: Auto OFF must be greater than Auto ON
		if (type === "off" && autoOn && parseFloat(value) >= parseFloat(autoOn)) {
			setTempErrors((prev) => ({
				...prev,
				off: "Auto OFF temperature must be lower than Auto ON.",
			}));
			return false;
		}

		if (type === "off" && autoOn && parseFloat(autoOn) - parseFloat(value) < 3) {
			setTempErrors((prev) => ({
				...prev,
				off: "Auto Off temperature must be 3 lower than the Auto ON temperature.",
			}));
			return false;
		}

		setTempErrors((prev) => ({ ...prev, [type]: "" }));
		return true;
	};

	const hasValueChanged = () => {
		if (!initialState) return false;

		// toggle change
		if (initialState.isOn !== isOn) return true;

		// Temp-based mode
		if (isTempBased) {
			return (
				String(initialState.autoOn) !== String(autoOn) ||
				String(initialState.autoOff) !== String(autoOff)
			);
		}

		// Normal + Energy save
		return String(initialState.thresholdValue) !== String(thresholdValue);
	};

	/** ✅ Form Submit */
	const handleSubmit = async (e) => {
		e.preventDefault();

		// 1️⃣ Energy Save validation
		if (isEnergySave) {
			if (!thresholdValue) {
				setError("Please select a mode before submitting.");
				return;
			}
			setError("");
			await deviceDetailsUpdate({ value: thresholdValue, toggleState: isOn });
			closeAccordion?.();
			return;
		}

		// 2️⃣ Temp-based validation
		if (isTempBased) {
			const validOn = validateTemp("on", autoOn);
			const validOff = validateTemp("off", autoOff);
			if (!validOn || !validOff) return;

			await deviceDetailsUpdate({
				autoOn,
				autoOff,
				toggleState: isOn,
			});
			closeAccordion?.();
			return;
		}

		// 3️⃣ Normal input mode validation
		const validationError = validateNumericInput(thresholdValue, minValue, maxValue);
		if (validationError) {
			setError(validationError);
			return;
		}

		setError("");
		await deviceDetailsUpdate({
			value: thresholdValue,
			toggleState: isOn,
		});
		closeAccordion?.();
	};

	/** 🌿 Energy Save Mode Renderer */
	const renderEnergySaveMode = () => (
		<div className={styles.esa_content_wrapper}>
			<div className={styles.esa_mode_selection}>MODE SELECTION</div>

			<div className={styles.esa_svg_container}>
				{[1, 2, 3].map((mode) => {
					const ModeComp =
						mode === 1 ? EnergySaveMode1 : mode === 2 ? EnergySaveMode2 : EnergySaveMode3;
					const modeTexts = [
						["Upto 60%", "Saving", "Less", "Cooling"],
						["Upto 40%", "Saving", "Moderate", "Cooling"],
						["Upto 20%", "Saving", "Proper", "Cooling"],
					][mode - 1];

					return (
						<div key={mode} className={styles.esa_svg_style}>
							<div className={styles.esa_svg_text_style}>{modeTexts[0]}</div>
							<div className={styles.esa_svg_text_style}>{modeTexts[1]}</div>
							<div
								className={styles.esa_button_click}
								onClick={() => {
									setThresholdValue(mode);
									setError("");
								}}
							>
								<ModeComp color={thresholdValue === mode ? "#00D8FF" : "#6A6A6A"} />
								<div className={styles.esa_svg_text_style}>{modeTexts[2]}</div>
								<div className={styles.esa_svg_text_style}>{modeTexts[3]}</div>
								<CheckBox color={thresholdValue === mode ? "#00D8FF" : "#A5A5A5"} />
							</div>
						</div>
					);
				})}
			</div>

			<div className={styles.esa_node_style}>
				{thresholdValue === 1
					? "Note: Device will stay ON for 30 mins, then alternate OFF 30 mins / ON 15 mins."
					: thresholdValue === 2
						? "Note: Device will stay ON for 40 mins, then alternate every 15 mins."
						: thresholdValue === 3
							? "Note: Device will stay ON for 50 mins, then alternate OFF 7 mins / ON 15 mins."
							: ""}
			</div>

			{error && <div className={styles.error_message}>{error}</div>}
		</div>
	);

	/** 🌡️ Temp Based Mode Renderer */
	const renderTempBasedMode = () => (
		<div className={styles.tempbased_outer}>
			<div className={styles.input_wrapper}>
				<p className={styles.toggle_description}>Auto ON</p>
				<input
					onChange={(e) => {
						setAutoOn(e.target.value);
						validateTemp("on", e.target.value);
					}}
					value={autoOn}
					className={`${styles.input_field} ${tempErrors.on ? styles.input_error : ""}`}
					type="number"
					min={tempBased_Config.on.min}
					max={tempBased_Config.on.max}
					required
				/>
				{tempErrors.on && <p className={styles.error_text}>{tempErrors.on}</p>}
				<p>{`Note: Auto-ON temperature should be between ${tempBased_Config.on.min}°C and ${tempBased_Config.on.max}°C.`}</p>
			</div>

			<div className={styles.input_wrapper}>
				<p className={styles.toggle_description}>Auto OFF</p>
				<input
					onChange={(e) => {
						setAutoOff(e.target.value);
						validateTemp("off", e.target.value);
					}}
					value={autoOff}
					className={`${styles.input_field} ${tempErrors.off ? styles.input_error : ""}`}
					type="number"
					min={tempBased_Config.off.min}
					max={tempBased_Config.off.max}
					required
				/>
				{tempErrors.off && <p className={styles.error_text}>{tempErrors.off}</p>}
				<p>{`Note: Auto-OFF temperature should be between ${tempBased_Config.off.min}°C and ${tempBased_Config.off.max}°C.`}</p>
			</div>
		</div>
	);

	/** 🔢 Regular Input Mode (Voltage, etc.) */
	const renderInputMode = () => (
		<div className={styles.input_wrapper}>
			<input
				onChange={(e) => {
					setThresholdValue(e.target.value);
					setError(validateNumericInput(e.target.value, minValue, maxValue));
				}}
				value={thresholdValue}
				className={`${styles.input_field} ${error ? styles.input_error : ""}`}
				type="number"
				min={minValue}
				max={maxValue}
				required
				maxLength={3}
			/>
			{error && <p className={styles.error_text}>{error}</p>}
			<div className={styles.input_description}>{inputDescription}</div>
		</div>
	);

	const Component = isEnergySave
		? renderEnergySaveMode()
		: isTempBased
			? renderTempBasedMode()
			: renderInputMode();

	return (
		<form onSubmit={handleSubmit} className={styles.form_container}>
			<div className={styles.description}>{description}</div>
			<div className={styles.note}>{note}</div>

			{/* Switch Section */}
			<div className={styles.switch_container}>
				<div className={styles.toggle_description}>{toggleDescription}</div>
				<Switch
					checked={isOn || false}
					onChange={() => setIsOn(!isOn)}
					onColor="#0743e6"
					checkedIcon={
						<div className={styles.switch_icon}>
							<img src={Enable} alt="Enable" className={styles.switch_icon_img} />
						</div>
					}
					uncheckedIcon={
						<div className={styles.switch_icon}>
							<img src={Disable} alt="Disable" className={styles.switch_icon_img} />
						</div>
					}
					activeBoxShadow="0px 0px 1px 0px rgba(0, 0, 0, 0.2)"
					handleDiameter={22}
				/>
			</div>

			{/* Content shown only if ON */}
			{isOn && <div className={styles.form_content}>{Component}</div>}

			<button
				type="submit"
				className={`${styles.submit_button} ${!hasValueChanged() ? styles.submit_disabled : ""}`}
				disabled={!hasValueChanged()}
			>
				Submit
			</button>
		</form>
	);
};

export default DeviceConfigComponent;
