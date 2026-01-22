import React, { useState, useRef, useEffect } from "react";
import styles from "../styles/Accordian.module.css";
import UpArrowSvg from "../svgComponents/UpArrow.js";
import DownArrowSvg from "../svgComponents/DownArrowSvg.js";
import Cancel from "../assets/svg/clear.svg";

const Accordian_Component = ({ items }) => {
	const [openIndex, setOpenIndex] = useState(null);
	const [searchTexts, setSearchTexts] = useState({});
	const contentRefs = useRef([]);
	const observersRef = useRef([]);

	const toggleItem = (index) => {
		setOpenIndex((prev) => (prev === index ? null : index));
	};

	useEffect(() => {
		// Disconnect previous observers
		observersRef.current.forEach((observer) => observer?.disconnect());
		observersRef.current = [];

		contentRefs.current.forEach((el, index) => {
			if (!el) return;

			if (openIndex === index) {
				// Open animation
				el.style.transition = "none";
				el.style.maxHeight = "0px";

				requestAnimationFrame(() => {
					el.style.transition = "max-height 0.3s ease-out";
					el.style.maxHeight = el.scrollHeight + "px";
				});

				const resizeObserver = new ResizeObserver(() => {
					// Smoothly adapt to inner component expanding/collapsing
					if (openIndex === index && el) {
						requestAnimationFrame(() => {
							el.style.maxHeight = el.scrollHeight + "px";
						});
					}
				});
				resizeObserver.observe(el);

				// Also handle possible layout changes inside the component (like your toggle)
				const mutationObserver = new MutationObserver(() => {
					if (openIndex === index && el) {
						requestAnimationFrame(() => {
							el.style.maxHeight = el.scrollHeight + "px";
						});
					}
				});
				mutationObserver.observe(el, { childList: true, subtree: true });
				observersRef.current.push(resizeObserver, mutationObserver);
			} else {
				// Smooth close animation
				el.style.transition = "max-height 0.3s ease-out";
				el.style.maxHeight = el.scrollHeight + "px"; // Set to current height first

				requestAnimationFrame(() => {
					el.style.maxHeight = "0px";
				});
			}
		});

		return () => {
			observersRef.current.forEach((observer) => observer?.disconnect());
		};
	}, [openIndex]);

	return (
		<div className={styles.accordion}>
			{Array.isArray(items) &&
				items.filter(Boolean).map((item, index) => (
					<div key={index} className={styles.item}>
						<div className={styles.button}>
							{item.istextfield && openIndex === index ? (
								<div className={styles.inputWrapper} onClick={(e) => e.stopPropagation()}>
									<input
										type="text"
										placeholder="Search..."
										value={searchTexts[index] ?? ""}
										onChange={(e) => {
											const newValue = e.target.value;
											setSearchTexts((prev) => ({
												...prev,
												[index]: newValue,
											}));

											const filteredList = item.options.filter((opt) =>
												opt.switch_type.toLowerCase().includes(newValue.toLowerCase())
											);
											item.setFunction(filteredList);
										}}
										className={styles.inputField}
									/>

									<img
										src={Cancel}
										onClick={(e) => {
											e.stopPropagation();
											const newValue = "";
											setSearchTexts((prev) => ({
												...prev,
												[index]: newValue,
											}));

											const filteredList = item.options.filter((opt) =>
												opt.switch_type.toLowerCase().includes(newValue.toLowerCase())
											);
											item.setFunction(filteredList);
										}}
										className={`${styles.icon} ${styles.cancel}`}
										alt="Clear"
									/>
								</div>
							) : (
								<span>{item.title}</span>
							)}

							<span
								onClick={(e) => {
									e.stopPropagation();
									toggleItem(index);
								}}
							>
								{openIndex === index ? <UpArrowSvg /> : <DownArrowSvg />}
							</span>
						</div>

						<div
							ref={(el) => (contentRefs.current[index] = el)}
							className={`${styles.contentWrapper} ${openIndex === index ? styles.open : ""}`}
							style={{
								maxHeight: "0px",
								overflow: "hidden",
								transition: "max-height 0.3s ease-out",
							}}
						>
							<div className={styles.content}>
								{React.cloneElement(item.component, {
									closeAccordion: () => setOpenIndex(null),
								})}
							</div>
						</div>
					</div>
				))}
		</div>
	);
};

export default Accordian_Component;
