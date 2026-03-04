import { motion, AnimatePresence } from "framer-motion";
const ConfirmationModal = ({
	visible,
	onConfirm,
	onCancel,
	message,
	title,
	button1,
	button2,
	theme,
}) => (
	<AnimatePresence>
		{visible && (
			<motion.div
				className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl overflow-hidden "
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
			>
				{/* Frosted backdrop */}
				<div className="absolute inset-0 bg-white/5 backdrop-blur-sm" />

				<motion.div
					className="relative z-10 rounded-xl shadow-2xl p-6 mx-6 w-full max-w-xs "
					initial={{ scale: 0.85, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					exit={{ scale: 0.85, opacity: 0 }}
					transition={{ type: "spring", stiffness: 400, damping: 28 }}
					style={{ backgroundColor: theme.colors.inputcolors.background, color: theme.colors.text }}
				>
					<p
						className="text-gray-800 font-semibold text-base mb-1"
						style={{ color: theme.colors.text }}
					>
						{title}
					</p>
					<p className="text-gray-500 text-sm mb-5 leading-relaxed">{message}</p>

					<div className="flex flex-col gap-3 ">
						<button
							onClick={onConfirm}
							className="flex-1 w-full cursor-pointer py-2 rounded-lg bg-amber-400 hover:bg-amber-500 text-white text-sm font-semibold transition-colors"
							style={{
								background: theme.colors.button.background,
								color: theme.colors.button.primaryText,
								borderRadius: theme.buttons.borderRadius,
							}}
						>
							{button1}
						</button>
						<button
							onClick={onCancel}
							className="cursor-pointer w-full flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm font-medium transition-colors"
							style={{
								color: theme.colors.text,
								borderRadius: theme.buttons.borderRadius,
							}}
						>
							{button2}
						</button>
					</div>
				</motion.div>
			</motion.div>
		)}
	</AnimatePresence>
);
export default ConfirmationModal;
