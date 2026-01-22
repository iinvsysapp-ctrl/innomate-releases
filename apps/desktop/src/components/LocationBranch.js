import React, { useState } from "react";
import styles from "../styles/LocationBranch.module.css";
import ReactCountryFlag from "react-country-flag";
import toast from "react-hot-toast";
var countryList = [
	{ name: "India", code: "IN" },
	{ name: "United States", code: "US" },
	{ name: "Germany", code: "DE" },
	{ name: "France", code: "FR" },
];

var branchList = ["perungalathur", "Cuddalore", "Chennai"];
const LocationBranch = () => {
	const [remove, SetIsRemove] = useState(false);
	const [isEditing, setIsEditing] = useState(false);
	const [branch, setBranch] = useState(branchList);
	const [selectedCountryCode, setSelectedCountryCode] = useState(null);
	const [showButton, setShowButton] = useState(false);

	const [removeBranchName, setRemoveBranchName] = useState(null);

	const removeBranch = (val) => {
		console.log(val, "Removing this country");
		setRemoveBranchName(val);
		setIsEditing(false);
	};
	const CustomOption = ({ data }) => {
		return (
			<div
				onClick={() => {
					SetIsRemove(true);
					setShowButton(true);
					removeBranch(data);
					setSelectedCountryCode(data);
				}}
				style={{
					display: "flex",
					alignItems: "center",
					cursor: "pointer",
					padding: "6px 10px",
					width: "100%",
					backgroundColor: selectedCountryCode === data ? "#444" : "transparent",
				}}
			>
				<ReactCountryFlag
					countryCode={data.code}
					svg
					style={{ width: "20px", height: "15px", marginRight: "10px" }}
				/>
				<span style={{ color: "white" }}>{data.name}</span>
			</div>
		);
	};
	return (
		<div className={styles.full}>
			<div className={styles.selectDropOuter}>
				<div className={styles.selectedCountry}>
					<p>Selected Countries</p>
					{countryList.length > 0 && (
						<div className={styles.selectedlist}>
							{countryList.map((data) => (
								<CustomOption key={data.code} data={data} />
							))}
						</div>
					)}
				</div>
				<div className={styles.branchOuter}>
					<div className={styles.selectedBRanch}>
						<p>Selected Branches</p>

						{branch.length > 0 && (
							<div className={styles.selectedlist}>
								{branch.map((data, index) => (
									<div
										id={index}
										onClick={() => {
											SetIsRemove(true);
											setShowButton(true);
											removeBranch(data);
											setSelectedCountryCode(index);
										}}
										style={{
											display: "flex",
											alignItems: "center",
											cursor: "pointer",
											padding: "6px 10px",
											width: "100%",
											backgroundColor: selectedCountryCode === index ? "#444" : "transparent",
										}}
									>
										<span style={{ color: "white" }}>{data}</span>
									</div>
								))}
							</div>
						)}
					</div>
				</div>
			</div>
			<div className={styles.addBranch}>
				<input></input>
			</div>
			{showButton && (
				<div className={styles.bottomButtons}>
					<button
						className={styles.but}
						onClick={() => {
							setShowButton(false);
							// setBranch(branchList);
						}}
					>
						Cancel
					</button>

					<button
						className={styles.but}
						onClick={() => {
							toast.dismiss();

							if (!remove) {
								toast.success("Countries added successfully!");
							} else {
								console.log("removeBranchName.....", removeBranchName);
								setBranch((prev) => prev.filter((branch) => branch !== removeBranchName));
								SetIsRemove(false);
								setShowButton(false);
								toast.success("Country removed successfully!");
							}
							branchList = branch;
						}}
					>
						{remove ? "Remove" : "Save"}
					</button>
				</div>
			)}{" "}
		</div>
	);
};

export default LocationBranch;
