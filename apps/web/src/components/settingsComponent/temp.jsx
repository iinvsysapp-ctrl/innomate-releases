import { useState } from "react";
// eslint-disable-next-line no-unused-vars -- motion.div / motion.* in JSX
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import Report from "./Report";

const FAQ_DATA = [
	{
		question: "Does the Smart switch board track energy usage?",
		answer:
			"Yes. It shows real-time and history of power consumption data, helping you monitor and reduce your energy usage.",
	},
	{
		question: "Can I control the smart switch board remotely?",
		answer: "Yes, you can control the socket using the mobile app via Wi-Fi from anywhere.",
	},
	{
		question: "Does the smart switch board support scheduling?",
		answer: "Yes, you can set timers and schedules through the app easily.",
	},
	{
		question: "Can I monitor power consumption?",
		answer:
			"Yes, the smart switch board provides real-time energy usage data, helping you track your power consumption.",
	},
	{
		question: "Will the settings be saved after a power outage?",
		answer:
			"Yes, the smart switch board saves your settings and resumes normal operation once power is restored.",
	},
];

const ChevronDown = () => (
	<svg
		width="18"
		height="18"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<polyline points="6 9 12 15 18 9" />
	</svg>
);

const MailIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<rect x="2" y="4" width="20" height="16" rx="2" />
		<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
	</svg>
);

const DocumentIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
		<polyline points="14 2 14 8 20 8" />
		<line x1="16" y1="13" x2="8" y2="13" />
		<line x1="16" y1="17" x2="8" y2="17" />
	</svg>
);

const ArrowRight = () => (
	<svg
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<line x1="5" y1="12" x2="19" y2="12" />
		<polyline points="12 5 19 12 12 19" />
	</svg>
);

const containerVariants = {
	hidden: {},
	visible: {
		transition: { staggerChildren: 0.09, delayChildren: 0.15 },
	},
};

const itemVariants = {
	hidden: { opacity: 0, y: 22 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export default function Helpsupport() {
	const [expandedIndex, setExpandedIndex] = useState(null);
	import { useState } from "react";
// eslint-disable-next-line no-unused-vars -- motion.div / motion.* in JSX
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import Report from "./Report";
import { elementProps } from "@packages/shared";

const FAQ_DATA = [
	{
		question: "Does the Smart switch board track energy usage?",
		answer:
			"Yes. It shows real-time and history of power consumption data, helping you monitor and reduce your energy usage.",
	},
	{
		question: "Can I control the smart switch board remotely?",
		answer: "Yes, you can control the socket using the mobile app via Wi-Fi from anywhere.",
	},
	{
		question: "Does the smart switch board support scheduling?",
		answer: "Yes, you can set timers and schedules through the app easily.",
	},
	{
		question: "Can I monitor power consumption?",
		answer:
			"Yes, the smart switch board provides real-time energy usage data, helping you track your power consumption.",
	},
	{
		question: "Will the settings be saved after a power outage?",
		answer:
			"Yes, the smart switch board saves your settings and resumes normal operation once power is restored.",
	},
];

const ChevronDown = () => (
	<svg
		width="18"
		height="18"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<polyline points="6 9 12 15 18 9" />
	</svg>
);

const MailIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<rect x="2" y="4" width="20" height="16" rx="2" />
		<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
	</svg>
);

const DocumentIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
		<polyline points="14 2 14 8 20 8" />
		<line x1="16" y1="13" x2="8" y2="13" />
		<line x1="16" y1="17" x2="8" y2="17" />
	</svg>
);

const ArrowRight = () => (
	<svg
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<line x1="5" y1="12" x2="19" y2="12" />
		<polyline points="12 5 19 12 12 19" />
	</svg>
);

const containerVariants = {
	hidden: {},
	visible: {
		transition: { staggerChildren: 0.09, delayChildren: 0.15 },
	},
};

const itemVariants = {
	hidden: { opacity: 0, y: 22 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export default function Helpsupport() {
	const [expandedIndex, setExpandedIndex] = useState(null);
	const [showReport, setShowReport] = useState(false);
	const { theme } = useTheme();

	const toggleExpand = (index) => {
		setExpandedIndex(index === expandedIndex ? null : index);
	};

	if (showReport) {
		return (
			<div
          {...elementProps("temp_Container")} className="min-h-screen w-full">
				<Report onBack={() => setShowReport(false)} />
			</div>
		);
	}

	return (
		<div className="min-h-screen  ">
			<div className="fixed inset-0 pointer-events-none overflow-hidden"></div>

			<div className="relative w-full  pb-10">
				{/* Header */}
				<motion.div
					initial={{ opacity: 0, y: -20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
					className="flex items-center gap-3 pb-8"
				>
					<h1
						className=" font-semibold tracking-wide "
						style={{
							letterSpacing: "0.04em",
							color: theme.colors.textPrimary,
							fontSize: FONT.LARGE,
						}}
					>
						Help & Support
					</h1>
				</motion.div>

				<motion.div
					variants={containerVariants}
					initial="hidden"
					animate="visible"
					className="space-y-10 "
				>
					{/* FAQ Section */}
					<motion.section variants={itemVariants}>
						<h2
							className="text-lg font-semibold  mb-5 tracking-wide"
							style={{ fontSize: FONT.SECONDARY, color: theme.colors.textPrimary }}
						>
							FAQ
						</h2>

						<div
							style={{ border: 1, borderColor: theme.colors.primaryBrand }}
							className="rounded-2xl overflow-hidden  bg-white/55 backdrop-blur-sm shadow-sm divide-y divide-amber-100"
						>
							{FAQ_DATA.map((item, index) => (
								<div key={index}>
									<motion.button
										className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-amber-50/60 transition-colors"
										onClick={() => toggleExpand(index)}
										whileTap={{ scale: 0.99 }}
									>
										<span
											className="text-sm text-stone-700 flex-1 pr-4 leading-snug"
											style={{ color: theme.colors.textPrimary }}
										>
											{item.question}
										</span>
										<motion.span
											animate={{ rotate: expandedIndex === index ? 180 : 0 }}
											transition={{ duration: 0.28, ease: "easeInOut" }}
											className="shrink-0"
											style={{ color: theme.colors.primaryBrand }}
										>
											<ChevronDown />
										</motion.span>
									</motion.button>

									<AnimatePresence initial={false}>
										{expandedIndex === index && (
											<motion.div
												key="answer"
												initial={{ height: 0, opacity: 0 }}
												animate={{ height: "auto", opacity: 1 }}
												exit={{ height: 0, opacity: 0 }}
												transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
												className="overflow-hidden"
											>
												<p
													className="px-5 pb-4 text-sm text-stone-500 leading-relaxed"
													style={{ color: theme.colors.textPrimary }}
												>
													{item.answer}
												</p>
											</motion.div>
										)}
									</AnimatePresence>
								</div>
							))}

							{/* View full guide row */}
							<motion.button
								className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-amber-50/60 transition-colors group"
								whileTap={{ scale: 0.99 }}
							>
								<span
									className="text-sm  font-medium flex-1"
									style={{ fontSize: FONT.SECONDARY, color: theme.colors.primaryBrand }}
								>
									More help? View full guide.
								</span>
								<motion.span
									style={{ color: theme.colors.primaryBrand }}
									className=""
									animate={{ x: 0 }}
									whileHover={{ x: 3 }}
								>
									<ArrowRight />
								</motion.span>
							</motion.button>
						</div>
					</motion.section>

					{/* Contact Support Section */}
					<motion.section variants={itemVariants}>
						<h2
							className="text-lg font-bold  mb-5 tracking-wide"
							style={{ fontSize: FONT.SECONDARY, color: theme.colors.textPrimary }}
						>
							Contact Support
						</h2>

						<motion.button
							whileHover={{ scale: 1.015, y: -1 }}
							whileTap={{ scale: 0.98 }}
							onClick={() => (window.location.href = "mailto:support@iinvsys.com?subject=Queries")}
							className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-white shadow-md transition-shadow hover:shadow-lg"
							style={{
								background: theme.colors.primaryBrand,

								color: theme.colors.textButton,
							}}
						>
							<span className="shrink-0 opacity-90">
								<MailIcon />
							</span>
							<span
								className="flex-1 text-left text-sm font-medium"
								style={{ fontSize: FONT.SECONDARY, color: theme.colors.textButton }}
							>
								Email us
							</span>
							<span
								className="text-sm opacity-80"
								style={{ fontSize: FONT.SECONDARY, color: theme.colors.textButton }}
							>
								support@iinvsys.com
							</span>
						</motion.button>
					</motion.section>

					{/* Warranty Section */}
					<motion.section variants={itemVariants}>
						<h2
							className="text-lg font-bold  mb-5 tracking-wide"
							style={{ fontSize: FONT.SECONDARY, color: theme.colors.textPrimary }}
						>
							Warranty Information
						</h2>

						<motion.button
							whileHover={{ scale: 1.015, y: -1 }}
							whileTap={{ scale: 0.98 }}
							onClick={() => window.open("https://iinvsys.com/productregistration")}
							style={{ borderColor: theme.colors.primaryBrand }}
							className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl border  bg-white/60 "
						>
							<span style={{ color: theme.colors.primaryBrand }} className="shrink-0 ">
								<DocumentIcon />
							</span>
							<span
								className="flex-1 text-left text-sm text-stone-500"
								style={{ fontSize: FONT.SECONDARY, color: theme.colors.textPrimary }}
							>
								File Warranty claim
							</span>
							<span style={{ color: theme.colors.primaryBrand }} className="text-amber-600">
								<ArrowRight />
							</span>
						</motion.button>
					</motion.section>

					{/* Footer CTA */}
					<motion.div variants={itemVariants} className="pt-2 pb-4 text-center space-y-5">
						<p
							className="text-sm  leading-relaxed px-4"
							style={{ fontSize: FONT.SECONDARY, color: theme.colors.textSecondary }}
						>
							We are constantly improving our application and we value your precious feedbacks. If you
							are facing any issue while using our application, please write to us.
						</p>

						<motion.button
							type="button"
							whileHover={{ scale: 1.03, y: -2 }}
							whileTap={{ scale: 0.97 }}
							onClick={() => setShowReport(true)}
							className="w-full py-4 rounded-2xl text-base font-semibold shadow-lg hover:shadow-xl transition-shadow"
							style={{
								background: theme.colors.primaryBrand,
								fontSize: FONT.SECONDARY,
								letterSpacing: "0.03em",
								color: theme.colors.textButton,
							}}
						>
							Help with more info
						</motion.button>
					</motion.div>
				</motion.div>
			</div>
		</div>
	);
}
	const { theme } = useTheme();

	const toggleExpand = (index) => {
		setExpandedIndex(index === expandedIndex ? null : index);
	};

	if (showReport) {
		return (
			<div className="min-h-screen w-full">
				<Report onBack={() => setShowReport(false)} />
			</div>
		);
	}

	return (
		<div className="min-h-screen  ">
			<div className="fixed inset-0 pointer-events-none overflow-hidden"></div>

			<div className="relative w-full  pb-10">
				{/* Header */}
				<motion.div
					initial={{ opacity: 0, y: -20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
					className="flex items-center gap-3 pb-8"
				>
					<h1
						className=" font-semibold tracking-wide "
						style={{
							letterSpacing: "0.04em",
							color: theme.colors.textPrimary,
							fontSize: FONT.LARGE,
						}}
					>
						Help & Support
					</h1>
				</motion.div>

				<motion.div
					variants={containerVariants}
					initial="hidden"
					animate="visible"
					className="space-y-10 "
				>
					{/* FAQ Section */}
					<motion.section variants={itemVariants}>
						<h2
							className="text-lg font-semibold  mb-5 tracking-wide"
							style={{ fontSize: FONT.SECONDARY, color: theme.colors.textPrimary }}
						>
							FAQ
						</h2>

						<div
							style={{ border: 1, borderColor: theme.colors.primaryBrand }}
							className="rounded-2xl overflow-hidden  bg-white/55 backdrop-blur-sm shadow-sm divide-y divide-amber-100"
						>
							{FAQ_DATA.map((item, index) => (
								<div key={index}>
									<motion.button
										className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-amber-50/60 transition-colors"
										onClick={() => toggleExpand(index)}
										whileTap={{ scale: 0.99 }}
									>
										<span
											className="text-sm text-stone-700 flex-1 pr-4 leading-snug"
											style={{ color: theme.colors.textPrimary }}
										>
											{item.question}
										</span>
										<motion.span
											animate={{ rotate: expandedIndex === index ? 180 : 0 }}
											transition={{ duration: 0.28, ease: "easeInOut" }}
											className="shrink-0"
											style={{ color: theme.colors.primaryBrand }}
										>
											<ChevronDown />
										</motion.span>
									</motion.button>

									<AnimatePresence initial={false}>
										{expandedIndex === index && (
											<motion.div
												key="answer"
												initial={{ height: 0, opacity: 0 }}
												animate={{ height: "auto", opacity: 1 }}
												exit={{ height: 0, opacity: 0 }}
												transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
												className="overflow-hidden"
											>
												<p
													className="px-5 pb-4 text-sm text-stone-500 leading-relaxed"
													style={{ color: theme.colors.textPrimary }}
												>
													{item.answer}
												</p>
											</motion.div>
										)}
									</AnimatePresence>
								</div>
							))}

							{/* View full guide row */}
							<motion.button
								className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-amber-50/60 transition-colors group"
								whileTap={{ scale: 0.99 }}
							>
								<span
									className="text-sm  font-medium flex-1"
									style={{ fontSize: FONT.SECONDARY, color: theme.colors.primaryBrand }}
								>
									More help? View full guide.
								</span>
								<motion.span
									style={{ color: theme.colors.primaryBrand }}
									className=""
									animate={{ x: 0 }}
									whileHover={{ x: 3 }}
								>
									<ArrowRight />
								</motion.span>
							</motion.button>
						</div>
					</motion.section>

					{/* Contact Support Section */}
					<motion.section variants={itemVariants}>
						<h2
							className="text-lg font-bold  mb-5 tracking-wide"
							style={{ fontSize: FONT.SECONDARY, color: theme.colors.textPrimary }}
						>
							Contact Support
						</h2>

						<motion.button
							whileHover={{ scale: 1.015, y: -1 }}
							whileTap={{ scale: 0.98 }}
							onClick={() => (window.location.href = "mailto:support@iinvsys.com?subject=Queries")}
							className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-white shadow-md transition-shadow hover:shadow-lg"
							style={{
								background: theme.colors.primaryBrand,

								color: theme.colors.textButton,
							}}
						>
							<span className="shrink-0 opacity-90">
								<MailIcon />
							</span>
							<span
								className="flex-1 text-left text-sm font-medium"
								style={{ fontSize: FONT.SECONDARY, color: theme.colors.textButton }}
							>
								Email us
							</span>
							<span
								className="text-sm opacity-80"
								style={{ fontSize: FONT.SECONDARY, color: theme.colors.textButton }}
							>
								support@iinvsys.com
							</span>
						</motion.button>
					</motion.section>

					{/* Warranty Section */}
					<motion.section variants={itemVariants}>
						<h2
							className="text-lg font-bold  mb-5 tracking-wide"
							style={{ fontSize: FONT.SECONDARY, color: theme.colors.textPrimary }}
						>
							Warranty Information
						</h2>

						<motion.button
							whileHover={{ scale: 1.015, y: -1 }}
							whileTap={{ scale: 0.98 }}
							onClick={() => window.open("https://iinvsys.com/productregistration")}
							style={{ borderColor: theme.colors.primaryBrand }}
							className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl border  bg-white/60 "
						>
							<span style={{ color: theme.colors.primaryBrand }} className="shrink-0 ">
								<DocumentIcon />
							</span>
							<span
								className="flex-1 text-left text-sm text-stone-500"
								style={{ fontSize: FONT.SECONDARY, color: theme.colors.textPrimary }}
							>
								File Warranty claim
							</span>
							<span style={{ color: theme.colors.primaryBrand }} className="text-amber-600">
								<ArrowRight />
							</span>
						</motion.button>
					</motion.section>

					{/* Footer CTA */}
					<motion.div variants={itemVariants} className="pt-2 pb-4 text-center space-y-5">
						<p
							className="text-sm  leading-relaxed px-4"
							style={{ fontSize: FONT.SECONDARY, color: theme.colors.textSecondary }}
						>
							We are constantly improving our application and we value your precious feedbacks. If you
							are facing any issue while using our application, please write to us.
						</p>

						<motion.button
							type="button"
							whileHover={{ scale: 1.03, y: -2 }}
							whileTap={{ scale: 0.97 }}
							onClick={() => setShowReport(true)}
							className="w-full py-4 rounded-2xl text-base font-semibold shadow-lg hover:shadow-xl transition-shadow"
							style={{
								background: theme.colors.primaryBrand,
								fontSize: FONT.SECONDARY,
								letterSpacing: "0.03em",
								color: theme.colors.textButton,
							}}
						>
							Help with more info
						</motion.button>
					</motion.div>
				</motion.div>
			</div>
		</div>
	);
}
