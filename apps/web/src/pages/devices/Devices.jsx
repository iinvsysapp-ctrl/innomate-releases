/**
 * Devices List Page
 */

import {
	ArrowIcon,
	InfoRoundIcon,
	RelocateIcon,
	ResetIcon,
	UnlinkedIcon,
} from "@packages/shared";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Devices = () => {
	const navigate = useNavigate();
	const [devices, setDevices] = useState([]);

	return (
		<div className="p-5">
			{/* Header */}
			<div className="flex mb-5 justify-between">
				<div className="flex flex-row items-center">
					<div className="flex justify-center h-9.5 w-8 cursor-pointer">
						<ArrowIcon />
					</div>
					<div className="flex flex-col w-150">
						<h2 className="text-2xl font-medium text-[rgba(28,28,30,0.8)]">Devices</h2>
						<div className="text-gray-500">
							Manage and control smart devices installed across your building hierarchy.
						</div>
					</div>
				</div>
				<div className="flex w-130 h-14 items-center justify-between">
					<div className="flex w-60 h-11 rounded-full hover:opacity-50 bg-[rgba(201,163,95,1)] cursor-pointer gap-2 items-center justify-center">
						<RelocateIcon />
						<text className="text-[rgba(255,255,255,1)]">Relocate Device</text>
					</div>
					<div className="flex w-60 h-11 rounded-full border border-[rgba(201,163,95,1)] cursor-pointer hover:opacity-50 gap-2 items-center justify-center">
						<UnlinkedIcon />
						<text className="text-[rgba(201,163,95,1)]">Unlinked Devices</text>
					</div>
				</div>
			</div>
			<div className="flex w-100% h-10 mb-5 items-center justify-between">
				<div className="flex px-5 h-10 rounded-full bg-[rgba(255,255,255,1)] cursor-pointer items-center justify-center">
					<text className="text-[rgba(201,163,95,1)]">Select Apartment +</text>
				</div>
				<div className="flex flex-row items-center gap-10">
					<div className="flex w-120 h-10 rounded-full bg-[rgba(255,255,255,1)] cursor-pointer items-center justify-center"></div>
					<div className="flex gap-1 cursor-pointer items-center justify-center">
						<ResetIcon />
						<text>Reset</text>
					</div>
				</div>
			</div>

			{/* Empty State */}
			{!devices.length > 0 ? (
				<div className="grid gap-5 grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
					<div className="flex w-64 h-70 bg-[rgba(250,250,250,1)] rounded-[2rem] cursor-pointer shadow-[0_10px_20px_rgba(0,0,0,0.3)]"></div>
				</div>
			) : (
				<div className="flex flex-col gap-5 text-center items-center justify-center py-[100px] px-5  rounded-xl">
					<InfoRoundIcon />

					<h3 className="text-xl text-[#1a1a2e] mb-2 font-medium">No Devices Found</h3>

					<p className="text-gray-500 mb-6">Start by adding your first smart device</p>

					{/* <button className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
						Add Device
					</button> */}
				</div>
			)}
		</div>
	);
};

export default Devices;
