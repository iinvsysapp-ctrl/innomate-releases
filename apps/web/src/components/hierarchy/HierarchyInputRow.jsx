import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import useBreakpoint from "../../hooks/useBreakpoint";
import { FONT } from "../../config/fontConfig";
import { useTheme } from "@innomate/theme";
import { CircleCancelIcon, toastSuccess, useHierarchy } from "@packages/shared";
import DialogService from "../PopUpComponent/popUpClass";
import DeleteIcon from "@packages/shared/src/commonAssets/icons/DeleteIcon";

const HierarchyInputRow = ({
	index,
	item,
	onRemove,
	originalValue,
	onChangeText,
	onAdd,
	paddingLeft,
	rowHeight,
	autoFocus,
}) => {
	const cardRef = useRef(null);
	const [isRemoving, setIsRemoving] = useState(false);
	const { theme } = useTheme();
	const [isFocused, setIsFocused] = useState(false);
	const inputRef = useRef(null);
	const { removeLevel } = useHierarchy();

	useEffect(() => {
		if (autoFocus && inputRef.current) {
			inputRef.current.focus();
		}
	}, [autoFocus]);

	const Icon = () => {
		return (
			<div
				className="flex items-center justify-center w-14 h-14 rounded-full"
				style={{ backgroundColor: theme.colors.icon.cancelIconbg }}
			>
				<DeleteIcon height={26} width={20} color={theme.colors.icon.cancelIconColor} />
			</div>
		);
	};

	const handleRemoveClick = () => {
		if (!originalValue) {
			setIsRemoving(true);
			onRemove(item.id);
			return;
		}
		DialogService.show({
			model: 3,
			title: `Delete "${originalValue}?"`,
			desc: "This action will permanently delete this hierarchy. This cannot be undone.",
			but1Text: "Cancel",
			but2Text: "Delete",
			icon: Icon,
			but2Func: async () => {
				console.error("origggggg", originalValue);
				removeLevel(originalValue, () => {
					setIsRemoving(true);
					onRemove(item.id);
					toastSuccess(`${originalValue} level removed successfully!`);
				});
			},
			but2Variant: "danger",
		});
	};

	const handleKeyDown = (e) => {
		if (e.key === "Enter" && onAdd) onAdd(index);
	};

	const cardBg = isFocused
		? `linear-gradient(${theme.colors.activeCard}, ${theme.colors.activeCard}), ${theme.colors.card}`
		: theme.colors.card;

	return (
		<motion.div
			initial={{ opacity: 0, y: -20, scale: 0.95 }}
			animate={isRemoving ? { opacity: 0, y: -20, scale: 0.95 } : { opacity: 1, y: 0, scale: 1 }}
			transition={{ duration: 0.25 }}
			style={{
				position: "relative",
				paddingLeft,
				zIndex: 2,
				isolation: "isolate",
			}}
		>
			<div
				ref={cardRef}
				className="flex items-center gap-3 w-full relative
				h-15 md:h-18 caret-black dark:caret-white
				rounded-2xl md:rounded-[20px] lg:rounded-3xl"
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
					className="hidden lg:flex items-center justify-center rounded-full font-semibold shrink-0
					w-7 h-7 md:w-8 md:h-8 lg:w-9 lg:h-9"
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
						className="flex items-center justify-center rounded-full shrink-0
						w-6 h-6 md:w-7 md:h-7 cursor-pointer"
					>
						<CircleCancelIcon
							size={25}
							bgColor={theme.colors.icon.cancelIconbg}
							iconColor={theme.colors.icon.cancelIconColor}
						/>
					</button>
				)}
			</div>
		</motion.div>
	);
};

export default HierarchyInputRow;
