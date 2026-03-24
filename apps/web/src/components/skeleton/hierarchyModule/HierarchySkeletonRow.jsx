// HierarchySkeletonRow.jsx
const HierarchySkeletonRow = ({ paddingLeft, theme }) => (
	<div style={{ paddingLeft, marginBottom: 16 }}>
		<div
			className="flex items-center gap-3 w-full h-15 md:h-18 rounded-2xl md:rounded-[20px] lg:rounded-3xl"
			style={{
				background: theme.colors.card1,
				paddingLeft: 16,
				paddingRight: 16,
				boxShadow: "0 2px 20px 0 rgba(0,0,0,0.06)",
			}}
		>
			{/* Number badge skeleton */}
			<div
				className="hidden lg:block rounded-full shrink-0 w-9 h-9"
				style={{
					background: `linear-gradient(90deg, ${theme.colors.divider1} 25%, ${theme.colors.card1} 50%, ${theme.colors.divider1} 75%)`,
					backgroundSize: "200% 100%",
					animation: "shimmer 1.5s infinite",
				}}
			/>
			{/* Text line skeleton */}
			<div
				className="rounded-full h-4"
				style={{
					width: "45%",
					background: `linear-gradient(90deg, ${theme.colors.divider1} 25%, ${theme.colors.card1} 50%, ${theme.colors.divider1} 75%)`,
					backgroundSize: "200% 100%",
					animation: "shimmer 1.5s infinite",
				}}
			/>
		</div>

		<style>{`
            @keyframes shimmer {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }
        `}</style>
	</div>
);

export default HierarchySkeletonRow;
