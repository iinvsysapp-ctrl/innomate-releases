import { useEffect, useState } from "react";
import "../styles/Dropdown.css";

const Dropdown = ({ fetchFunction, params, value, setValue }) => {
	const [isOpen, setIsOpen] = useState(false);
	const [options, setOptions] = useState([]);
	const [selected, setSelected] = useState(null);
	console.log("paramssssssssssssss", params);
	useEffect(() => {
		const fetchData = async () => {
			const data = await fetchFunction(params.userId, params.field, params.id);
			console.log("dataaaaaa", data); // ✅ actual array
			setOptions(data); // for dropdown
		};

		if (params?.id) fetchData();
	}, [params]);

	const toggleDropdown = () => {
		console.log("Toggling dropdown", isOpen);
		setIsOpen((prev) => !prev);
	};

	const handleSelect = (item) => {
		console.log("selected,,,,,,", item);
		setSelected(item);
		setValue(item);
		setIsOpen(false);
	};

	return (
		<div style={{ position: "relative", width: "200px", color: "white" }}>
			<div
				style={{
					border: "1px solid black",
					padding: "10px",
					cursor: "pointer",
					backgroundColor: "rgba(48, 48, 48, 1)",
					display: "flex",
					flexDirection: "row",
					justifyContent: "space-between",
					alignItems: "center",
					borderRadius: "10px",
				}}
				onClick={toggleDropdown}
			>
				{selected ? selected.value : "Select Option"}
				<span className={`arrow ${isOpen ? "open" : ""}`}></span>
			</div>

			{isOpen && (
				<div
					style={{
						position: "absolute",
						top: "105%",
						left: 0,
						right: 0,

						// border: "1px solid white",
						borderRadius: "10px",
						backgroundColor: "rgb(121, 119, 119)",
						zIndex: 1000,
					}}
				>
					{options.map((item) => (
						<div
							key={item._id}
							style={{
								padding: "10px",
								cursor: "pointer",
								// borderBottom: "1px solid #ddd",
							}}
							className="dropdown-item"
							onClick={() => handleSelect(item)}
						>
							{item.value}
						</div>
					))}
					{options.length === 0 && (
						<div
							style={{
								padding: "10px",
								cursor: "pointer",
								// borderBottom: "1px solid #ddd",
							}}
							className="dropdown-item"
							// onClick={() => handleSelect(item)}
						>
							No Data Found
						</div>
					)}
				</div>
			)}
		</div>
	);
};

export default Dropdown;
