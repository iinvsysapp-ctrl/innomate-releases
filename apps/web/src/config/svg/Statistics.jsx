import * as React from "react";
const StatisticsIcon = (props) => (
	<svg
		width={18}
		height={18}
		viewBox="0 0 18 18"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		{...props}
	>
		<path
			d="M1.3772 8.18384L16.0974 1.74716"
			stroke={props.color || "#797979"}
			strokeWidth={1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<path
			d="M13.3458 0.750214L16.0978 1.7471L15.0738 4.39315"
			stroke={props.color || "#797979"}
			strokeWidth={1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<path
			d="M16.75 16.749H13.55V8.13395C13.55 7.97074 13.6174 7.81422 13.7374 7.69882C13.8574 7.58342 14.0202 7.51859 14.19 7.51859H16.11C16.2797 7.51859 16.4425 7.58342 16.5626 7.69882C16.6825 7.81422 16.75 7.97074 16.75 8.13395V16.749Z"
			stroke={props.color || "#797979"}
			strokeWidth={1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<path
			d="M10.3507 16.7496H7.1507V9.98063C7.1507 9.81742 7.21813 9.6609 7.33815 9.5455C7.45817 9.4301 7.62096 9.36526 7.7907 9.36526H9.71073C9.88047 9.36526 10.0433 9.4301 10.1633 9.5455C10.2833 9.6609 10.3507 9.81742 10.3507 9.98063V16.7496Z"
			stroke={props.color || "#797979"}
			strokeWidth={1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<path
			d="M3.95004 16.7502H0.75V11.8273C0.75 11.6641 0.81743 11.5076 0.937455 11.3922C1.05748 11.2768 1.22027 11.212 1.39001 11.212H3.31003C3.47978 11.212 3.64257 11.2768 3.76258 11.3922C3.88261 11.5076 3.95004 11.6641 3.95004 11.8273V16.7502Z"
			stroke={props.color || "#797979"}
			strokeWidth={1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
export default StatisticsIcon;
