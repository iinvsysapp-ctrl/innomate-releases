import * as React from "react";
const Unlinked = (props) => (
	<svg xmlns="http://www.w3.org/2000/svg" width={29} height={35} fill="none" {...props}>
		<style>
			{`
        .blinkingPath {
          animation: blinkOpacity 1.5s infinite;
        }

        @keyframes blinkOpacity {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0;
          }
        }
      `}
		</style>
		<g filter="url(#a)">
			<path
				className="blinkingPath"
				fill="#FEA223"
				d="M10.125 29.167h8.75v2.916h-8.75v-2.916Zm11.53-9.17c1.502-1.76 3.053-3.578 3.053-6.872 0-5.628-4.58-10.208-10.208-10.208S4.292 7.497 4.292 13.125c0 3.332 1.556 5.145 3.064 6.898.522.61 1.063 1.24 1.58 1.967.21.3.555 1.453.862 2.802H8.643v2.916h11.714v-2.916h-1.152c.31-1.352.656-2.507.864-2.808.514-.733 1.06-1.37 1.586-1.987Z"
			/>
			<path
				stroke="#FEA223"
				d="m21.274 19.672-.026.03c-.517.606-1.068 1.252-1.588 1.996l-.001.001a2.413 2.413 0 0 0-.235.48 9.902 9.902 0 0 0-.227.669c-.156.51-.323 1.148-.48 1.832l-.14.612h1.28v1.916H9.143v-1.916h1.282l-.14-.612a27.341 27.341 0 0 0-.476-1.828 9.716 9.716 0 0 0-.227-.668 2.387 2.387 0 0 0-.236-.48l-.002-.004c-.53-.743-1.082-1.387-1.6-1.992l-.009-.01v-.001c-1.502-1.746-2.943-3.436-2.943-6.572 0-5.352 4.356-9.708 9.708-9.708s9.708 4.356 9.708 9.708c0 3.098-1.436 4.793-2.934 6.547Zm-2.899 9.995v1.916h-7.75v-1.916h7.75Z"
			/>
		</g>
		<defs>
			<filter
				id="a"
				width={28.417}
				height={37.167}
				x={0.292}
				y={0.917}
				colorInterpolationFilters="sRGB"
				filterUnits="userSpaceOnUse"
			>
				<feFlood floodOpacity={0} result="BackgroundImageFix" />
				<feColorMatrix
					in="SourceAlpha"
					result="hardAlpha"
					values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
				/>
				<feOffset dy={2} />
				<feGaussianBlur stdDeviation={2} />
				<feComposite in2="hardAlpha" operator="out" />
				<feColorMatrix values="0 0 0 0 0.996078 0 0 0 0 0.635294 0 0 0 0 0.137255 0 0 0 0.6 0" />
				<feBlend in2="BackgroundImageFix" result="effect1_dropShadow_22_2211" />
				<feBlend in="SourceGraphic" in2="effect1_dropShadow_22_2211" result="shape" />
			</filter>
		</defs>
	</svg>
);
export default Unlinked;
