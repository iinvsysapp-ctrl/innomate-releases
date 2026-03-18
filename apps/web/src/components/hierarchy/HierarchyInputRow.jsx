import { useRef, useEffect, useState, memo } from "react";
import { FONT } from "../../config/fontConfig";
import { useTheme } from "@innomate/theme";
import { CircleCancelIcon } from "@packages/shared";

const HierarchyInputRow = memo(
	({ index, item, onRemove, originalValue, onChangeText, onAdd, paddingLeft, autoFocus }) => {
		const cardRef = useRef(null);
		const { theme } = useTheme();
		const [isFocused, setIsFocused] = useState(false);
		const inputRef = useRef(null);
		const hasFocusedRef = useRef(false);

		// ✅ Only focus on mount — never re-focus when prop changes
		useEffect(() => {
			if (autoFocus && inputRef.current && !hasFocusedRef.current) {
				hasFocusedRef.current = true;
				inputRef.current.focus();
			}
		}, []);

		const handleRemoveClick = () => {
			onRemove(item.id);
		};

		const handleKeyDown = (e) => {
			if (e.key === "Enter" && onAdd) onAdd(index);
		};

		const cardBg = isFocused
			? `linear-gradient(${theme.colors.activeCard}, ${theme.colors.activeCard}), ${theme.colors.card}`
			: theme.colors.card;

		return (
			<div style={{ position: "relative", paddingLeft, zIndex: 2, isolation: "isolate" }}>
				<div
					ref={cardRef}
					className="flex items-center gap-3 w-full relative h-15 md:h-18 caret-black dark:caret-white rounded-2xl md:rounded-[20px] lg:rounded-3xl"
					style={{
						background: cardBg,
						backgroundBlendMode: "normal",
						boxShadow: "0 2px 20px 0 rgba(0,0,0,0.06)",
						paddingLeft: 16,
						paddingRight: 16,
						marginBottom: 16,
						position: "relative",
						zIndex: 1,
					}}
				>
					{/* Number Badge */}
					<div
						className="hidden lg:flex items-center justify-center rounded-full font-semibold shrink-0 w-7 h-7 md:w-8 md:h-8 lg:w-9 lg:h-9"
						style={{
							background: isFocused ? theme.colors.avatarActive : theme.colors.avatarInactive,
							color: isFocused ? theme.colors.textOnPrimary : theme.colors.primary,
							transition: "background 0.2s ease",
						}}
					>
						{String(index + 1).padStart(2, "0")}
					</div>

					{/* Text Input */}
					<input
						type="text"
						ref={inputRef}
						value={item.value}
						onChange={(e) => onChangeText && onChangeText(e.target.value, index)}
						onKeyDown={handleKeyDown}
						placeholder={`Type name for Level ${index + 1}`}
						maxLength={15}
						onFocus={() => setIsFocused(true)}
						onBlur={() => setIsFocused(false)}
						className="flex-1 min-w-0 bg-transparent font-medium"
						style={{
							color: theme.colors.text,
							fontSize: FONT.BASE,
							border: "none",
							"--placeholder-color": theme.colors.textSecondary,
						}}
					/>

					{/* Remove Button */}
					{index > 0 && (
						<button
							onClick={handleRemoveClick}
							className="flex items-center justify-center rounded-full shrink-0 w-6 h-6 md:w-7 md:h-7 cursor-pointer"
						>
							<CircleCancelIcon
								size={25}
								bgColor={theme.colors.icon.cancelIconbg}
								iconColor={theme.colors.icon.cancelIconColor}
							/>
						</button>
					)}
				</div>
			</div>
		);
	},
	// ✅ Custom comparator — ignore autoFocus/rowHeight, only re-render when data changes
	(prev, next) =>
		prev.item === next.item &&
		prev.index === next.index &&
		prev.paddingLeft === next.paddingLeft &&
		prev.originalValue === next.originalValue &&
		prev.onRemove === next.onRemove &&
		prev.onChangeText === next.onChangeText &&
		prev.onAdd === next.onAdd,
);

export default HierarchyInputRow;
