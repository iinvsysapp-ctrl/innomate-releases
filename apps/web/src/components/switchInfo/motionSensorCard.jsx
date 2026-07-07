import { MotionSensor_SVG, elementProps } from "@packages/shared";

const MotionSensorCard = ({ theme }) => {
	return (
		<div
          {...elementProps("motionSensorCard_Container")} className="font-sans">
			<div
				className="relative overflow-hidden w-full rounded-[28px] md:rounded-[56px] border  p-5 sm:p-6 flex items-start gap-4 sm:gap-5"
				style={{ background: theme.colors.card1 }}
			>
				{/* Subtle ambient glow behind icon */}
				<div
					className="absolute inset-0 pointer-events-none"
					style={{
						background:
							"radial-gradient(ellipse 55% 75% at 8% 50%, rgba(200,150,62,0.07) 0%, transparent 70%)",
					}}
				/>

				{/* Icon container */}
				<div className="relative flex-shrink-0">
					{/* Pulse ring */}
					<div
						className="absolute -inset-1.5 rounded-full border border-[#C8963E]/20 animate-pulse"
						style={{ animationDuration: "1.2s" }}
					/>
					<MotionSensor_SVG />

					{/* <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#272932] border border-[#C8963E]/[0.18] flex items-center justify-center"></div> */}
				</div>

				{/* Text block */}
				<div className="flex-1 min-w-0 pt-0.5">
					<h3 className="text-[#EDECEA] text-[17px] sm:text-[20px] font-bold leading-tight tracking-tight mb-2">
						Motion Control
					</h3>
					<p className="text-[#7A7A85] text-[13px] sm:text-[14px] font-normal leading-relaxed">
						Automatically turn the lights ON when the motion is detected and OFF when the area is
						empty.
					</p>
				</div>
			</div>
		</div>
	);
};

export default MotionSensorCard;
