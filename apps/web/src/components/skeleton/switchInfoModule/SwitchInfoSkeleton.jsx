// components/switchInfo/SwitchInfoSkeleton.jsx

import ShimmerBox from "../../../utils/shimmerEffect";
import DeviceDetailCardSkeleton from "./DeviceDetailSkeleton";

const ScheduleRowSkeleton = ({ delay = 0 }) => (
	<div className="flex items-center justify-between gap-3 p-4 rounded-[20px] bg-stone-50 border border-stone-100">
		<div className="flex flex-col gap-1.5">
			<ShimmerBox className="h-[15px] w-20 rounded-lg" delay={delay} />
			<ShimmerBox className="h-3 w-28 rounded-full" delay={delay + 0.08} />
		</div>
		<ShimmerBox className="h-[26px] w-11 rounded-full shrink-0" delay={delay + 0.1} />
	</div>
);

const SwitchInfoSkeleton = () => (
	<div className="h-full w-full overflow-hidden flex flex-col">
		{/* ── Screen Header ── */}
		<div className="flex items-center justify-between px-5 py-4 flex-shrink-0 gap-3">
			<div className="flex items-center gap-3">
				<ShimmerBox className="w-9 h-9 rounded-full shrink-0" />
				<div className="space-y-1.5">
					<ShimmerBox className="h-4 w-36 rounded-full" delay={0.05} />
					<ShimmerBox className="h-2.5 w-52 rounded-full" delay={0.1} />
				</div>
			</div>
			<ShimmerBox className="w-[34px] h-[34px] rounded-full shrink-0" delay={0.05} />
		</div>

		{/* ── DESKTOP ≥ 768px — 2-column ── */}
		<div
			className="hidden md:grid flex-1 min-h-0 overflow-hidden mt-3"
			style={{
				gridTemplateColumns: "minmax(0,1fr) clamp(280px,32%,400px)",
				gap: "20px",
				padding: "0 20px 20px",
				alignItems: "stretch",
			}}
		>
			{/* Left column */}
			<div className="flex flex-col gap-4 overflow-y-auto min-h-0 pb-2">
				{/* Device Detail Card */}
				<DeviceDetailCardSkeleton />

				{/* Dimmer Slider */}
				<div className="rounded-[24px] border border-stone-100 bg-white px-5 py-[18px] flex flex-col gap-2.5">
					<div className="flex justify-between">
						<ShimmerBox className="h-3 w-20 rounded-full" delay={0.05} />
						<ShimmerBox className="h-3 w-9 rounded-full" delay={0.1} />
					</div>
					<ShimmerBox className="h-2 w-full rounded-full" delay={0.1} />
				</div>

				{/* Metrics — 3 cards */}
				<div className="grid grid-cols-3 gap-3">
					{[0, 0.08, 0.16].map((d, i) => (
						<ShimmerBox key={i} className="h-[110px] rounded-[24px]" delay={d} />
					))}
				</div>
			</div>

			{/* Right column — Schedule Panel */}
			<div className="flex flex-col rounded-[40px] border border-stone-100 bg-white p-5 gap-4 min-h-0 overflow-hidden">
				<ShimmerBox className="h-5 w-36 rounded-full" delay={0.05} />

				{/* Tabs */}
				<div className="flex gap-2 p-1.5 rounded-full bg-stone-100">
					<ShimmerBox className="flex-1 h-9 rounded-full" />
					<ShimmerBox className="flex-1 h-9 rounded-full" delay={0.08} />
				</div>

				{/* Schedule rows */}
				<div className="flex-1 flex flex-col gap-3 overflow-hidden">
					<ScheduleRowSkeleton delay={0} />
					<ScheduleRowSkeleton delay={0.1} />
					<div style={{ opacity: 0.55 }}>
						<ScheduleRowSkeleton delay={0.2} />
					</div>
				</div>

				{/* Add Schedule button */}
				<ShimmerBox className="h-[46px] w-full rounded-full" delay={0.1} />
			</div>
		</div>

		{/* ── MOBILE < 768px — single column ── */}
		<div className="md:hidden flex-1 overflow-y-auto min-h-0 px-5 pb-8">
			<div className="flex flex-col gap-4">
				{/* Device Detail Card */}
				<div className="rounded-[32px] border border-stone-100 bg-white p-5 flex flex-col gap-4">
					<div className="flex items-center gap-4">
						<ShimmerBox className="w-[72px] h-[72px] rounded-[18px] shrink-0" />
						<div className="flex-1 space-y-2">
							<ShimmerBox className="h-3 rounded-full w-2/5" delay={0.08} />
							<ShimmerBox className="h-[18px] rounded-xl w-3/5" delay={0.12} />
						</div>
						<ShimmerBox className="w-14 h-[30px] rounded-full shrink-0" delay={0.1} />
					</div>
					<div className="h-px bg-stone-100" />
					<div className="space-y-2.5">
						{[
							["w-20", "w-28"],
							["w-14", "w-24"],
							["w-24", "w-16"],
						].map(([lw, rw], i) => (
							<div key={i} className="flex justify-between">
								<ShimmerBox className={`h-3 rounded-full ${lw}`} delay={i * 0.05} />
								<ShimmerBox className={`h-3 rounded-full ${rw}`} delay={i * 0.05 + 0.05} />
							</div>
						))}
					</div>
					<div className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-stone-50">
						<div className="space-y-1.5">
							<ShimmerBox className="h-3 w-20 rounded-full" delay={0.05} />
							<ShimmerBox className="h-5 w-14 rounded-lg" delay={0.1} />
						</div>
						<ShimmerBox className="h-8 w-28 rounded-full" delay={0.15} />
					</div>
				</div>

				{/* Dimmer Slider */}
				<div className="rounded-[24px] border border-stone-100 bg-white px-5 py-[18px] flex flex-col gap-2.5">
					<div className="flex justify-between">
						<ShimmerBox className="h-3 w-20 rounded-full" delay={0.05} />
						<ShimmerBox className="h-3 w-9 rounded-full" delay={0.1} />
					</div>
					<ShimmerBox className="h-2 w-full rounded-full" delay={0.1} />
				</div>

				{/* Active Today strip */}
				<div className="rounded-3xl border border-stone-100 bg-white px-4 py-3.5 flex items-center justify-between">
					<div className="space-y-1.5">
						<ShimmerBox className="h-3 w-24 rounded-full" delay={0.05} />
						<ShimmerBox className="h-5 w-16 rounded-lg" delay={0.1} />
					</div>
					<ShimmerBox className="h-8 w-28 rounded-full" delay={0.15} />
				</div>

				{/* Smart Schedule */}
				<div className="rounded-[40px] border border-stone-100 bg-white p-5 flex flex-col gap-4">
					<ShimmerBox className="h-5 w-36 rounded-full" delay={0.05} />
					<div className="flex gap-2 p-1.5 rounded-full bg-stone-100">
						<ShimmerBox className="flex-1 h-9 rounded-full" />
						<ShimmerBox className="flex-1 h-9 rounded-full" delay={0.08} />
					</div>
					<div className="flex flex-col gap-3">
						<ScheduleRowSkeleton delay={0} />
						<ScheduleRowSkeleton delay={0.1} />
					</div>
					<ShimmerBox className="h-[46px] w-full rounded-full" delay={0.1} />
				</div>
			</div>
		</div>
	</div>
);

export default SwitchInfoSkeleton;
