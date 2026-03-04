import React from "react";

const Button = ({ text, onClick }) => {
	return (
		<button
			className={`flex items-center gap-2 px-5 py-2.5 
	rounded-[36px] text-sm justify-center font-semibold 
	transition-all duration-150 whitespace-nowrap flex-shrink-0
	`}
			style={{
				border: "1.5px solid #c9a84c",
				background: "#c9a84c",
				color: "#fff",
				cursor: "pointer",
			}}
			onClick={onClick}
		>
			{text}
		</button>
	);
};

export default Button;
