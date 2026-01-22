import dayjs from "dayjs";
import styles from "../../styles/AddEditSchedule.module.css";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ReactComponent as ArrowIcon } from "../../assets/svg/sch_arrow.svg";

const CustomTimePicker = ({ value, onAccept }) => {
	const [hours, setHours] = useState(value?.hours || 0);
	const [minutes, setMinutes] = useState(value?.minutes || 0);
	const [direction, setDirection] = useState(0);
	const [amPm, setAmPm] = useState("AM");
	const [isEditingHours, setIsEditingHours] = useState(false);
	const [isEditingMinutes, setIsEditingMinutes] = useState(false);
const [hourBuffer, setHourBuffer] = useState("");
const [minuteBuffer, setMinuteBuffer] = useState("");
const hourTimeout = useRef(null);
const minuteTimeout = useRef(null);
	const touchStartY = useRef(null);
	const hourScrollRef = useRef(null);
	const minuteScrollRef = useRef(null);
	const ampmScrollRef = useRef(null);
	const scrollTimeout = useRef(null);
	const hourInputRef = useRef(null);
	const minuteInputRef = useRef(null);
const handleHourTyping = (e) => {
  if (/^[0-9]$/.test(e.key)) {
    const newBuffer = (hourBuffer + e.key).slice(-2);
    setHourBuffer(newBuffer);

    // clear old timer
    if (hourTimeout.current) clearTimeout(hourTimeout.current);

    if (newBuffer.length === 2) {
      // commit immediately
      let num = Math.min(Math.max(parseInt(newBuffer, 10), 1), 12);
      updateTime(num, minutes, 0);
      setHourBuffer("");
    } else {
      // wait 1s → commit single digit
      hourTimeout.current = setTimeout(() => {
        if (newBuffer.length === 1) {
          let num = Math.min(Math.max(parseInt(newBuffer, 10), 1), 12);
          updateTime(num, minutes, 0);
          setHourBuffer("");
        }
      }, 1000);
    }
  } else if (e.key === "ArrowUp") {
    incrementHours();
    setHourBuffer("");
  } else if (e.key === "ArrowDown") {
    decrementHours();
    setHourBuffer("");
  }
};

const handleMinuteTyping = (e) => {
  if (/^[0-9]$/.test(e.key)) {
    console.error("e.key",e.key)
    const newBuffer = (minuteBuffer + e.key).slice(-2);
    setMinuteBuffer(newBuffer);

    if (minuteTimeout.current) clearTimeout(minuteTimeout.current);

    if (newBuffer.length === 2) {
      let num = Math.min(Math.max(parseInt(newBuffer, 10), 0), 59);
      updateTime(hours, num, 0);
      setMinuteBuffer("");
    } else {
      minuteTimeout.current = setTimeout(() => {
        if (newBuffer.length === 1) {
          let num = Math.min(Math.max(parseInt(newBuffer, 10), 0), 59);
          updateTime(hours, num, 0);
          setMinuteBuffer("");
        }
      }, 1000);
    }
  } else if (e.key === "ArrowUp") {
    incrementMinutes();
    setMinuteBuffer("");
  } else if (e.key === "ArrowDown") {
    decrementMinutes();
    setMinuteBuffer("");
  }
};


	useEffect(() => {
		if (!value) {
			setHours(0);
			setMinutes(0);
			setAmPm("AM");
			return;
		}

		let newHours = 0;
		let newMinutes = 0;

		if (value.hours !== undefined && value.minutes !== undefined) {
			newHours = value.hours;
			newMinutes = value.minutes;
		} else {
			let dateObj;
			if (typeof value === "string") {
				dateObj = new Date(value);
			} else if (value instanceof Date) {
				dateObj = value;
			} else {
				dateObj = dayjs(value).toDate();
			}

			if (dateObj && !isNaN(dateObj.getTime())) {
				newHours = dateObj.getHours();
				newMinutes = dateObj.getMinutes();
			}
		}

		const meridiem = newHours >= 12 ? "PM" : "AM";
		const hours12 = newHours % 12 === 0 ? 12 : newHours % 12;

		setHours(hours12);
		setMinutes(newMinutes);
		setAmPm(meridiem);
	}, [value]);

	const updateTime = (newHours, newMinutes, dir = 0) => {
		setHours(newHours);
		setMinutes(newMinutes);
		setDirection(dir);

		let hours24 = newHours % 12;
		if (amPm === "PM") hours24 += 12;

		const now = new Date();
		now.setHours(hours24);
		now.setMinutes(newMinutes);
		now.setSeconds(0);
		now.setMilliseconds(0);

		const isoString = dayjs(now).toISOString();
		onAccept && onAccept(isoString);
	};

	const incrementHours = () => {
		const newHours = hours === 12 ? 1 : hours + 1;
		updateTime(newHours, minutes, 1);
	};

	const decrementHours = () => {
		const newHours = hours === 1 ? 12 : hours - 1;
		updateTime(newHours, minutes, -1);
	};

	const incrementMinutes = () => updateTime(hours, (minutes + 1) % 60, 1);
	const decrementMinutes = () => updateTime(hours, (minutes - 1 + 60) % 60, -1);

	// Handle keyboard input for hours
	const handleHourKeyDown = (e) => {
		if (e.key === "ArrowUp") {
			e.preventDefault();
			incrementHours();
		} else if (e.key === "ArrowDown") {
			e.preventDefault();
			decrementHours();
		} else if (e.key === "Tab") {
			setIsEditingHours(false);
			if (!e.shiftKey) {
				e.preventDefault();
				setIsEditingMinutes(true);
				setTimeout(() => minuteInputRef.current?.focus(), 0);
			}
		} else if (e.key === "Enter") {
			e.preventDefault();
			setIsEditingHours(false);
		}
	};

	const handleHourChange = (e) => {
		const val = e.target.value.replace(/\D/g, ""); // Only digits
		if (val === "") {
			setHours("");
			return;
		}

		let num = parseInt(val, 10);
		if (num > 12) num = 12;
		if (num < 1 && val.length === 2) num = 1;

		setHours(num);
	};

	const handleHourBlur = () => {
		setIsEditingHours(false);
		let finalHours = parseInt(hours, 10);
		if (isNaN(finalHours) || finalHours < 1) finalHours = 1;
		if (finalHours > 12) finalHours = 12;
		updateTime(finalHours, minutes, 0);
	};

	// Handle keyboard input for minutes
	const handleMinuteKeyDown = (e) => {
		if (e.key === "ArrowUp") {
			e.preventDefault();
			incrementMinutes();
		} else if (e.key === "ArrowDown") {
			e.preventDefault();
			decrementMinutes();
		} else if (e.key === "Tab" && e.shiftKey) {
			setIsEditingMinutes(false);
			e.preventDefault();
			setIsEditingHours(true);
			setTimeout(() => hourInputRef.current?.focus(), 0);
		} else if (e.key === "Enter" || e.key === "Tab") {
			e.preventDefault();
			setIsEditingMinutes(false);
		}
	};

	const handleMinuteChange = (e) => {
		const val = e.target.value.replace(/\D/g, ""); // Only digits
		if (val === "") {
			setMinutes("");
			return;
		}

		let num = parseInt(val, 10);
		if (num > 59) num = 59;

		setMinutes(num);
	};

	const handleMinuteBlur = () => {
		setIsEditingMinutes(false);
		let finalMinutes = parseInt(minutes, 10);
		if (isNaN(finalMinutes) || finalMinutes < 0) finalMinutes = 0;
		if (finalMinutes > 59) finalMinutes = 59;
		updateTime(hours, finalMinutes, 0);
	};

	const handleHourScroll = (e) => {
		if (isEditingHours) return;
		e.preventDefault();
		e.stopPropagation();

		if (scrollTimeout.current) return;

		const delta = e.deltaY;
		if (delta < 0) incrementHours();
		else decrementHours();

		scrollTimeout.current = setTimeout(() => {
			scrollTimeout.current = null;
		}, 100);
	};

	const handleMinuteScroll = (e) => {
		if (isEditingMinutes) return;
		e.preventDefault();
		e.stopPropagation();

		if (scrollTimeout.current) return;

		const delta = e.deltaY;
		if (delta < 0) incrementMinutes();
		else decrementMinutes();

		scrollTimeout.current = setTimeout(() => {
			scrollTimeout.current = null;
		}, 100);
	};

	const handleAmPmScroll = (e) => {
		e.preventDefault();
		e.stopPropagation();
		const isScrollUp = e.deltaY < 0;

		if (isScrollUp && amPm !== "AM") {
			setAmPm("AM");
			setDirection(1);
		} else if (!isScrollUp && amPm !== "PM") {
			setAmPm("PM");
			setDirection(-1);
		} else {
			return;
		}

		let hours24 = hours % 12;
		if (e.deltaY > 0) hours24 += 12;
		const now = new Date();
		now.setHours(hours24, minutes, 0, 0);
		onAccept?.(dayjs(now).toISOString());
	};

	const handleAmPmClick = (value) => {
		setAmPm(value);
		setDirection(0);

		let hours24 = hours % 12;
		if (value === "PM") hours24 += 12;
		const now = new Date();
		now.setHours(hours24, minutes, 0, 0);
		onAccept?.(dayjs(now).toISOString());
	};

	const handleTouchStart = (e, type) => {
		e.preventDefault();
		touchStartY.current = e.touches[0].clientY;
	};

	const handleTouchMove = (e) => {
		e.preventDefault();
		e.stopPropagation();
	};

	const handleTouchEnd = (e, type) => {
		e.preventDefault();
		const endY = e.changedTouches[0].clientY;
		if (touchStartY.current === null) return;
		const delta = endY - touchStartY.current;

		if (Math.abs(delta) > 20) {
			if (type === "hours") {
				delta < 0 ? incrementHours() : decrementHours();
			} else {
				delta < 0 ? incrementMinutes() : decrementMinutes();
			}
		}

		touchStartY.current = null;
	};

	return (
		<div className={styles.arrow_time_picker}>
			<div className={styles.border}>
				{/* Hours */}
				<div className={styles.time_col_outer} style={{ alignItems: "end" }}>
					<div
						ref={hourScrollRef}
						className={styles.time_col}
						onWheel={handleHourScroll}
						onTouchStart={(e) => handleTouchStart(e, "hours")}
						onTouchMove={handleTouchMove}
						onTouchEnd={(e) => handleTouchEnd(e, "hours")}
						style={{
							height: "100%",
							width: "80%",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							overscrollBehavior: "contain",
							touchAction: "manipulation",
							cursor: "grab",
						}}
					>
						<ArrowIcon
							onWheel={(e) => e.stopPropagation()}
							className={styles.arrow_img}
							style={{ top: "-30px", transform: "translateX(-50%)" }}
							onClick={incrementHours}
						/>

						{isEditingHours ? (
							<input
								ref={hourInputRef}
								type="text"
								inputMode="numeric"
								value={hours}
								onChange={handleHourChange}
								onKeyDown={handleHourKeyDown}
								onBlur={handleHourBlur}
								autoFocus
								maxLength={2}
								className={styles.time_input}
								style={{
									position: "absolute",
									width: "100%",
									height: "100%",
									textAlign: "center",
									fontSize: "inherit",
									fontWeight: "inherit",
									color: "inherit",
									background: "transparent",
									border: "none",
									outline: "none",
									caretColor: "white",
								}}
							/>
						) : (
							<AnimatePresence initial={false} custom={direction}>
								<motion.div
									key={hours}
									className={styles.time_val}
									custom={direction}
									initial={{ y: direction > 0 ? 30 : -30, opacity: 0 }}
									animate={{ y: 0, opacity: 1 }}
									exit={{ y: direction > 0 ? -30 : 30, opacity: 0 }}
									transition={{ duration: 0.2 }}
									tabIndex={0} // focusable
									onClick={(e) => e.currentTarget.focus()}
									onKeyDown={handleHourTyping}
									onBlur={() => setHourBuffer("")}
									style={{
										position: "absolute",
										left: "0px",
										width: "100%",
										height: "100%",
										cursor: "text",
										outline: "none",
									}}
								>
  {(hourBuffer || hours.toString()).padStart(2, "0")}
								</motion.div>
							</AnimatePresence>
						)}

						<ArrowIcon
							onWheel={(e) => e.stopPropagation()}
							className={styles.arrow_img}
							style={{ bottom: "-30px", transform: "translateX(-50%) rotate(180deg)" }}
							onClick={decrementHours}
						/>
					</div>
				</div>

				<div className={styles.colon}>:</div>

				{/* Minutes */}
				<div className={styles.time_col_outer} style={{ alignItems: "start" }}>
					<div
						ref={minuteScrollRef}
						className={styles.time_col}
						onWheel={handleMinuteScroll}
						onTouchStart={(e) => handleTouchStart(e, "minutes")}
						onTouchMove={handleTouchMove}
						onTouchEnd={(e) => handleTouchEnd(e, "minutes")}
						style={{
							height: "100%",
							width: "80%",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							overscrollBehavior: "contain",
							touchAction: "pan-y",
							position: "relative",
							cursor: "grab",
						}}
					>
						<ArrowIcon
							onWheel={(e) => e.stopPropagation()}
							className={styles.arrow_img}
							style={{ top: "-30px", transform: "translateX(-50%)" }}
							onClick={incrementMinutes}
						/>

						{isEditingMinutes ? (
							<input
								ref={minuteInputRef}
								type="text"
								inputMode="numeric"
								value={minutes}
								onChange={handleMinuteChange}
								onKeyDown={handleMinuteKeyDown}
								onBlur={handleMinuteBlur}
								autoFocus
								maxLength={2}
								className={styles.time_input}
								style={{
									position: "absolute",
									width: "100%",
									height: "100%",
									textAlign: "center",
									fontSize: "inherit",
									fontWeight: "inherit",
									color: "inherit",
									background: "transparent",
									border: "none",
									outline: "none",
									caretColor: "white",
								}}
							/>
						) : (
							<AnimatePresence initial={false} custom={direction}>
								<motion.div
									key={minutes}
									className={styles.time_val}
									custom={direction}
									initial={{ y: direction > 0 ? 30 : -30, opacity: 0 }}
									animate={{ y: 0, opacity: 1 }}
									exit={{ y: direction > 0 ? -30 : 30, opacity: 0 }}
									transition={{ duration: 0.2 }}
									tabIndex={0}
									onClick={(e) => e.currentTarget.focus()}
									onKeyDown={handleMinuteTyping}
									onBlur={() => setMinuteBuffer("")}
									style={{
										position: "absolute",
										left: "0px",
										width: "100%",
										height: "100%",
										cursor: "text",
										outline: "none",
									}}
								>
									{minutes.toString().padStart(2, "0")}
								</motion.div>
							</AnimatePresence>
						)}

						<ArrowIcon
							onWheel={(e) => e.stopPropagation()}
							className={styles.arrow_img}
							style={{ bottom: "-30px", transform: "translateX(-50%) rotate(180deg)" }}
							onClick={decrementMinutes}
						/>
					</div>
				</div>
			</div>

			{/* AM/PM */}
			<div
				style={{
					width: "20%",
					height: "40%",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				<div
					ref={ampmScrollRef}
					className={styles.time_col}
					onWheel={handleAmPmScroll}
					style={{
						height: "100%",
						width: "100%",
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						justifyContent: "center",
						position: "relative",
						overscrollBehavior: "contain",
						cursor: "grab",
						overflow: "visible",
					}}
				>
					<AnimatePresence initial={false} custom={direction}>
						{["AM", "PM"].map((option) => (
							<motion.div
								key={option}
								onClick={() => handleAmPmClick(option)}
								tabIndex={0}
								onKeyDown={(e) => {
									if (e.key.toLowerCase() === "a") handleAmPmClick("AM");
									if (e.key.toLowerCase() === "p") handleAmPmClick("PM");
								}}
								initial={{ y: direction > 0 ? 30 : -30, opacity: 0 }}
								animate={{ y: 0, opacity: 1 }}
								exit={{ y: direction > 0 ? -30 : 30, opacity: 0 }}
								transition={{ duration: 0.2 }}
								style={{
									fontSize: "20px",
									fontWeight: amPm === option ? "700" : "400",
									color: amPm === option ? "white" : "#888",
									cursor: "pointer",
									transition: "all 0.2s",
									transform: amPm === option ? "scale(1)" : "scale(0.8)",
									opacity: amPm === option ? 1 : 0.5,
									userSelect: "none",
									outline: "none",
								}}
							>
								{option}
							</motion.div>
						))}
					</AnimatePresence>
				</div>
			</div>
		</div>
	);
};

export default CustomTimePicker;
