import React, { useState, useMemo } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, Cell } from "recharts";

import { useTheme, elementProps } from "@packages/shared";
import { FONT } from "../../config/fontConfig";

const floors = [
	{
		id: "F1",
		name: "Floor 1",
		rooms: [
			{
				id: "101",
				apt: "Apt 101",
				energy: 28.4,
				topDevice: "AC",
				cost: "₹374/day",
				breakdown: [
					{ label: "AC", value: 11.2 },
					{ label: "Plugs", value: 8.0 },
					{ label: "Lights", value: 5.8 },
					{ label: "Fans", value: 3.4 },
				],
			},
			{
				id: "102",
				apt: "Apt 101",
				energy: 26.1,
				topDevice: "AC",
				cost: "₹320/day",
				breakdown: [
					{ label: "AC", value: 10 },
					{ label: "Plugs", value: 7 },
					{ label: "Lights", value: 5 },
					{ label: "Fans", value: 4 },
				],
			},
		],
	},
	{
		id: "F2",
		name: "Floor 2",
		rooms: [
			{
				id: "203",
				apt: "Apt 203",
				energy: 20.2,
				topDevice: "Plugs",
				cost: "₹210/day",
				breakdown: [
					{ label: "AC", value: 6.2 },
					{ label: "Plugs", value: 7.0 },
					{ label: "Lights", value: 3.5 },
					{ label: "Fans", value: 1.5 },
				],
			},
		],
	},
	{
		id: "F3",
		name: "Floor 3",
		rooms: [
			{
				id: "302",
				apt: "Apt 302",
				energy: 18.5,
				topDevice: "Lights",
				cost: "₹290/day",
				breakdown: [
					{ label: "AC", value: 7.5 },
					{ label: "Plugs", value: 6.0 },
					{ label: "Lights", value: 6.5 },
					{ label: "Fans", value: 2.5 },
				],
			},
		],
	},
];

const HighestEnergyZone = () => {
	const { theme } = useTheme();

	/* TOP 4 LOGIC */
	const topRooms = useMemo(() => {
		const allRooms = floors.flatMap((floor) =>
			floor.rooms.map((room) => ({
				...room,
				floorName: floor.name,
			})),
		);

		return [...allRooms].sort((a, b) => b.energy - a.energy).slice(0, 4);
	}, []);

	const [selected, setSelected] = useState(topRooms[0]);

	/* 🔥 DEVICE COLORS */
	const getDeviceColor = (label) => {
		switch (label) {
			case "AC":
				return theme.colors.primaryBrand;
			case "Fans":
				return theme.colors.green;
			case "Lights":
				return theme.colors.yellow;
			case "Plugs":
				return theme.colors.blue;
			default:
				return theme.colors.textSecondary;
		}
	};

	return (
		<div {...elementProps("HighestEnergyZone_Container")} className="rounded-2xl p-5" style={{ backgroundColor: theme.colors.card1 }}>
			{/* Add this style tag to remove black border on click */}
			<style>
				{`
          .recharts-bar-rectangle:focus {
            outline: none !important;
          }
          .recharts-bar-rectangle:focus-visible {
            outline: none !important;
          }
          .recharts-wrapper:focus {
            outline: none !important;
          }
          .recharts-surface:focus {
            outline: none !important;
          }
        `}
			</style>

			{/* HEADER */}
			<h2
				style={{
					fontSize: FONT.LARGE,
					fontWeight: 700,
					color: theme.colors.textPrimary,
				}}
			>
				Highest Energy Zones
			</h2>

			<div className="grid md:grid-cols-2 gap-6 mt-4">
				{/* 🔹 LEFT: CHART */}
				<div>
					<p
						style={{
							fontSize: FONT.BASE,
							fontWeight: 600,
							color: theme.colors.textPrimary,
						}}
					>
						Top 4 Zones
					</p>

					<div className="h-[250px] mt-8">
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={topRooms} style={{ outline: "none" }}>
								<XAxis
									dataKey="id"
									axisLine={false}
									tickLine={false}
									tick={{
										fontSize: 11,
										fill: theme.colors.textSecondary,
									}}
								/>

								<Bar
									dataKey="energy"
									radius={[6, 6, 0, 0]}
									onClick={(data) => setSelected(data)}
									activeBar={false}
									isAnimationActive={false}
									tabIndex={-1} // Add this to prevent focus
								>
									{topRooms.map((entry, index) => (
										<Cell
											key={index}
											cursor="pointer"
											stroke="none"
											style={{ outline: "none" }}
											tabIndex={-1} // Add this to prevent focus
											fill={selected.id === entry.id ? theme.colors.primaryBrand : theme.colors.card2}
										/>
									))}
								</Bar>
							</BarChart>
						</ResponsiveContainer>
					</div>
				</div>

				{/* 🔹 RIGHT: DETAILS */}
				{selected && (
					<div>
						{/* TITLE */}
						<p
							style={{
								fontSize: FONT.SECONDARY,
								color: theme.colors.textSecondary,
							}}
						>
							Highest Consumption Zone
						</p>

						<h1
							style={{
								fontSize: "24px",
								fontWeight: 700,
								color: theme.colors.textPrimary,
							}}
						>
							{selected.apt}
						</h1>

						<p
							style={{
								fontSize: "12px",
								color: theme.colors.textSecondary,
							}}
						>
							Room {selected.id} • {selected.energy} kWh
						</p>

						{/* HIERARCHY */}
						<div
							className="mt-2 px-3 py-2 rounded-lg text-[11px]"
							style={{
								backgroundColor: theme.colors.card2,
								color: theme.colors.textPrimary,
							}}
						>
							{selected.apt} → {selected.floorName} → Room {selected.id}
						</div>

						{/* INFO */}
						<div className="flex justify-between text-[12px] mt-3">
							<span>
								Top Device:{" "}
								<span
									style={{
										color: theme.colors.primaryBrand,
										fontWeight: 600,
									}}
								>
									{selected.topDevice}
								</span>
							</span>

							<span style={{ color: theme.colors.textSecondary }}>{selected.cost}</span>
						</div>

						{/* 🔹 BREAKDOWN */}
						<div className="mt-4 mb-1 space-y-3">
							{selected.breakdown.map((b, i) => {
								const max = Math.max(...selected.breakdown.map((x) => x.value));
								const width = (b.value / max) * 100;

								return (
									<div key={i}>
										<div className="flex justify-between text-[11px] mb-1">
											<span style={{ color: theme.colors.textSecondary }}>{b.label}</span>
											<span style={{ fontWeight: 500 }}>{b.value} kWh</span>
										</div>

										<div
											className="w-full h-2 rounded-full"
											style={{ backgroundColor: theme.colors.card2 }}
										>
											<div
												className="h-2 rounded-full"
												style={{
													width: `${width}%`,
													backgroundColor: getDeviceColor(b.label),
												}}
											/>
										</div>
									</div>
								);
							})}
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default HighestEnergyZone;
