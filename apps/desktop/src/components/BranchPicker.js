import Select from "react-select";
import React from "react";
import { FaChevronRight } from "react-icons/fa/index.js";
import "../index.css";

const options = [
	{ label: "PondicherrydvdVS DVVVVVVVVVVVVVVV ", value: "pondicherry" },
	{ label: "Villupuram", value: "villupuram" },
	{ label: "Villupuram", value: "villupuram" },
	{ label: "Villupuram", value: "villupuram" },
	{ label: "Villupuram", value: "villupuram" },
	{ label: "Villupuram", value: "villupuram" },
	{ label: "Villupuram", value: "villupuram" },
];

const customStyles = {
	control: (base, state) => ({
		...base,
		height: "40px",
		width: "60%",
		borderRadius: "6px",
		backgroundColor: "rgba(48, 48, 48, 1)",
		display: "flex",
		alignItems: "center",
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
		marginTop: "4px",
		borderRadius: "6px",
		padding: "10px 10px 10px 10px",
		boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
		// width: "60%",
		backgroundColor: "rgba(48, 48, 48, 1)",
		// maxHeight: "100px",
	}),
	menuList: (base) => ({
		...base,
		maxHeight: "25%", // ✅ Add scroll limit here
		overflowY: "auto", // ✅ Scroll only this element
		width: "100%",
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

const customOption = (props) => {
	const { data, innerRef, innerProps } = props;
	return (
		<div
			ref={innerRef}
			{...innerProps}
			title={data.label} // 👈 tooltip on option too
			style={{
				width: "100%",
				height: "100%",
				backgroundColor: "rgba(48, 48, 48, 1)",
				color: "#fff",
				padding: "10px 14px",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				cursor: "pointer",
			}}
		>
			<span>{data.label}</span>
		</div>
	);
};

const customSingleValue = ({ data, selectProps }) => {
	const { menuIsOpen } = selectProps;
	return (
		<div
			title={data.label}
			style={{
				display: "flex",
				alignItems: "center",
				color: menuIsOpen ? "rgba(106, 106, 106, 0.97)" : "#fff", // 🔥 Red when open, white when closed
				transition: "color 0.3s ease",
			}}
		>
			<span>{truncateLabel(data.label)}</span>
		</div>
	);
};

const truncateLabel = (label, maxLength = 15) =>
	label.length > maxLength ? `${label.slice(0, maxLength)}...` : label;

const BranchPicker = ({ selectedBranch, setSelectedBranch }) => {
	return (
		<div style={{ width: 300 }}>
			<Select
				classNamePrefix="custom-select"
				options={options}
				value={selectedBranch}
				onChange={setSelectedBranch}
				components={{ Option: customOption, SingleValue: customSingleValue, DropdownIndicator }}
				issearchable={false}
				styles={customStyles}
			/>
		</div>
	);
};

export default BranchPicker;
