import React, { useEffect, useState } from "react";
import styles from "../styles/ExpandableContainer.module.css";
import { BiSolidDownArrow, BiSolidUpArrow } from "react-icons/bi/index.js";
import { RiArrowDropDownFill, RiArrowDropUpFill } from "react-icons/ri/index.js";

const ExpandableContainer = ({
	data,
	// setSelectedValue,
	breadCrumbField,
	isBCFieldSelected,
	setBCFieldSelected,
	setBreadCrumbField,
	setGrowScreen,
	fields,
	setShowSearch,
	totalPages,
	currentPage,
	fetchdata,
	setSelectedId,
	selectedId,
	setLoading,
}) => {
	const [isOpen, setIsOpen] = useState(true);

	useEffect(() => {
		setGrowScreen(isOpen);
	}, [isOpen]);

	const [clickedIndices, setClickedIndices] = useState([]);

	const handleClick = (index) => {
		setClickedIndices((prev) => [index]);
	};

	let activeDotIndex = 0;
	console.log("breadcriumbs", breadCrumbField, selectedId);
	return (
		<div className={`${styles.boxWrapper} ${isOpen ? styles.open : styles.closed}`}>
			<div className={styles.box}>
				<div className={styles.content}>
					{data.length ? (
						data.map((item, index) => (
							<div
								key={index}
								className={`${styles.button} ${clickedIndices.includes(index) ? styles.clicked : ""}`}
								onClick={() => {
									setSelectedId(item._id);
									handleClick(index);

									if (breadCrumbField.length !== fields.length) {
										setLoading(true);
										setBreadCrumbField((prev) => {
											let updatedBreadCrumbs;
											console.error("prev..............", prev, fields);
											if (prev.length === 1 && prev[0].value === fields[0].value) {
												updatedBreadCrumbs = [item];
											} else {
												updatedBreadCrumbs = [...prev, item];
											}

											localStorage.setItem("BreadCrumbs", JSON.stringify(updatedBreadCrumbs));
											return updatedBreadCrumbs;
										});
									}
								}}
							>
								{item?.value}
							</div>
						))
					) : (
						<div
							style={{
								width: "100%",
								height: "100%",
								color: "white",
								display: "flex",
								justifyContent: "center",
								alignItems: "center",
							}}
						>
							No data Found
						</div>
					)}
				</div>

				{data.length > 0 && totalPages > 1 && (
					<div className={styles.pagination}>
						{currentPage !== 1 && (
							<BiSolidUpArrow
								onClick={() => {
									fetchdata(selectedId, currentPage - 1);
								}}
								disabled={currentPage === 0}
								style={{ cursor: breadCrumbField.length !== fields.length ? "pointer" : "default" }}
								color="rgba(255,255,255,0.7)"
							/>
						)}

						<div
							style={{
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								gap: "6px",
								margin: "10px 0",
							}}
						>
							{Array.from({ length: totalPages }).map((_, index) => (
								<span
									key={index}
									style={{
										width: activeDotIndex === index ? 8 : 5,
										height: activeDotIndex === index ? 8 : 5,
										borderRadius: "50%",
										backgroundColor:
											activeDotIndex === index ? "rgba(101, 99, 99, 0.7)" : "rgba(255,255,255,0.7)",
										display: "inline-block",
										transition: "width 0.3s, height 0.3s, background-color 0.3s",
									}}
								/>
							))}
						</div>

						{currentPage !== totalPages && (
							<BiSolidDownArrow
								onClick={() => {
									fetchdata(selectedId, currentPage + 1);
								}}
								disabled={currentPage === totalPages - 1}
								color="rgba(255,255,255,0.7)"
								style={{ cursor: "pointer" }}
							/>
						)}
					</div>
				)}
			</div>
			<div
				className={styles.cornerToggle}
				onClick={() => {
					setIsOpen(!isOpen);
					setShowSearch(!isOpen);
				}}
			>
				{isOpen ? <RiArrowDropDownFill /> : <RiArrowDropUpFill />}
			</div>
		</div>
	);
};

export default ExpandableContainer;
