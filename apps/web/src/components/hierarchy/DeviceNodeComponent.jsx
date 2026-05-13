import { useState } from "react";
import { FONT } from "../../config/fontConfig";
import OpenIcon from "@packages/shared/src/commonAssets/icons/OpenIcon";
import { elementProps } from "@packages/shared";

const DeviceNode = ({
	device,
	parentName,
	theme,
	onSelect,
	onInfoClick,
	isRelocateMode,
	isChecked,
	onCheck,
	isSelected, // ← add
}) => {
	const [isHover, setIsHover] = useState(false);
	const switchCount =
		device.switch_count ?? device.no_of_switches ?? device.switches?.length ?? 0;

	const handleClick = (e) => {
		e.stopPropagation();
		e.preventDefault();
		if (isRelocateMode) {
			onCheck?.();
		} else {
			onSelect?.();
		}
	};

	return (
		<div
          {...elementProps("DeviceNodeComponent_Container")}
			onClick={handleClick}
			onMouseEnter={() => setIsHover(true)}
			onMouseLeave={() => setIsHover(false)}
			className="ml-2 sm:ml-5 flex items-center gap-1.5 sm:gap-2 px-1.5 sm:px-2.5 py-2 rounded-[36px] cursor-pointer mb-0.5 transition-all duration-150"
			style={{
				backgroundColor: isSelected
					? theme.colors.primaryActive // ← same as TreeNode selected
					: isChecked
						? theme.colors.primaryActive
						: isHover
							? theme.colors.primaryHover
							: "transparent",
			}}
		>
			{/* Arrow spacer */}
			<div className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />

			{/* Checkbox — relocate mode only */}
			{isRelocateMode ? (
				<button
					{...elementProps("DeviceNodeComponent_Button1")}
					onClick={(e) => {
						e.stopPropagation();
						onCheck?.();
					}}
					className="w-4 h-4 sm:w-[18px] sm:h-[18px] rounded flex-shrink-0 flex items-center justify-center border-2 transition-all duration-150 active:scale-90"
					style={{
						backgroundColor: isChecked ? "#3b82f6" : "white",
						borderColor: isChecked ? "#3b82f6" : "#d1d5db",
					}}
				>
					{isChecked && (
						<svg
							width="9"
							height="9"
							viewBox="0 0 24 24"
							fill="none"
							stroke="white"
							strokeWidth="3.5"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<polyline points="20 6 9 17 4 12" />
						</svg>
					)}
				</button>
			) : (
				<></>
			)}

			{/* Avatar — same color logic as TreeNode */}
			<div
				className="rounded-full flex items-center justify-center font-bold shrink-0 w-7 h-7 text-[10px] sm:w-9 sm:h-9 sm:text-[11px]"
				style={{
					backgroundColor: isSelected
						? theme.colors.primaryBrand // ← selected: primary (same as TreeNode)
						: isChecked
							? theme.colors.primaryBrand
							: isHover
								? theme.colors.primaryActive
								: theme.colors.primaryHover,
					color:
						isSelected || isChecked
							? theme.colors.textButton // ← white text when selected
							: theme.colors.textSecondary,
				}}
			>
				{(device.name ?? "D")
					.split(" ")
					.map((w) => w[0])
					.join("")
					.slice(0, 2)
					.toUpperCase()}
			</div>

			{/* Name + subtitle */}
			<div className="flex-1 min-w-0">
				<p
					className="font-semibold truncate transition-colors"
					style={{
						color: isSelected ? theme.colors.primaryBrand : theme.colors.text, // ← primary color when selected
						fontSize: FONT.BASE,
					}}
				>
					{device.name ?? "Unnamed Device"}
				</p>
				<p style={{ fontSize: FONT.SECONDARY, color: theme.colors.textSecondary }}>
					{parentName}
					<span className="lg:hidden">
						<span className="mx-1">·</span>
						{switchCount} {switchCount === 1 ? "Switch" : "Switches"}
					</span>
				</p>
			</div>

			{/* Right side */}
			<div className="flex items-center justify-center gap-1 sm:gap-1.5 shrink-0">
				<span
					className="hidden lg:inline-flex rounded-full font-semibold whitespace-nowrap transition-all duration-200 px-1.5 py-0.5 sm:px-2.5 sm:py-1"
					style={{
						fontSize: FONT.SECONDARY,
						backgroundColor: isSelected ? theme.colors.primaryBrand : theme.colors.card2,
						color: isSelected ? theme.colors.textButton : theme.colors.textSecondary,
					}}
				>
					{switchCount}
					<span className="hidden sm:inline ml-1">{switchCount === 1 ? "Switch" : "Switches"}</span>
				</span>

				<button
					{...elementProps("DeviceNodeComponent_Button2")}
					onClick={(e) => {
						e.stopPropagation();
						e.preventDefault();
						onInfoClick?.();
					}}
					title="View details"
					className="lg:hidden w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-all active:scale-90"
				>
					<OpenIcon color={isSelected ? theme.colors.primaryBrand : theme.colors.textSecondary} />
				</button>
			</div>
		</div>
	);
};

export default DeviceNode;
