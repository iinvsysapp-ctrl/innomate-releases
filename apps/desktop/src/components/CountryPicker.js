import React, { useState } from "react";
import Select from "react-select";
import { FaChevronRight } from "react-icons/fa/index.js";
import ReactCountryFlag from "react-country-flag";

// Country list with name & ISO code
const countryList = [
	{ name: "India", code: "IN" },
	{ name: "United States", code: "US" },
	{ name: "Germany", code: "DE" },
	{ name: "France", code: "FR" },
];

// Map into react-select format
const options = countryList.map((country) => ({
	value: country.code,
	label: country.name,
	code: country.code,
}));

const customSingleValue = ({ data }) => (
	<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
		<ReactCountryFlag
			countryCode={data.code}
			svg
			tyle={{ width: "10px", height: "10px", marginRight: "10px" }}
		/>
		<span>{data.label}</span>
	</div>
);

const customOption = (props) => {
	const { data, innerRef, innerProps } = props;
	return (
		<div
			ref={innerRef}
			{...innerProps}
			style={{ display: "flex", alignItems: "center", cursor: "pointer" }}
		>
			<ReactCountryFlag
				countryCode={data.code}
				svg
				style={{ width: "10px", height: "10px", marginRight: "10px" }}
			/>
			<span>{data.label}</span>
		</div>
	);
};
const customStyles = {
	control: (base, state) => ({
		...base,
		minHeight: "100%",
		height: "100%",
		width: "60%",
		borderRadius: "6px",
		backgroundColor: "rgba(48, 48, 48, 1)",
		display: "flex",
		alignItems: "center",
		color: "white",
		color: "white",
		border: "1px solid white",
		"&:hover": {
			border: "1px solid white", // optional hover style
		},
		boxShadow: "white",
	}),
	indicatorSeparator: () => ({
		display: "none",
	}),
	valueContainer: (base) => ({
		...base,
		padding: "4px 8px",
		display: "flex",
		alignItems: "center",
	}),
	singleValue: (base) => ({
		...base,
		display: "flex",
		alignItems: "center",
		margin: 0,
	}),
	// input: (base) => ({
	// 	...base,
	// 	margin: 0,
	// 	padding: 0,
	// }),
	// indicatorsContainer: (base) => ({
	// 	...base,
	// 	height: "100%",
	// 	// backgroundColor: "red",
	// }),
	dropdownIndicator: (base) => ({
		...base,
		padding: "4px",
	}),
	placeholder: (base) => ({
		...base,
		margin: 0,
		display: "flex",
		alignItems: "center",
	}),
	menu: (base) => ({
		...base,
		width: "60%",
		marginTop: "4px",
		borderRadius: "6px",
		padding: "10px 10px 10px 10px",
		boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
		zIndex: 9999,
	}),
};

const DropdownIndicator = (props) => {
	const { menuIsOpen } = props.selectProps;
	return (
		<>
			<FaChevronRight
				size={14}
				style={{
					transition: "transform 0.2s ease",
					marginRight: "7px",
					transform: menuIsOpen ? "rotate(90deg)" : "rotate(0deg)", // 👈 rotate right → down
				}}
			/>
		</>
	);
};

const CountryPicker = ({ selectedCountry, setSelectedCountry }) => {
	console.log("selectedCountry", selectedCountry);
	return (
		<div style={{ width: 300 }}>
			<Select
				options={options}
				value={selectedCountry}
				onChange={setSelectedCountry}
				components={{ Option: customOption, SingleValue: customSingleValue, DropdownIndicator }}
				placeholder="Choose a country..."
				isSearchable={false}
				styles={customStyles}
			/>
		</div>
	);
};

export default CountryPicker;
