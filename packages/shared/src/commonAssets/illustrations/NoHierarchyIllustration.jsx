import React from "react";
import { motion } from "framer-motion";
import { useTheme } from "@innomate/theme";

const HierarchyIllustration = ({ size = 160 }) => {
	const { theme } = useTheme();
	const SIZE = size;
	const center = SIZE / 2;
	const radius = SIZE * 0.4375;
	const iconSize = SIZE * 0.1875;
	const inset = SIZE * 0.15;
	const iconScale = SIZE / 160;

	const icons = [
		{
			angle: -90,
			svg: (
				<svg width="18" height="18" viewBox="0 0 18 18" fill="none">
					<path
						d="M14.0156 8.01562V0H3.98438V3.98438H0V18H8.01562V14.0156H9.98438V18H18V8.01562H14.0156ZM3.98438 15.9844H2.01562V14.0156H3.98438V15.9844ZM3.98438 12H2.01562V9.98438H3.98438V12ZM3.98438 8.01562H2.01562V6H3.98438V8.01562ZM8.01562 12H6V9.98438H8.01562V12ZM8.01562 8.01562H6V6H8.01562V8.01562ZM8.01562 3.98438H6V2.01562H8.01562V3.98438ZM12 12H9.98438V9.98438H12V12ZM12 8.01562H9.98438V6H12V8.01562ZM12 3.98438H9.98438V2.01562H12V3.98438ZM15.9844 15.9844H14.0156V14.0156H15.9844V15.9844ZM15.9844 12H14.0156V9.98438H15.9844V12Z"
						fill="#C9A35F"
					/>
				</svg>
			),
		},
		{
			angle: -90 + 120,
			svg: (
				<svg width="18" height="20" viewBox="0 0 18 20" fill="none">
					<path
						d="M9 16.5469L1.64062 10.7812L0 12.0469L9 19.0312L18 12.0469L16.3594 10.7812L9 16.5469ZM9 13.9688L16.3594 8.25L18 6.98438L9 0L0 6.98438L1.64062 8.25L9 13.9688ZM9 2.53125L14.7188 6.98438L9 11.4375L3.28125 6.98438L9 2.53125Z"
						fill="#C9A35F"
					/>
				</svg>
			),
		},
		{
			angle: -90 + 240,
			svg: (
				<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
					<path
						d="M17.5 5.42969C16.1328 5.42969 15 6.52344 15 7.92969C15 7.96875 15 8.04688 15 8.08594L13.3203 8.67188C12.7734 7.65625 11.7969 6.91406 10.625 6.71875V4.92188C11.7188 4.64844 12.5 3.67188 12.5 2.5C12.5 1.13281 11.3672 0 10 0C8.63281 0 7.5 1.13281 7.5 2.5C7.5 3.67188 8.28125 4.64844 9.375 4.92188V6.71875C8.20312 6.91406 7.22656 7.65625 6.67969 8.67188L5 8.08594C5 8.04688 5 7.96875 5 7.92969C5 6.52344 3.86719 5.42969 2.5 5.42969C1.13281 5.42969 0 6.52344 0 7.92969C0 9.29688 1.13281 10.4297 2.5 10.4297C3.39844 10.4297 4.14062 9.96094 4.60938 9.25781L6.28906 9.84375C6.13281 10.8984 6.44531 12.0703 7.1875 12.9297L6.01562 14.375C5.70312 14.2578 5.35156 14.1797 5 14.1797C3.63281 14.1797 2.5 15.2734 2.5 16.6797C2.5 18.0469 3.63281 19.1797 5 19.1797C6.36719 19.1797 7.5 18.0469 7.5 16.6797C7.5 16.0938 7.30469 15.5859 6.99219 15.1562L8.16406 13.7109C9.29688 14.3359 10.7031 14.3359 11.8359 13.7109L13.0078 15.1562C12.6953 15.5859 12.5 16.0938 12.5 16.6797C12.5 18.0469 13.6328 19.1797 15 19.1797C16.3672 19.1797 17.5 18.0469 17.5 16.6797C17.5 15.2734 16.3672 14.1797 15 14.1797C14.6484 14.1797 14.2969 14.2578 13.9844 14.375L12.8125 12.8906C13.5938 12.0312 13.8672 10.8984 13.7109 9.84375L15.3906 9.25781C15.8594 9.96094 16.6016 10.3906 17.5 10.3906C18.8672 10.3906 20 9.29688 20 7.89062C20 6.52344 18.8672 5.42969 17.5 5.42969ZM2.5 8.75C2.03125 8.75 1.67969 8.35938 1.67969 7.92969C1.67969 7.46094 2.03125 7.07031 2.5 7.07031C2.96875 7.07031 3.32031 7.46094 3.32031 7.92969C3.32031 8.35938 2.96875 8.75 2.5 8.75ZM5 17.5C4.53125 17.5 4.17969 17.1094 4.17969 16.6797C4.17969 16.2109 4.53125 15.8203 5 15.8203C5.46875 15.8203 5.82031 16.2109 5.82031 16.6797C5.82031 17.1094 5.46875 17.5 5 17.5ZM10 3.32031C9.53125 3.32031 9.17969 2.96875 9.17969 2.5C9.17969 2.03125 9.53125 1.67969 10 1.67969C10.4688 1.67969 10.8203 2.03125 10.8203 2.5C10.8203 2.96875 10.4688 3.32031 10 3.32031ZM10 12.5C8.86719 12.5 7.92969 11.5625 7.92969 10.4297C7.92969 9.25781 8.86719 8.32031 10 8.32031C11.1328 8.32031 12.0703 9.25781 12.0703 10.4297C12.0703 11.5625 11.1328 12.5 10 12.5ZM15 17.5C14.5312 17.5 14.1797 17.1094 14.1797 16.6797C14.1797 16.2109 14.5312 15.8203 15 15.8203C15.4688 15.8203 15.8203 16.2109 15.8203 16.6797C15.8203 17.1094 15.4688 17.5 15 17.5ZM17.5 8.75C17.0312 8.75 16.6797 8.35938 16.6797 7.92969C16.6797 7.46094 17.0312 7.07031 17.5 7.07031C17.9688 7.07031 18.3203 7.46094 18.3203 7.92969C18.3203 8.35938 17.9688 8.75 17.5 8.75Z"
						fill="#C9A35F"
					/>
				</svg>
			),
		},
	];

	return (
		<div
			className="relative flex items-center justify-center flex-shrink-0"
			style={{ width: SIZE, height: SIZE, overflow: "visible" }}
		>
			{/* Outer ring */}
			<div
				className="absolute inset-0 rounded-full"
				style={{ backgroundColor: theme.colors.primaryHover }}
			/>

			{/* Inner card circle */}
			<div
				className="absolute rounded-full"
				style={{
					inset: inset,
					backgroundColor: theme.colors.card1,
					boxShadow:
						theme.mode === "dark"
							? "inset 0px 6px 10px -4px rgba(255,255,255,0.1)"
							: "inset 0px 6px 10px -4px rgba(0,0,0,0.1)",
				}}
			/>

			{/* Center hierarchy icon */}
			<motion.div
				initial={{ scale: 0.8, opacity: 0 }}
				animate={{ scale: 1, opacity: 1 }}
				transition={{ duration: 0.4 }}
				className="relative z-10 flex items-center justify-center"
			>
				{/* Inner glow */}
				<div
					className="absolute rounded-full"
					style={{
						width: SIZE * 0.375,
						height: SIZE * 0.375,
						filter: "blur(20px)",
						background:
							"radial-gradient(circle, rgba(212,163,115,0.5) 0%, rgba(212,163,115,0.2) 50%, transparent 70%)",
					}}
				/>

				{/* Outer glow */}
				<div
					className="absolute rounded-full"
					style={{
						width: SIZE * 0.5625,
						height: SIZE * 0.5625,
						filter: "blur(30px)",
						background:
							"radial-gradient(circle, rgba(212,163,115,0.25) 0%, rgba(212,163,115,0.05) 60%, transparent 80%)",
					}}
				/>

				<div className="relative p-2 rounded-full">
					<svg width={SIZE * 0.1875} height={SIZE * 0.1875} viewBox="0 0 40 40" fill="none">
						<path
							d="M8.35257 26.6429V19.7857H31.2097V26.6429M19.7857 19.7857V12.9286M12.9286 1.5H26.6429V12.9286H12.9286V1.5ZM24.3571 26.6429H38.0714V38.0714H24.3571V26.6429ZM1.5 26.6429H15.2143V38.0714H1.5V26.6429Z"
							stroke="#C9A35F"
							strokeWidth="3"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</div>
			</motion.div>

			{/* Rotating orbit */}
			<motion.div
				animate={{ rotate: 360 }}
				transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
				style={{
					position: "absolute",
					width: SIZE,
					height: SIZE,
					top: 0,
					left: 0,
				}}
			>
				{icons.map((icon, i) => {
					const rad = (icon.angle * Math.PI) / 180;
					const x = center + radius * Math.cos(rad) - iconSize / 2;
					const y = center + radius * Math.sin(rad) - iconSize / 2;
					return (
						<div
							key={i}
							className="absolute rounded-full shadow-md flex items-center justify-center overflow-hidden"
							style={{
								left: x,
								top: y,
								width: iconSize,
								height: iconSize,
								backgroundColor: theme.colors.card1,
							}}
						>
							<div
								style={{
									transform: `scale(${iconScale * 0.8})`,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
								}}
							>
								{icon.svg}
							</div>
						</div>
					);
				})}
			</motion.div>
		</div>
	);
};

export default HierarchyIllustration;
