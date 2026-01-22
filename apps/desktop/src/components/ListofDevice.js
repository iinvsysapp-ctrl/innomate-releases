import React, { useState } from "react";

const ListHover = ({ items }) => {
	const [showPopup, setShowPopup] = useState(false);

	const firstItem = items[0];
	const remainingItems = items.length > 1 ? items?.slice(1) : [];

	console.log("remaining itemsssssssss", remainingItems, firstItem, items);

	return (
		<div
			style={{
				width: "90%",
				height: "100%",
				display: "flex",
				justifyContent: "space-between",
				flexDirection: "column",
			}}
		>
			<p
				style={{
					margin: "0px",
					fontSize: "14px",
					fontWeight: "700",
				}}
			>
				Selected Devices
			</p>
			<div
				style={{
					border: "2px solid rgba(152, 152, 152, 0.3)",
					padding: "10px",
					borderRadius: "8px",
					background: "transparent",
				}}
			>
				<div>{firstItem?.value}</div>
			</div>

			{remainingItems?.length > 0 && (
				<div
					style={{
						color: "blue",
						cursor: "pointer",
						position: "relative",
						display: "flex",
						justifyContent: "end",
					}}
					onMouseEnter={() => setShowPopup(true)}
					onMouseLeave={() => setShowPopup(false)}
				>
					<p style={{ textDecoration: "underline", color: "white", margin: "0px" }}>
						+{remainingItems?.length} more
					</p>
					{showPopup && (
						<div
							style={{
								position: "absolute",
								bottom: "270%",
								width: "100%",
								maxHeight: "300px",
								overflowY: "auto",
								left: 0,
								background: "#fff",
								border: "1px solid #ccc",
								padding: "10px",
								borderRadius: "8px",
								backgroundColor: "rgba(0, 0, 0, 1)",
								boxShadow: "0px 2px 8px rgba(0,0,0,0.2)",
								marginBottom: "8px",
								zIndex: 10,
								fontWeight: "500",
								color: "white",
								fontSize: "16px",
							}}
						>
							{remainingItems?.map((item, index) => (
								<div key={index} style={{ padding: "3%" }}>
									{item?.value}
								</div>
							))}
						</div>
					)}
				</div>
			)}
		</div>
	);
};

export default ListHover;
