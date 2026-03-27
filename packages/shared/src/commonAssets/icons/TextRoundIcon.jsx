const TextRoundIcon = ({ text = "A1", ...props }) => (
	<svg
		width={40}
		height={40}
		viewBox="0 0 40 40"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		{...props}
	>
		<path
			d="M0 19.74C0 8.8379 8.8379 0 19.74 0C30.6421 0 39.48 8.8379 39.48 19.74C39.48 30.6421 30.6421 39.48 19.74 39.48C8.8379 39.48 0 30.6421 0 19.74Z"
			fill="#C9A35F"
		/>
		<text
			x="50%"
			y="50%"
			dominantBaseline="middle"
			textAnchor="middle"
			fill="white"
			fontSize="14"
			fontWeight="bold"
			style={{ textTransform: "uppercase" }}
			// fontFamily="sans-serif"
		>
			{text}
		</text>
	</svg>
);

export default TextRoundIcon;
