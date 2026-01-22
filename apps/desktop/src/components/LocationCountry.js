import React, { useEffect, useState } from "react";
import styles from "../styles/LocationSettings.module.css";
import { CountrySelect } from "react-country-state-city";
import Select from "react-select";
import { FaChevronRight } from "react-icons/fa/index.js";
import ReactCountryFlag from "react-country-flag";
import toast from "react-hot-toast";

var countryList = [
	{ name: "India", code: "IN" },
	{ name: "United States", code: "US" },
	{ name: "Germany", code: "DE" },
	{ name: "France", code: "FR" },
];

const LocationCountry = () => {
	const [remove, SetIsRemove] = useState(false);
	const [isEditing, setIsEditing] = useState(false);
	const [countries, setCountries] = useState(countryList);
	const [selectedCountryCode, setSelectedCountryCode] = useState(null);
	const [showButton, setShowButton] = useState(false);

	const CustomOption = ({ data }) => {
		return (
			<div
				onClick={() => {
					SetIsRemove(true);
					setShowButton(true);
					removeCountry({
						name: data.label,
						code: data.code,
					});
					setSelectedCountryCode(data.code);
				}}
				style={{
					display: "flex",
					alignItems: "center",
					cursor: "pointer",
					padding: "6px 10px",
					width: "100%",
					backgroundColor: selectedCountryCode === data.code ? "#444" : "transparent",
				}}
			>
				{/* <ReactCountryFlag
					countryCode={data.code}
					svg
					style={{ width: "20px", height: "15px", marginRight: "10px" }}
				/> */}
				<span style={{ color: "white" }}>{data.label}</span>
			</div>
		);
	};

	let removeCountryName = {
		name: "",
		code: "",
	};

	const addCountry = (val) => {
		setShowButton(true);
		console.log(val, "valllllllll");

		const newCountry = {
			name: val.name,
			code: val.iso2,
		};
		setCountries((prev) => [...prev, newCountry]);
		setIsEditing(false);
	};

	const removeCountry = (val) => {
		console.log(val, "Removing this country");
		removeCountryName.name = val.name;
		removeCountryName.code = val.code;

		setIsEditing(false);
	};

	const options = countries.map((country) => ({
		value: country.code,
		label: country.name,
		code: country.code,
	}));
	return (
		<div className={styles.full}>
			<div className={styles.countryList}>
				<div className={styles.selectedCountry}>
					<p>Countries Selected</p>
					{options.length > 0 && (
						<div className={styles.selectedlist}>
							{options.map((data) => (
								<CustomOption key={data.code} data={data} />
							))}
						</div>
					)}
				</div>
				<div className="country-dropdown">
					<div className="select-wrapper">
						<input placeholder="Enter input" style={{ border: "none" }} />
						{/* <CountrySelect
							showFlag={true}
							onChange={addCountry}
							placeHolder="Enter country name"
							style={{
								borderRadius: "5px",
								height: "40px",
								control: (base) => ({
									...base,
									borderRadius: "5px",
									height: "40px",
									width: "100%",
								}),
								menu: (base) => ({
									...base,
									backgroundColor: "#303030",
									color: "white",
									zIndex: 99,
								}),
							}}
						/> */}
					</div>
				</div>
				{/* <div className={styles.container}>
					{isEditing ? (
						<input
							className={styles.inputField}
							autoFocus
							value={value}
							onChange={(e) => setValue(e.target.value)}
							onBlur={() => setIsEditing(false)}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									setIsEditing(false);
									console.log("Value added:", value);
								}
							}}
						/>
					) : (
						<div className={styles.addField} onClick={() => setIsEditing(true)}>
							Add new
						</div>
					)}
				</div> */}
			</div>
			{showButton && (
				<div className={styles.bottomButtons}>
					<button
						className={styles.but}
						onClick={() => {
							setShowButton(false);
							setCountries(countryList);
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
								setCountries((prev) =>
									prev.filter((country) => country.code !== removeCountryName.code)
								);
								SetIsRemove(false);
								setShowButton(false);
								toast.success("Country removed successfully!");
							}
							countryList = countries;
						}}
					>
						{remove ? "Remove" : "Save"}
					</button>
				</div>
			)}
		</div>
	);
};

export default LocationCountry;
