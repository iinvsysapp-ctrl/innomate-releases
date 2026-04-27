import React from "react";
import { useTheme } from "@packages/shared";

export default function BuildingStaticView() {
	const { theme } = useTheme();
	const buildingImageUrl = `${import.meta.env.BASE_URL}building.png`;

	return (
		<div
			className="rounded-2xl shadow-sm h-full w-full flex flex-col overflow-hidden"
			style={{
				backgroundColor: theme.colors.card1,
			}}
		>
			{/* REDUCED HEADER */}
			<div className="pt-4 px-4 pb-2">
				<h2
					className="font-bold"
					style={{
						color: theme.colors.textPrimary,
						fontSize: "20px",
					}}
				>
					Building View
				</h2>
				<p className="text-[10px] md:text-[11px]" style={{ color: theme.colors.textSecondary }}>
					Skyline Residences · Block A
				</p>
			</div>

			{/* BUILDING IMAGE - FULL REMAINING HEIGHT */}
			<div
				className="w-full flex-1 bg-cover bg-center bg-no-repeat"
				style={{
					backgroundImage: `url('${buildingImageUrl}')`,
					backgroundSize: "cover",
					backgroundPosition: "50% 15%",
					backgroundRepeat: "no-repeat",
					minHeight: "400px",
				}}
			/>
		</div>
	);
}
