import { elementProps } from "@packages/shared";

// CostSavings/CostSavingsCard.jsx
export default function CostSavingsCard({ children, theme }) {
	return (
		<div
			className="rounded-2xl overflow-hidden mb-4"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("CostSavings_Container")}
		>
			{children}
		</div>
	);
}
