import React from "react";
import { useTheme, elementProps } from "@packages/shared";

import BMSHeader from "../../components/bmsDashboard/Header";
import BMSStats from "../../components/bmsDashboard/TopCard";
import BuildingView from "../../components/bmsDashboard/BuildingView";
import HourlyEnergyConsumption from "../../components/bmsDashboard/EnergyConsumptionChart";
import ApartmentComparison from "../../components/bmsDashboard/ApartmentComparison";
import HighestEnergyZone from "../../components/bmsDashboard/HighestEnergyZone";
import EnergyComparison from "../../components/bmsDashboard/EnergyInsight";
import ActiveAlerts from "../../components/bmsDashboard/ActiveAlerts";

const BMSDashboard = () => {
	const { theme } = useTheme();

	return (
		<div className="flex flex-col h-screen" style={{ backgroundColor: theme.colors.background }} {...elementProps("BMSDashboard_Container")}>
			{/* Header */}
			<BMSHeader />

			<div className="pt-2 px-4 md:px-6 pb-4 space-y-6">
				{/* Stats */}
				<BMSStats />

				<div className="grid grid-cols-1 lg:grid-cols-[3fr_1fr] gap-6">
					{/* LEFT - 75% */}
					<BuildingView />

					{/* RIGHT - 25% */}
					<ActiveAlerts />
				</div>

				{/* GRID SECTION */}
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					<div className="lg:col-span-2">
						<HourlyEnergyConsumption />
					</div>

					<div className="lg:col-span-1">
						<HighestEnergyZone />
					</div>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					<div className="lg:col-span-2">
						<ApartmentComparison />
					</div>

					<div className="lg:col-span-1">
						<EnergyComparison />
					</div>
				</div>
			</div>
		</div>
	);
};

export default BMSDashboard;
