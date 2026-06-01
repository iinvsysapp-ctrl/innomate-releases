import { useRef, useEffect, useState, memo, useImperativeHandle, forwardRef } from "react";
import { FONT } from "../../config/fontConfig";
import { useTheme } from "@innomate/theme";
import { CircleCancelIcon, WarningIcon, elementProps } from "@packages/shared";

const HierarchyInputRowInner = forwardRef(
	(
		{
			index,
			item,
			onRemove,
			originalValue,
			onChangeText,
			onAdd,
			paddingLeft,
			autoFocus,
			onFocusChange,
			hasError = false, // ← new
			errorMessage = "Only letters, numbers and _ allowed",
		},
		ref,
	) => {
		const cardRef = useRef(null);
		const { theme } = useTheme();
		const [isFocused, setIsFocused] = useState(false);
		const [isError, setIsError] = useState(false);
		const inputRef = useRef(null);
		const hasFocusedRef = useRef(false);
		const [showTooltip, setShowTooltip] = useState(false);
		const tooltipTimerRef = useRef(null);

		useImperativeHandle(ref, () => ({
			shake: () => {
				inputRef.current?.focus();
				setIsError(true);
				setShowTooltip(true);

				setTimeout(() => {
					setIsError(false);
					setShowTooltip(false);
				}, 1800);
			},
		}));
		useEffect(() => {
			if (hasError) {
				setIsError(true);
				setShowTooltip(true);
				if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
				tooltipTimerRef.current = setTimeout(() => setShowTooltip(false), 2500);
			} else {
				setIsError(false);
				setShowTooltip(false);
			}
			return () => {
				if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
			};
		}, [hasError]);
		useEffect(() => {
			if (autoFocus && inputRef.current && !hasFocusedRef.current) {
				hasFocusedRef.current = true;
				inputRef.current.focus();
			}
		}, []);

		const handleFocus = () => {
			setIsFocused(true);
			onFocusChange?.(index, true);
		};

		const handleBlur = () => {
			setIsFocused(false);
			onFocusChange?.(index, false);
		};

		const handleRemoveClick = () => onRemove(item.id);

		const handleKeyDown = (e) => {
			if (e.key === "Enter" && onAdd) onAdd(index);
		};

		const cardBg = isFocused
			? `linear-gradient(${theme.colors.activeCard}, ${theme.colors.activeCard}), ${theme.colors.card1}`
			: theme.colors.card1;

		const borderColor = isError
			? (theme.colors.red ?? "#E05252")
			: isFocused
				? theme.colors.primaryBrand
				: "transparent";
		const errorColor = theme.colors.red ?? "#E05252";
		const errorBg = theme.colors.redSubtleBg ?? "#FEF2F2";
		return (
			<div
				{...elementProps("HierarchyInputRow_Container")}
				style={{ position: "relative", paddingLeft, zIndex: 2, isolation: "isolate" }}
			>
				<style>{`
					@keyframes shakeX {
						0%, 100% { transform: translateX(0); }
						20%       { transform: translateX(-6px); }
						40%       { transform: translateX(6px); }
						60%       { transform: translateX(-4px); }
						80%       { transform: translateX(4px); }
					}
				`}</style>
				{showTooltip && (
					<div
						style={{
							position: "absolute",
							bottom: "calc(100% - 10px)", // sits above card, overlaps row above — that's fine
							left: paddingLeft + 12,
							zIndex: 20,
							display: "flex",
							flexDirection: "column",
							alignItems: "flex-start",
							animation: "tooltipFadeIn 0.15s ease",
							pointerEvents: "none",
						}}
					>
						{/* Bubble */}
						<div
							style={{
								background: errorBg,
								border: `0.5px solid ${errorColor}`,
								borderRadius: 8,
								padding: "4px 10px",
								fontSize: 12,
								color: errorColor,
								whiteSpace: "nowrap",
								lineHeight: "18px",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							<WarningIcon />
							<p style={{ marginLeft: 6 }}>{errorMessage}</p>
						</div>
						{/* Caret pointing down */}
						<div
							style={{
								marginLeft: 14,
								width: 0,
								height: 0,
								borderLeft: "5px solid transparent",
								borderRight: "5px solid transparent",
								borderTop: `5px solid ${errorColor}`,
							}}
						/>
					</div>
				)}
				<div
					ref={cardRef}
					className="flex items-center gap-3 w-full relative h-15 md:h-18 caret-black dark:caret-white rounded-2xl md:rounded-[20px] lg:rounded-3xl"
					style={{
						background: cardBg,
						backgroundBlendMode: "normal",
						boxShadow: isError
							? `0 0 0 1.5px ${theme.colors.red ?? "#E05252"}`
							: "0 2px 20px 0 rgba(0,0,0,0.06)",
						border: `1.5px solid ${borderColor}`,
						paddingLeft: 16,
						paddingRight: 16,
						marginBottom: 16,
						position: "relative",
						zIndex: 1,
						transition: "box-shadow 0.2s, border-color 0.2s",
						animation: isError ? "shakeX 0.4s ease" : "none",
					}}
				>
					{/* Number Badge */}
					<div
						className="hidden lg:flex items-center justify-center rounded-full font-semibold shrink-0 w-7 h-7 md:w-8 md:h-8 lg:w-9 lg:h-9"
						style={{
							background: isError
								? (theme.colors.redSubtleBg ?? "#FEE2E2")
								: isFocused
									? theme.colors.avatarActive
									: theme.colors.avatarInactive,
							color: isError
								? (theme.colors.red ?? "#E05252")
								: isFocused
									? theme.colors.textButton
									: theme.colors.primaryBrand,
							transition: "background 0.2s ease, color 0.2s ease",
						}}
					>
						{String(index + 1).padStart(2, "0")}
					</div>
					{/* Text Input */}
					<input
						{...elementProps("HierarchyInputRow_Input")}
						type="text"
						ref={inputRef}
						value={item.value}
						onChange={(e) => {
							if (isError) setIsError(false);
							onChangeText && onChangeText(e.target.value, index);
						}}
						onKeyDown={handleKeyDown}
						placeholder={`Type name for Level ${index + 1}`}
						maxLength={15}
						onFocus={handleFocus}
						onBlur={handleBlur}
						className="flex-1 min-w-0 bg-transparent font-medium"
						style={{
							color: theme.colors.text,
							fontSize: FONT.BASE,
							border: "none",
							outline: "none",
						}}
					/>
					{/* Remove Button */}
					{index > 0 && (
						<button
							{...elementProps("HierarchyInputRow_RemoveClick_Button")}
							onClick={handleRemoveClick}
							className="flex items-center justify-center rounded-full shrink-0 w-6 h-6 md:w-7 md:h-7 cursor-pointer"
						>
							<CircleCancelIcon
								size={50}
								bgColor={theme.colors.redSubtleBg}
								iconColor={theme.colors.red}
							/>
						</button>
					)}
				</div>
			</div>
		);
	},
);

const HierarchyInputRow = memo(
	HierarchyInputRowInner,
	(prev, next) =>
		prev.item === next.item &&
		prev.index === next.index &&
		prev.paddingLeft === next.paddingLeft &&
		prev.originalValue === next.originalValue &&
		prev.hasError === next.hasError && // ← new
		prev.errorMessage === next.errorMessage && // ← new
		prev.onRemove === next.onRemove &&
		prev.onChangeText === next.onChangeText &&
		prev.onAdd === next.onAdd &&
		prev.onFocusChange === next.onFocusChange,
);

export default HierarchyInputRow;
