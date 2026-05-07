import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";

const FloatInfoComp = () => {
	const { theme } = useTheme();
	const cards = [
		{
			icon: (
				<svg
					width={35}
					height={30}
					viewBox="0 0 35 45"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						d="M26.5423 7.87311C24.0956 5.04743 21.3419 2.50297 18.332 0.286767C18.0656 0.100121 17.7482 0 17.4228 0C17.0975 0 16.7801 0.100121 16.5137 0.286767C13.5094 2.50389 10.761 5.04832 8.31923 7.87311C2.8741 14.1264 0 20.7184 0 26.938C0 31.5609 1.83645 35.9945 5.10535 39.2634C8.37426 42.5323 12.8078 44.3688 17.4308 44.3688C22.0537 44.3688 26.4873 42.5323 29.7562 39.2634C33.0251 35.9945 34.8615 31.5609 34.8615 26.938C34.8615 20.7184 31.9874 14.1264 26.5423 7.87311ZM17.4308 3.56494C20.2355 5.76359 28.6934 13.0211 31.0664 22.1842H3.79515C6.16812 13.0251 14.626 5.76756 17.4308 3.56494Z"
						fill="#FF4D4F"
					/>
				</svg>
			),
			title: "Low Water Level",
			desc: "Water level is below threshold. Motor started to refill tank.",
			badge: "MOTOR RUNNING",
			badgeStyle: {
				background: "rgba(200,50,50,0.25)",
				color: "#f55",
				border: "1.5px solid rgba(200,50,50,0.5)",
			},
		},
		{
			icon: (
				<svg width="32" height="32" viewBox="0 0 32 32">
					<path d="M16 4 C16 4 6 16 6 22 a10 10 0 0 0 20 0 C26 16 16 4 16 4Z" fill="#4c4" />
				</svg>
			),
			title: "Tank Full",
			desc: "Tank is filled to maximum capacity. Motor stopped.",
			badge: "MOTOR STOPPED",
			badgeStyle: {
				background: "transparent",
				color: "#4d4",
				border: "1.5px solid #4d4",
			},
		},
	];

	return (
		<div
          {...elementProps("FloatInfoComp_Container")} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
			{cards.map((card, i) => (
				<div
					key={i}
					style={{
						background: theme.colors.secondary,
						borderRadius: 16,
						padding: "20px 24px",
						display: "flex",
						alignItems: "center",
						gap: 20,
					}}
				>
					<div
						style={{
							width: 64,
							height: 64,
							borderRadius: "50%",
							background: theme.colors.textSecondary,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							flexShrink: 0,
						}}
					>
						{card.icon}
					</div>

					<div style={{ flex: 1 }}>
						<div
							style={{
								color: theme.colors.textPrimary,
								fontSize: 20,
								fontWeight: 700,
								marginBottom: 4,
							}}
						>
							{card.title}
						</div>
						<div style={{ color: "#888", fontSize: 14 }}>{card.desc}</div>
					</div>

					<div
						style={{
							padding: "8px 18px",
							borderRadius: 999,
							fontSize: 13,
							fontWeight: 700,
							letterSpacing: "0.05em",
							whiteSpace: "nowrap",
							...card.badgeStyle,
						}}
					>
						{card.badge}
					</div>
				</div>
			))}
		</div>
	);
};

export default FloatInfoComp;
