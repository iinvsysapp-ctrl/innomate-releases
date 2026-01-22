import React from "react";
import deleteIcon from "../assets/svg/deletePopupIcon.svg";

const DeletePopup = ({ deviceCount, subField, ondelete, onclose }) => {
	console.log("device count", deviceCount);
	return (
		<div style={styles.overlay}>
			<div style={styles.popup}>
				<img src={deleteIcon} />
				<p style={{ color: "white", marginTop: "30px", fontWeight: "500", fontSize: "18px" }}>
					Are you sure you want to delete this group? It is currently linked to{" "}
					<span style={{ color: "rgba(7, 67, 230, 1)", fontWeight: "7az00", fontSize: "18px" }}>
						{deviceCount}
						{deviceCount > 1 ? " devices" : " device"}
					</span>
					{subField > 0
						? ", and deleting it will remove the sub groups from all associated devices."
						: "."}
				</p>
				<div style={styles.buttonGroup}>
					<button
						style={{
							border: "1px solid rgba(7, 67, 230, 1)",
							borderRadius: "4px",
							width: "40%",
							padding: "10px",
							backgroundColor: "rgba(31, 31, 33, 0.64)",
							color: "white",
							fontWeight: "600",
							fontSize: "12px",
						}}
						onClick={onclose}
					>
						CANCEL
					</button>
					<button
						style={{
							border: "none",
							width: "40%",
							borderRadius: "4px",
							padding: "10px",
							backgroundColor: "rgba(7, 67, 230, 1)",
							color: "white",
							fontWeight: "600",
							fontSize: "12px",
						}}
						onClick={ondelete}
					>
						DELETE
					</button>
				</div>
			</div>
		</div>
	);
};

const styles = {
	overlay: {
		position: "fixed",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: "rgba(0,0,0,0.5)",
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		zIndex: 1000,
	},
	popup: {
		background: "rgba(31, 31, 33, 0.64)",
		padding: "20px",
		borderRadius: "10px",
		width: "50%",
		paddingTop: "4%",
		paddingBottom: "4%",
		position: "relative",
		display: "flex",
		justifyContent: "start",
		flexDirection: "column",
		alignItems: "center",
	},
	buttonGroup: {
		marginTop: "4%",
		color: "white",
		width: "40%",
		height: "10%",
		// backgroundColor: "red",
		display: "flex",
		justifyContent: "space-around",

		cursor: "pointer",
	},
};

export default DeletePopup;
