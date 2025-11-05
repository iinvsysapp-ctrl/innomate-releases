import React from "react";

export default function Button({ children, onClick }) {
	return (
		<button onClick={onClick} style={{ padding: "10px 20px" }}>
			{children}
		</button>
	);
}
