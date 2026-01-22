import { colors, styled } from "@mui/material";
import React from "react";
import { MdOutlineArrowBackIos, MdOutlineArrowForwardIos } from "react-icons/md/index.js";
import styles from "../styles/HomeScreen.module.css";

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
	const pagesToShow = 3;

	const getPages = () => {
		let pages = [];

		if (totalPages <= pagesToShow + 1) {
			for (let i = 1; i <= totalPages; i++) pages.push(i);
		} else {
			if (currentPage <= totalPages - pagesToShow) {
				pages = [currentPage, currentPage + 1, currentPage + 2];
			} else {
				pages = [];
				for (let i = totalPages - pagesToShow + 1; i < totalPages; i++) {
					pages.push(i);
				}
			}

			if (pages[0] > 2) {
				pages = [1, "...", ...pages];
			} else if (pages[0] === 2) {
				pages = [1, ...pages];
			}

			if (pages[pages.length - 1] !== totalPages) {
				pages.push(totalPages);
			}
		}

		return pages;
	};

	const pages = getPages();

	return (
		<div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
			{/* Previous Button */}
			{currentPage > 1 && (
				<div
					onClick={() => onPageChange(currentPage - 1)}
					className={styles.paginatedArrow}
					style={{ backgroundColor: "transparent", cursor: "pointer" }}
				>
					<MdOutlineArrowBackIos size={25} />
				</div>
			)}

			{/* Page Numbers */}
			{pages.map((page, index) =>
				page === "..." ? (
					<span key={index} style={{ color: "white" }}>
						...
					</span>
				) : (
					<button
						key={page}
						onClick={() => onPageChange(page)}
						style={{
							width: "35px",
							height: "35px",
							borderRadius: "50%",
							border: "none",
							backgroundColor: currentPage === page ? "rgba(79, 81, 84, 0.3)" : "transparent",
							color: "#fff",
							cursor: "pointer",
							fontWeight: currentPage === page ? "bold" : "normal",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							transition: "all 0.2s ease",
						}}
					>
						{page}
					</button>
				)
			)}

			{/* Next Button */}
			{currentPage < totalPages && (
				<div
					onClick={() => onPageChange(currentPage + 1)}
					style={{ backgroundColor: "transparent", cursor: "pointer" }}
					className={styles.paginatedArrow}
				>
					<MdOutlineArrowForwardIos size={25} />
				</div>
			)}
		</div>
	);
};

export default Pagination;
