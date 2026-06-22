import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { useNavigate } from "react-router-dom";
import { FONT } from "../../../config/fontConfig";
import { ROUTE_PATHS } from "../../../routes/routePaths";
import { elementProps } from "@packages/shared";
import ReportMobile from "./ReportMobile";

const FAQ_DATA = [
	{
		question: "Does the Smart switch board track energy usage?",
		answer:
			"Yes. It shows real-time and history of power consumption data, helping you monitor and reduce your energy usage efficiently.",
	},
	{
		question: "Can I control the smart switch board remotely?",
		answer:
			"Yes, you can control the socket using the mobile app via Wi-Fi from anywhere in the world.",
	},
	{
		question: "Does the smart switch board support scheduling?",
		answer:
			"Yes, you can set timers and schedules through the app easily — daily, weekly, or custom intervals.",
	},
	{
		question: "Can I monitor power consumption?",
		answer:
			"Yes, the smart switch board provides real-time energy usage data, helping you track your power consumption at a glance.",
	},
	{
		question: "Will the settings be saved after a power outage?",
		answer:
			"Yes, the smart switch board saves your settings and resumes normal operation once power is restored automatically.",
	},
];

// ── Icons ──────────────────────────────────────────────────
const ArrowLeft = () => (
	<svg
		className="w-5 h-5"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<path d="M19 12H5M12 5l-7 7 7 7" />
	</svg>
);

const ChevronIcon = ({ open }) => (
	<motion.svg
		animate={{ rotate: open ? 180 : 0 }}
		transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
		width="15"
		height="15"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
	>
		<polyline points="6 9 12 15 18 9" />
	</motion.svg>
);

const MailIcon = () => (
	<svg
		width="15"
		height="15"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
	>
		<rect x="2" y="4" width="20" height="16" rx="2" />
		<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
	</svg>
);

const DocIcon = () => (
	<svg
		width="15"
		height="15"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
	>
		<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
		<polyline points="14 2 14 8 20 8" />
	</svg>
);

const ArrowIcon = () => (
	<svg
		width="13"
		height="13"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
	>
		<line x1="5" y1="12" x2="19" y2="12" />
		<polyline points="12 5 19 12 12 19" />
	</svg>
);

const BugIcon = () => (
	<svg
		width="15"
		height="15"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
	>
		<path d="M8 2l1.88 1.88M14.12 3.88 16 2M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" />
		<path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6z" />
		<path d="M12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2 1.5-3.4 2.68-3.8M20.97 5c0 2.1-1.6 3.8-3.53 4M22 13h-4M17.32 17.2C18.5 17.6 20 19 20 21" />
	</svg>
);

// ── Variants ───────────────────────────────────────────────
const pageVariants = {
	hidden: { opacity: 0, y: 24 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
	exit: { opacity: 0, y: -16, transition: { duration: 0.25 } },
};

// ── Component ──────────────────────────────────────────────
export default function HelpSupportMobile({ onBack, theme }) {
	const [openIndex, setOpenIndex] = useState(null);
	const [showReport, setShowReport] = useState(false);
	const navigate = useNavigate();

	const toggle = (i) => setOpenIndex(i === openIndex ? null : i);

	if (showReport) {
		return <ReportMobile onBack={() => setShowReport(false)} theme={theme} />;
	}

	return (
		<motion.div
			key="helpsupport"
			variants={pageVariants}
			initial="hidden"
			animate="visible"
			exit="exit"
			className="absolute inset-0 z-30 flex flex-col"
			style={{ backgroundColor: theme.colors.background, paddingTop: 54 }}
		>
			{/* ── Header ── */}
			<div className="flex items-center justify-between px-5 pb-6 mt-4">
				<button onClick={onBack} style={{ color: theme.colors.textPrimary }}>
					<ArrowLeft />
				</button>
				<h2
					className="font-bold"
					style={{ fontSize: FONT.SCREENTITLE, color: theme.colors.textPrimary }}
				>
					Help & Support
				</h2>
				<div style={{ width: 20 }} />
			</div>

			{/* ── Scrollable body ── */}
			<div
				className="flex-1 overflow-y-auto px-5 pb-8"
				style={{ display: "flex", flexDirection: "column", gap: 16 }}
			>
				{/* FAQ */}
				<div>
					<p
						className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-3 px-1"
						style={{ color: theme.colors.textSecondary }}
					>
						Frequently Asked Questions
					</p>

					<div style={{ background: theme.colors.card1, borderRadius: 16, overflow: "hidden" }}>
						{FAQ_DATA.map((item, i) => {
							const isOpen = openIndex === i;
							return (
								<div
									key={i}
									style={{
										borderBottom:
											i < FAQ_DATA.length - 1 ? `1px solid ${theme.colors.divider1}` : "none",
									}}
								>
									<motion.button
										onClick={() => toggle(i)}
										whileTap={{ scale: 0.995 }}
										style={{
											width: "100%",
											background: "transparent",
											border: "none",
											cursor: "pointer",
											padding: "14px 16px",
											display: "flex",
											alignItems: "center",
											justifyContent: "space-between",
											gap: 12,
											textAlign: "left",
										}}
									>
										<span
											style={{
												fontSize: 13,
												fontWeight: isOpen ? 600 : 400,
												color: isOpen ? theme.colors.textPrimary : theme.colors.textSecondary,
												lineHeight: 1.5,
												flex: 1,
												transition: "color 0.2s, font-weight 0.2s",
											}}
										>
											{item.question}
										</span>
										<span
											style={{
												color: theme.colors.primaryBrand,
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
												flexShrink: 0,
											}}
										>
											<ChevronIcon open={isOpen} />
										</span>
									</motion.button>

									<AnimatePresence initial={false}>
										{isOpen && (
											<motion.div
												key="ans"
												initial={{ height: 0, opacity: 0 }}
												animate={{ height: "auto", opacity: 1 }}
												exit={{ height: 0, opacity: 0 }}
												transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
												style={{ overflow: "hidden" }}
											>
												<p
													style={{
														margin: 0,
														padding: "0 16px 14px",
														fontSize: 13,
														color: theme.colors.textSecondary,
														lineHeight: 1.7,
													}}
												>
													{item.answer}
												</p>
											</motion.div>
										)}
									</AnimatePresence>
								</div>
							);
						})}

						{/* View full guide */}
						<motion.button
							whileTap={{ scale: 0.99 }}
							onClick={() => navigate(ROUTE_PATHS.USER_GUIDE)}
							style={{
								width: "100%",
								background: "transparent",
								border: "none",
								borderTop: `1px solid ${theme.colors.divider1}`,
								cursor: "pointer",
								padding: "13px 16px",
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								color: theme.colors.primaryBrand,
								fontSize: 13,
								fontWeight: 500,
							}}
						>
							<span>More help? View full guide.</span>
							<ArrowIcon />
						</motion.button>
					</div>
				</div>

				{/* Contact Support */}
				<div style={{ background: theme.colors.card1, borderRadius: 16, padding: "16px 14px" }}>
					<p className="font-semibold text-sm mb-1" style={{ color: theme.colors.textPrimary }}>
						Contact Support
					</p>
					<p style={{ fontSize: 12, color: theme.colors.textSecondary, margin: "0 0 2px" }}>
						Email Us
					</p>
					<p
						style={{
							fontSize: 13,
							fontWeight: 600,
							color: theme.colors.primaryBrand,
							margin: "0 0 10px",
						}}
					>
						support@iinvsys.com
					</p>
					<motion.button
						whileTap={{ scale: 0.97 }}
						onClick={() => (window.location.href = "mailto:support@iinvsys.com?subject=Queries")}
						style={{
							width: "100%",
							background: theme.colors.primaryBrand,
							color: theme.colors.textButton,
							border: "none",
							borderRadius: 30,
							padding: "10px 0",
							fontSize: 13,
							fontWeight: 700,
							cursor: "pointer",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							gap: 7,
						}}
					>
						<MailIcon />
						Send Message
					</motion.button>
				</div>

				{/* Warranty */}
				<div style={{ background: theme.colors.card1, borderRadius: 16, padding: "16px 14px" }}>
					<p className="font-semibold text-sm mb-1" style={{ color: theme.colors.textPrimary }}>
						Warranty Information
					</p>
					<p
						style={{
							fontSize: 12.5,
							color: theme.colors.textSecondary,
							lineHeight: 1.6,
							margin: "0 0 12px",
						}}
					>
						All Sanctuary IoT devices are covered by our 24-month premium hardware guarantee.
					</p>
					<motion.button
						whileTap={{ scale: 0.97 }}
						onClick={() => window.open("https://iinvsys.com/productregistration")}
						style={{
							width: "100%",
							background: "transparent",
							color: theme.colors.primaryBrand,
							border: `1.5px solid ${theme.colors.primaryBrand}44`,
							borderRadius: 30,
							padding: "10px 0",
							fontSize: 13,
							fontWeight: 600,
							cursor: "pointer",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							gap: 7,
						}}
					>
						<DocIcon />
						File Warranty Claim
						<ArrowIcon />
					</motion.button>
				</div>

				{/* Report CTA */}
				<div style={{ textAlign: "center", paddingTop: 4, paddingBottom: 8 }}>
					<p
						style={{
							fontSize: 12,
							color: theme.colors.textSecondary,
							lineHeight: 1.7,
							marginBottom: 14,
						}}
					>
						Facing an issue? Let us know and we'll get it sorted.
					</p>
					<motion.button
						whileTap={{ scale: 0.97 }}
						onClick={() => setShowReport(true)}
						style={{
							width: "100%",
							background: theme.colors.primaryBrand,
							color: theme.colors.textButton,
							border: "none",
							borderRadius: 30,
							padding: "13px 0",
							fontSize: 13,
							fontWeight: 700,
							cursor: "pointer",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							gap: 8,
						}}
					>
						<BugIcon />
						Help with more info
					</motion.button>
				</div>
			</div>
		</motion.div>
	);
}
