// components/switchInfo/DeviceDetailCardSkeleton.jsx

import useBreakpoint from "../../../hooks/useBreakpoint";
import ShimmerBox from "../../../utils/shimmerEffect";
import { elementProps } from "@packages/shared";

const DeviceDetailCardSkeleton = () => {
	const width = useBreakpoint();
	const isDesktop = width >= 768;

	return (
		<div {...elementProps("DeviceDetailSkeleton_Container")} className="relative" style={{ borderRadius: isDesktop ? 56 : 28 }}>
			<div
				style={{
					borderRadius: isDesktop ? 56 : 28,
					background: isDesktop ? "var(--card1, #fff)" : "transparent",
					display: "flex",
					minHeight: isDesktop ? 250 : 200,
					overflow: "hidden",
				}}
			>
				{/* ── LEFT — image panel ── */}
				<div
					className="flex items-center justify-center shrink-0"
					style={{
						width: isDesktop ? "clamp(140px, 42%, 300px)" : "45%",
						minHeight: isDesktop ? 280 : 200,
						background: isDesktop ? "var(--card2, #f7f7f5)" : "transparent",
					}}
				>
					<ShimmerBox
						className="rounded-2xl"
						style={{
							width: "100%",
							height: "100%",
						}}
					/>
				</div>

				{/* ── RIGHT — info panel ── */}
				<div
					className="flex flex-col justify-between gap-3 min-w-0"
					style={{
						flex: 1,
						padding: isDesktop ? 20 : 12,
					}}
				>
					{/* Name + badge + toggle */}
					<div className="flex items-start justify-between gap-2">
						<div className="flex flex-col gap-2 flex-1 min-w-0">
							{/* switch_name */}
							<ShimmerBox className="h-5 rounded-full w-[55%]" delay={0.05} />
							{/* switch_type */}
							<ShimmerBox className="h-3 rounded-full w-[35%]" delay={0.1} />
							{/* panel/device name */}
							<ShimmerBox className="h-3 rounded-full w-[45%]" delay={0.12} />
							{/* energy saving / temperature mode badge */}
							<ShimmerBox className="h-7 rounded-2xl w-[120px]" delay={0.15} />
						</div>

						{/* Toggle — desktop only (hidden on mobile, shown below) */}
						<ShimmerBox
							className="hidden md:block h-7.5 w-[52px] rounded-full shrink-0"
							delay={0.08}
						/>
					</div>

					{/* Level badge — fan / dimmer */}
					<div className="flex flex-col gap-1.5">
						<ShimmerBox className="h-7 rounded-full w-[70px]" delay={0.1} />
						<ShimmerBox className="h-2.5 rounded-full w-[90px]" delay={0.15} />
					</div>

					{/* Toggle — mobile (bottom-left, mirrors DeviceDetailCard) */}
					<div className="md:hidden flex flex-col items-start gap-1.5 mt-3">
						<ShimmerBox className="h-[30px] w-[52px] rounded-full" delay={0.1} />
					</div>

					{/* Analytics strip — desktop only */}
					<div
						className="hidden md:flex items-center justify-between p-3 rounded-[36px] flex-wrap gap-2"
						style={{ background: "var(--cardActive, #F5F0E8)" }}
					>
						<div className="flex items-center gap-2.5">
							{/* DurationIcon placeholder */}
							<ShimmerBox className="w-6 h-6 rounded-lg" delay={0.05} />
							<div className="flex flex-col gap-1.5">
								<ShimmerBox className="h-3 rounded-full w-[72px]" delay={0.08} />
								<ShimmerBox className="h-3.5 rounded-full w-[48px]" delay={0.12} />
							</div>
						</div>
						{/* "View Statistics" link */}
						<ShimmerBox className="h-3.5 rounded-full w-[90px]" delay={0.15} />
					</div>
				</div>
			</div>
		</div>
	);
};

export default DeviceDetailCardSkeleton;
