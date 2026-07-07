import { elementProps } from "@packages/shared";

const GOLD = "#C9A96E";
const GRAY = "#6a6a6a";

function WifiO({ theme, color = GRAY, gold = GOLD }) {
	const cx = 171.956;
	const cy = 171.951;

	return (
		<span
			style={{
				display: "inline-flex",
				alignItems: "center",
				justifyContent: "center",
				width: "0.85em",
				height: "1em",
				position: "relative",
				verticalAlign: "middle",
			}}
		>
			<svg
				viewBox="0 0 343.912 343.912"
				width="0.75em"
				height="0.75em"
				xmlns="http://www.w3.org/2000/svg"
				style={{ overflow: "visible" }}
			>
				<g transform={`rotate(90, ${cx}, ${cy})`}>
					{/* Center dot — GOLD */}
					<circle cx={cx} cy={cy} r="22.703" fill={theme ? theme.colors.primaryBrand : gold} />

					{/* Outer right */}
					<path
						fill={theme ? theme.colors.textSecondary : color}
						d="M284.659,297.223c-3.22,0-6.44-1.235-8.893-3.688c-4.906-4.911-4.906-12.869,0-17.78
            c27.728-27.712,42.996-64.578,42.996-103.799S303.5,95.864,275.766,68.146c-4.906-4.911-4.906-12.874,0-17.786
            c4.911-4.895,12.88-4.895,17.791-0.005c32.466,32.482,50.366,75.663,50.355,121.601
            c-0.005,45.949-17.889,89.125-50.355,121.585C291.104,295.989,287.879,297.223,284.659,297.223z"
					/>

					{/* Outer left */}
					<path
						fill={theme ? theme.colors.textSecondary : color}
						d="M59.259,297.223c-3.22,0-6.44-1.235-8.893-3.677C17.884,261.075,0,217.889,0,171.951
            c0-45.933,17.895-89.114,50.366-121.596c4.911-4.884,12.863-4.884,17.78,0c4.911,4.911,4.911,12.885,0,17.791
            C40.418,95.864,25.161,132.73,25.161,171.945s15.262,76.092,42.985,103.81c4.911,4.911,4.911,12.874,0,17.78
            C65.688,295.989,62.473,297.223,59.259,297.223z"
					/>

					{/* Mid right */}
					<path
						fill={theme ? theme.colors.textSecondary : color}
						d="M247.102,259.661c-3.22,0-6.44-1.224-8.893-3.671c-4.911-4.911-4.911-12.88,0-17.786
            c36.523-36.529,36.523-95.972,0-132.506c-4.911-4.901-4.911-12.863,0-17.775c4.917-4.895,12.874-4.895,17.78,0.005
            c46.335,46.33,46.335,121.721,0,168.056C253.526,258.437,250.322,259.661,247.102,259.661z"
					/>

					{/* Mid left */}
					<path
						fill={theme ? theme.colors.textSecondary : color}
						d="M96.821,259.65c-3.22,0-6.44-1.224-8.893-3.671c-22.442-22.447-34.799-52.291-34.799-84.028
            s12.358-61.581,34.799-84.012c4.917-4.895,12.874-4.895,17.791,0.005c4.906,4.911,4.906,12.874,0,17.786
            c-17.704,17.677-27.451,41.206-27.451,66.221c0,25.036,9.747,48.549,27.451,66.237
            c4.906,4.911,4.906,12.885,0,17.78C103.255,258.427,100.041,259.65,96.821,259.65z"
					/>

					{/* Inner right */}
					<path
						fill={theme ? theme.colors.textSecondary : color}
						d="M209.535,222.105c-3.22,0-6.44-1.224-8.893-3.677c-4.906-4.911-4.906-12.869,0-17.78
            c15.806-15.822,15.806-41.56,0-57.377c-4.906-4.911-4.906-12.874,0-17.786c4.911-4.911,12.88-4.884,17.791,0.016
            c25.591,25.607,25.591,67.298,0,92.916C215.98,220.87,212.754,222.105,209.535,222.105z"
					/>

					{/* Inner left */}
					<path
						fill={theme ? theme.colors.textSecondary : color}
						d="M134.399,222.105c-3.225,0-6.445-1.235-8.898-3.688c-25.607-25.629-25.607-67.308,0-92.932
            c4.911-4.884,12.869-4.884,17.786,0c4.906,4.911,4.906,12.885,0,17.791c-15.817,15.806-15.817,41.544,0.005,57.366
            c4.901,4.911,4.895,12.869-0.016,17.78C140.828,220.875,137.608,222.105,134.399,222.105z"
					/>
				</g>
			</svg>
		</span>
	);
}

const InnomateLogo = ({
	color = GRAY, // text + wifi arc color
	gold = GOLD, // dot + wifi center color
	fontSize = "clamp(1.6rem, 6.5vw, 2.5rem)",
	theme, // responsive by default
}) => {
	return (
		<div
			{...elementProps("InnomateLogo_Container")}
			style={{
				position: "relative",
				display: "inline-flex",
				flexDirection: "column",
				alignItems: "center",
				fontWeight: 900,
				fontFamily: "'Nunito', 'Helvetica Neue', Arial, sans-serif",
			}}
		>
			{/* Gold dot above ı — absolutely positioned */}
			<div
				style={{
					position: "absolute",
					fontSize, // inherits same scale as text
					top: "0.08em",
					left: "0.05em",
					width: "0.18em",
					height: "0.18em",
					borderRadius: "50%",
					background: theme ? theme.colors.primaryBrand : gold,
					zIndex: 10,
				}}
			/>

			{/* Logo text row */}
			<div
				style={{
					display: "flex",
					alignItems: "center",
					fontSize,
					fontWeight: 600,
					lineHeight: 1,
					color: theme ? theme.colors.textSecondary : color,
					letterSpacing: "-0.01em",
					userSelect: "none",
				}}
			>
				<span>ı</span>
				<span>n</span>
				<span>n</span>
				<WifiO theme={theme} />
				<span>m</span>
				<span>a</span>
				<span>t</span>
				<span>e</span>
			</div>
		</div>
	);
};

export default InnomateLogo;
