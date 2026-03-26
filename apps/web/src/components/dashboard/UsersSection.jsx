// components/dashboard/UsersSection/UsersSection.jsx
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { ArrowIcon, IMAGES } from "@packages/shared";

const UsersSection = () => {
	const avatars = [
		{ letter: "A", bg: "#E8A838" },
		{ letter: "B", bg: "#6B9E4E" },
		{ letter: "C", bg: "#5B8FD4" },
	];
	const { theme } = useTheme();

	return (
		<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
			{/* Users Card */}
			<div className="rounded-2xl px-5 py-4" style={{ backgroundColor: theme.colors.card1 }}>
				<div className="flex items-start justify-between mb-1">
					<span
						className="font-bold mb-4"
						style={{ fontSize: FONT.LARGE, color: theme.colors.textPrimary }}
					>
						Users
					</span>
					<button
						className="font-bold hover:opacity-80 transition-opacity"
						style={{ color: theme.colors.primaryBrand, fontSize: FONT.BASE }}
					>
						Tap to manage
					</button>
				</div>
				<div className="flex items-center gap-2">
					<div className="flex -space-x-2">
						{avatars.map((a, i) => (
							<div
								key={i}
								className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[11px] font-bold border-2 border-white"
								style={{ backgroundColor: a.bg }}
							>
								{a.letter}
							</div>
						))}
					</div>
					<span className="ml-1">
						<span
							className="font-semibold"
							style={{ fontSize: FONT.SUBTITLE, color: theme.colors.green }}
						>
							6
						</span>
						<span
							className="font-bold ml-1"
							style={{ fontSize: FONT.BASE, color: theme.colors.textPrimary }}
						>
							Users
						</span>
					</span>
				</div>
			</div>

			{/* Hierarchy Card */}
			<div
				className="rounded-2xl p-4 pr-6 sm:pr-10 flex items-center gap-3 cursor-pointer hover:shadow-sm transition-shadow"
				style={{ backgroundColor: theme.colors.card1 }}
			>
				<div className="w-16 h-16 overflow-hidden flex-shrink-0">
					<img
						src={IMAGES.Dashboard.profile}
						alt="profile"
						className="w-16 h-16 object-cover rounded-md"
					/>
				</div>
				<div className="flex-1 min-w-0">
					<p
						className="font-bold truncate"
						style={{ fontSize: FONT.LARGE, color: theme.colors.textPrimary }}
					>
						ABCD Hierarchy List
					</p>
					<p
						className="mt-0.5 leading-tight"
						style={{ fontSize: FONT.SMALL, color: theme.colors.textSecondary }}
					>
						Device shared by this User to this Account
					</p>
				</div>
				<ArrowIcon direction="right" color={theme.colors.textSecondary} height={12} />
			</div>
		</div>
	);
};

export default UsersSection;
