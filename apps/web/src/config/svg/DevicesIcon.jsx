import * as React from "react";
const DeviceIcon = (props) => (
	<svg
		width={18}
		height={18}
		viewBox="0 0 18 18"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		{...props}
	>
		<g clipPath="url(#clip0_93_6708)">
			<path
				d="M13.5 3H4.5C3.67157 3 3 3.67157 3 4.5V13.5C3 14.3284 3.67157 15 4.5 15H13.5C14.3284 15 15 14.3284 15 13.5V4.5C15 3.67157 14.3284 3 13.5 3Z"
				stroke={props.color || "#6B6B6B"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M10.5 6.75H7.5C7.08579 6.75 6.75 7.08579 6.75 7.5V10.5C6.75 10.9142 7.08579 11.25 7.5 11.25H10.5C10.9142 11.25 11.25 10.9142 11.25 10.5V7.5C11.25 7.08579 10.9142 6.75 10.5 6.75Z"
				stroke={props.color || "#6B6B6B"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M11.25 1.5V3"
				stroke={props.color || "#6B6B6B"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M11.25 15V16.5"
				stroke={props.color || "#6B6B6B"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M1.5 11.25H3"
				stroke={props.color || "#6B6B6B"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M1.5 6.75H3"
				stroke={props.color || "#6B6B6B"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M15 11.25H16.5"
				stroke={props.color || "#6B6B6B"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M15 6.75H16.5"
				stroke={props.color || "#6B6B6B"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M6.75 1.5V3"
				stroke={props.color || "#6B6B6B"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M6.75 15V16.5"
				stroke={props.color || "#6B6B6B"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</g>
		<defs>
			<clipPath id="clip0_93_6708">
				<rect width={18} height={18} fill={props.color || "#6B6B6B"} />
			</clipPath>
		</defs>
	</svg>
);
export default DeviceIcon;
