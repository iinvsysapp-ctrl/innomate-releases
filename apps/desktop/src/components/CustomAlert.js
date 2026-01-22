// import React from "react";

// const CustomAlert = ({ title, message, onClose, onConfirm, twoButton = false }) => {
//  return (
//   <div style={styles.overlay}>
//    <div style={styles.alertBox}>
//     <h2 style={styles.title}>{title}</h2>
//     <p style={styles.message}>{message}</p>
//     <div style={styles.buttonContainer}>
//      {twoButton ? (
//       <>
//        <button style={{ ...styles.button, ...styles.cancelButton }} onClick={onClose}>
//         Cancel
//        </button>
//        <button style={styles.button} onClick={onConfirm}>
//         OK
//        </button>
//       </>
//      ) : (
//       <button style={styles.button} onClick={onClose}>
//        Close
//       </button>
//      )}
//     </div>
//    </div>
//   </div>
//  );
// };

// const styles = {
//  overlay: {
//   position: "fixed",
//   top: 0,
//   left: 0,
//   width: "100%",
//   height: "100%",
//   backgroundColor: "rgba(0, 0, 0, 0.5)",
//   display: "flex",
//   justifyContent: "center",
//   alignItems: "center",
//   zIndex: 1000,
//  },
//  alertBox: {
//   backgroundColor: "#fff",
//   borderRadius: "8px",
//   padding: "20px",
//   width: "350px",
//   boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
//   textAlign: "center",
//   height: "180px",
//  },
//  title: {
//   margin: 0,
//   marginBottom: "10px",
//   fontSize: "20px",
//   fontWeight: "bold",
//   fontFamily: "SF Pro Bold",
//  },
//  message: {
//   fontSize: "16px",
//   marginBottom: "20px",
//   //   fontWeight: "bold",
//   fontFamily: "SF Pro Bold",
//  },
//  buttonContainer: {
//   display: "flex",
//   justifyContent: "space-between",
//   gap: "10px",
//  },
//  button: {
//   //   backgroundColor: "#007bff",
//   color: "black",
//   border: "none",
//   padding: "10px 20px",
//   borderRadius: "4px",
//   cursor: "pointer",
//   flex: 1,
//   textAlign: "center",
//   fontFamily: "SF Pro Bold",
//   fontSize: "16px",
//  },
//  cancelButton: {
//   //   backgroundColor: "#dc3545",
//  },
// };

// export default CustomAlert;

import React, { useState } from "react";

const CustomAlert = ({ title, message, onClose, onConfirm, twoButton = false }) => {
	const [loading, setLoading] = useState(false);

	const handleConfirm = () => {
		if (!loading) {
			setLoading(true);
			onConfirm(); // Call the confirm function
			setTimeout(() => {
				setLoading(false);
			}, 5000); // Disable button for 5 seconds
		}
	};

	return (
		<div style={styles.overlay}>
			<div style={styles.alertBox}>
				<h2 style={styles.title}>{title}</h2>
				<p style={styles.message}>{message}</p>
				<div style={styles.buttonContainer}>
					{twoButton ? (
						<>
							<button
								style={{ ...styles.button, ...styles.cancelButton }}
								onClick={onClose}
								disabled={loading}
							>
								CANCEL
							</button>
							<button style={{ ...styles.button }} onClick={handleConfirm} disabled={loading}>
								{loading ? <span className="loader"></span> : "OK"}
							</button>
						</>
					) : (
						<button style={styles.button} onClick={onClose} disabled={loading}>
							Close
						</button>
					)}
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
		width: "100%",
		height: "100%",
		backgroundColor: "rgba(0, 0, 0, 0.5)", // semi-transparent dark overlay
		backdropFilter: "blur(8px)", // <-- this adds the blur effect
		WebkitBackdropFilter: "blur(8px)", // for Safari support
		display: "flex",
		justifyContent: "center",
		alignItems: "center",
		zIndex: 1000,
	},
	alertBox: {
		backgroundColor: "#fff",
		borderRadius: "8px",
		padding: "20px",
		backgroundColor: "rgba(31, 31, 33, 0.64)",
		width: "350px",
		boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
		textAlign: "center",
		height: "180px",
	},
	title: {
		margin: 0,
		marginBottom: "10px",
		fontSize: "20px",
		fontWeight: "bold",
		fontFamily: "SF Pro Bold",
		color: "white",
	},
	message: {
		fontSize: "16px",
		marginBottom: "20px",
		fontFamily: "SF Pro Bold",
		color: "white",
	},
	buttonContainer: {
		display: "flex",
		justifyContent: "space-evenly",
		gap: "10px",
	},
	button: {
		color: "white",
		border: "none",
		padding: "10px 20px",
		borderRadius: "4px",
		cursor: "pointer",
		width: "100px",
		textAlign: "center",
		fontFamily: "SF Pro Bold",
		fontSize: "16px",
		backgroundColor: "rgba(7, 67, 230, 1)",
	},
	cancelButton: {
		backgroundColor: "transparent",
		border: "1px solid rgba(7, 67, 230, 1)",
	},
};

/* Loader CSS */
const loaderStyle = `
  .loader {
    border: 3px solid #f3f3f3; 
    border-top: 3px solid #3498db; 
    border-radius: 50%;
    width: 20px;
    height: 20px;
    animation: spin 1s linear infinite;
    display: inline-block;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

// Add the loader styles dynamically
const styleSheet = document.createElement("style");
styleSheet.type = "text/css";
styleSheet.innerText = loaderStyle;
document.head.appendChild(styleSheet);

export default CustomAlert;
