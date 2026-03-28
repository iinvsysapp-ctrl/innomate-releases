import { ArrowIcon, FirmwareUptoDateSVG } from "@packages/shared";

const Firmware_Screen = () => {
	return (
		<div>
			<div className="flex flex-row items-start gap-3">
				<button
					className="flex justify-center items-center h-8 w-8 rounded-full border border-[rgba(216,210,202,0.6)] bg-white cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors"
					onClick={() => window.history.back()}
				>
					<ArrowIcon />
				</button>
				<div className="flex flex-col">
					<h2 className="text-[22px] font-bold text-[rgba(28,28,30,0.92)] leading-tight">
						{"Firmware Update "}
					</h2>
					<p className="max-[800px]:hidden text-[13px] text-[rgba(107,107,107,1)] mt-0.5">
						Manage and update firmware for your connected devices across the building.
					</p>
				</div>
			</div>
			<FirmwareUptoDateSVG />
		</div>
	);
};

export default Firmware_Screen;
