import Svg, { Path } from "react-native-svg";
const DeleteIcon = ({ width = 12, height = 17, color = "#FF6B6B" }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 12 17"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M9.42857 5.66667V15.1111H2.57143V5.66667H9.42857ZM8.14286 0H3.85714L3 0.944444H0V2.83333H12V0.944444H9L8.14286 0ZM11.1429 3.77778H0.857143V15.1111C0.857143 16.15 1.62857 17 2.57143 17H9.42857C10.3714 17 11.1429 16.15 11.1429 15.1111V3.77778Z"
			fill={color}
		/>
	</Svg>
);
export default DeleteIcon;
