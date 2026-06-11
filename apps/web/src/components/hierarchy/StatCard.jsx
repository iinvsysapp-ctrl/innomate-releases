import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { elementProps } from "@packages/shared";

export default function StatCard({ icon, label, value }) {
	const { theme } = useTheme();
	return (
		<div
          {...elementProps("StatCard_Container")}
			className="flex items-center gap-3 flex-1 rounded-2xl px-4 py-3.5"
			style={{ backgroundColor: theme.colors.background ?? "#f5f5f3" }}
		>
			<div
				className="w-10 h-10 rounded-4xl flex items-center justify-center shrink-0"
				style={{
					backgroundColor: theme.colors.primaryActive,
					color: theme.colors.primaryBrand,
				}}
			>
				{icon}
			</div>

			<div>
				<p
					style={{
						fontSize: FONT.SECONDARY,
						color: theme.colors.textSecondary,
					}}
				>
					{label}
				</p>

				<p
					className="font-semibold leading-tight text-[20px]"
					style={{ color: theme.colors.text }}
				>
					{value}
				</p>
			</div>
		</div>
	);
}
