import * as React from "react";
const InventorIcon = (props) => (
	<svg xmlns="http://www.w3.org/2000/svg" width={31} height={31} fill="none" {...props}>
		<path
			fill="#FFF5E3"
			d="M0 15.5C0 6.94 6.94 0 15.5 0 24.06 0 31 6.94 31 15.5 31 24.06 24.06 31 15.5 31 6.94 31 0 24.06 0 15.5Z"
		/>
		<g
			stroke="#C9A35F"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={1.8}
			clipPath="url(#a)"
		>
			<path d="M7.589 11.735v10.258c0 .755.545 1.368 1.217 1.368h13.388c.672 0 1.217-.613 1.217-1.368V11.735c0-.755-.545-1.368-1.217-1.368H8.806c-.672 0-1.217.612-1.217 1.368Z" />
			<path d="M9.416 10.368V7.633h3.651v2.735M17.934 10.368V7.633h3.65v2.735M16.109 13.102l-2.434 3.419h3.651l-2.434 4.103" />
		</g>
		<defs>
			<clipPath id="a">
				<path fill="#fff" d="M7 7h17v17H7z" />
			</clipPath>
		</defs>
	</svg>
);
export default InventorIcon;
