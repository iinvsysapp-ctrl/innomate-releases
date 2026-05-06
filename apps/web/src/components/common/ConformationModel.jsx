import { motion, AnimatePresence, color } from "framer-motion";
import { elementProps } from "@packages/shared";
const ConfirmationModal = ({
	visible,
	onConfirm,
	onCancel,
	message,
	title,
	button1,
	button2 = null,
	theme,
	icon,
	className,
}) => (
	<AnimatePresence>
		{visible && (
			<motion.div
				{...elementProps("ConfirmationModal_Container")}
				className={`absolute inset-0 z-10 flex items-center justify-center rounded-2xl overflow-hidden ${className || ""}`}
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
			>
				{/* Frosted backdrop */}
				<div className="absolute inset-0 bg-white/5 backdrop-blur-sm" />

				<motion.div
					className="relative z-10 rounded-xl flex items-center flex-col shadow-2xl p-6 mx-6 w-full max-w-xs "
					initial={{ scale: 0.85, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					exit={{ scale: 0.85, opacity: 0 }}
					transition={{ type: "spring", stiffness: 400, damping: 28 }}
					style={{ backgroundColor: theme.colors.card1, color: theme.colors.textPrimary }}
				>
					{icon && (
						<div
							className="  p-2 rounded-full"
							style={{
								backgroundColor: theme.colors.card2,
								color: theme.colors.red,
							}}
						>
							<div className="">{icon}</div>
						</div>
					)}
					<p
						className="text-gray-800 font-semibold text-base mb-1"
						style={{ color: theme.colors.text }}
					>
						{title}
					</p>
					<p
						style={{ color: theme.colors.textSecondary }}
						className=" text-sm mb-5 leading-relaxed"
					>
						{message}
					</p>

					<div className="flex gap-3 w-full ">
						{button2 && (
							<button
								{...elementProps("ConfirmationModal_CancelButton")}
								onClick={onCancel}
								className="cursor-pointer w-full flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm font-medium transition-colors"
								style={{
									color: theme.colors.textPrimary,
									borderRadius: theme.buttons.borderRadius,
								}}
							>
								{button2}
							</button>
						)}
						{button1 && (
							<button
								{...elementProps("ConfirmationModal_ConfirmButton")}
								onClick={onConfirm}
								className="flex-1 w-full cursor-pointer py-2 rounded-lg  text-white text-sm font-semibold transition-colors"
								style={{
									background: theme.colors.red,
									color: theme.colors.textButton,
									borderRadius: theme.buttons.borderRadius,
								}}
							>
								{button1}
							</button>
						)}
					</div>
				</motion.div>
			</motion.div>
		)}
	</AnimatePresence>
);
export default ConfirmationModal;
