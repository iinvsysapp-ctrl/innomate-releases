import { useNavigate } from "react-router-dom";
import { useTheme } from "@innomate/theme";
import { BuildingIcon, InfoIcon, elementProps } from "@packages/shared";
import ScreenHeader from "../../components/common/ScreenHeader";
import Button from "../../utils/Button";
import LinkButton from "../../utils/LinkButton";
import { ROUTE_PATHS } from "../../routes/routePaths";

export default function HierarchyHome() {
	const navigate = useNavigate();
	const { theme } = useTheme();

	const handleCreate = () => {
		localStorage.setItem("skipSetup", "true");
		navigate(ROUTE_PATHS.CREATE_HIERARCHY);
	};

	const handleSkip = () => {
		navigate(ROUTE_PATHS.HOME);
		localStorage.removeItem("skipSetup");
	};

	return (
		<div {...elementProps("HierarchyHome_Container")} className="flex w-full h-full" style={{ background: theme.colors.background }}>
			<div className="flex-1 flex flex-col h-full min-h-0">
				<main className="flex-1 flex flex-col min-h-0 px-3 md:px-0 md:p-2">
					{/* Header — fixed at top */}
					<ScreenHeader
						title="Hierarchy Setup"
						subtitle="Organize your home by creating spaces like Premise, Floor, Unit or Room. You can add between 1 and 4 levels and change them anytime."
					/>

					<div className="flex-1 flex flex-col overflow-y-auto">
						{/* Center content — grows to push footer down */}
						<div
							className="flex-1 flex flex-col items-center justify-center gap-4 px-6 py-8"
							style={{ animation: "fadeUp 0.35s ease both" }}
						>
							<style>{`
								@keyframes fadeUp {
									from { opacity: 0; transform: translateY(14px); }
									to   { opacity: 1; transform: translateY(0); }
								}
							`}</style>

							{/* Icon circle */}
							<div
								className="flex items-center justify-center rounded-full shrink-0"
								style={{
									width: 64,
									height: 64,
									background: theme.colors.primaryBrand,
								}}
							>
								<BuildingIcon />
							</div>

							{/* Title */}
							<h2
								className="text-center font-bold"
								style={{
									fontSize: 22,
									lineHeight: 1.35,
									color: theme.colors.text,
									maxWidth: 400,
									margin: 0,
								}}
							>
								Start Creating Your Hierarchy
							</h2>

							{/* Subtitle */}
							<p
								className="text-center"
								style={{
									fontSize: 14,
									color: theme.colors.textSecondary,
									lineHeight: 1.7,
									maxWidth: 380,
									margin: 0,
								}}
							>
								Define how your building is structured by creating levels such as Premise, Floor, Unit,
								or Room.
							</p>

							{/* Desktop CTA + Skip */}
							<div
								className="hidden lg:flex flex-col items-center gap-3 mt-2"
								style={{ minWidth: 220 }}
							>
								<Button {...elementProps("HierarchyHome_CreateButton")} title="Create Hierarchy" onClick={handleCreate} />
								<LinkButton onClick={handleSkip}>Skip</LinkButton>
							</div>

							{/* Info note */}
							<div
								className="flex items-center gap-2"
								style={{ color: theme.colors.textSecondary, fontSize: 13 }}
							>
								<InfoIcon color={theme.colors.textSecondary} height={17} />
								You can add up to 4 levels and edit them anytime.
							</div>
						</div>

						<div className="lg:hidden flex flex-col gap-3 p-4 pb-6 shrink-0">
							<Button {...elementProps("HierarchyHome_MobileCreateButton")} title="Create Hierarchy" onClick={handleCreate} />
							<div className="flex items-center justify-center">
								<LinkButton onClick={handleSkip}>Skip</LinkButton>
							</div>
						</div>
					</div>
				</main>
			</div>
		</div>
	);
}
