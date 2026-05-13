import { elementProps } from "@packages/shared";

const Loader = ({ background }) => {
	return (
		<div
			{...elementProps("Loader_Container")}
			className={`absolute inset-0 z-10 flex items-center justify-center ${background ? "bg-white/60" : ""} rounded-[1.4rem]`}
		>
			<svg
				width="28"
				height="28"
				viewBox="0 0 24 24"
				fill="none"
				stroke="rgba(201,163,95,1)"
				strokeWidth="2.5"
				strokeLinecap="round"
				className="animate-spin"
			>
				<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
			</svg>
		</div>
	);
};

export default Loader;
