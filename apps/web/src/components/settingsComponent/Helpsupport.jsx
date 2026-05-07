import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import Report from "./Report";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { elementProps } from "@packages/shared";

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

const ChevronIcon = ({ open }) => (
	<motion.svg
		animate={{ rotate: open ? 180 : 0 }}
		transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
		style={{ color: "#c9a84c" }}
	>
		<polyline points="6 9 12 15 18 9" />
	</motion.svg>
);

const MailSVG = () => (
	<svg
		width="18"
		height="18"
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

const DocSVG = () => (
	<svg
		width="18"
		height="18"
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

const ArrowSVG = () => (
	<svg
		width="14"
		height="14"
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

const BugSVG = () => (
	<svg
		width="18"
		height="18"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d="M8 2l1.88 1.88M14.12 3.88 16 2M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" />
		<path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6z" />
		<path d="M12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2 1.5-3.4 2.68-3.8M20.97 5c0 2.1-1.6 3.8-3.53 4M22 13h-4M17.32 17.2C18.5 17.6 20 19 20 21" />
	</svg>
);

const stagger = {
	hidden: {},
	visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const fadeUp = {
	hidden: { opacity: 0, y: 18 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

export default function HelpSupport({ onReportClick }) {
	const [openIndex, setOpenIndex] = useState(null);

	const { theme } = useTheme();
	const navigate = useNavigate();
	const [showReport, setShowReport] = useState(false);

	const toggle = (i) => setOpenIndex(i === openIndex ? null : i);
	if (showReport) {
		return (
			<div
          {...elementProps("Helpsupport_Container")} className="min-h-screen w-full">
				<Report onBack={() => setShowReport(false)} />
			</div>
		);
	}
	return (
		<div
			style={{
				minHeight: "100vh",
				width: "100%",
				background: theme.colors.background,
				color: theme.colors.textPrimary,
			}}
		>
			{/* Page Header */}
			<motion.div
				initial={{ opacity: 0, y: -16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
				style={{ marginBottom: 36 }}
			>
				<h1
					style={{
						fontSize: 26,
						fontWeight: 700,
						letterSpacing: "-0.02em",
						margin: 0,
						color: theme.colors.textPrimary,
					}}
				>
					Help & Support
				</h1>
				<p
					style={{
						fontSize: 13.5,
						color: theme.colors.textSecondary,
						marginTop: 6,
						letterSpacing: "0.01em",
					}}
				>
					Find answers and get support for your devices and settings
				</p>
			</motion.div>

			<motion.div
				variants={stagger}
				initial="hidden"
				animate="visible"
				style={{ display: "flex", flexDirection: "column", gap: 36 }}
			>
				{/* FAQ */}
				<motion.section variants={fadeUp}>
					<h2
						style={{
							fontSize: 13,
							fontWeight: 600,
							letterSpacing: "0.1em",
							textTransform: "uppercase",
							color: "#7a7672",
							marginBottom: 14,
						}}
					>
						Frequently Asked Questions
					</h2>

					<div
						style={{
							background: theme.colors.card1,
							borderRadius: 16,
							// border: "1px solid #2a2a2e",
							overflow: "hidden",
						}}
					>
						{FAQ_DATA.map((item, i) => {
							const isOpen = openIndex === i;
							const isLast = i === FAQ_DATA.length - 1;
							return (
								<div
									key={i}
									// style={{
									// 	borderBottom: isLast ? "none" : "1px solid #222226",
									// }}
								>
									<motion.button
										onClick={() => toggle(i)}
										whileTap={{ scale: 0.995 }}
										style={{
											width: "100%",
											background: "transparent",
											border: "none",
											cursor: "pointer",
											padding: "16px 20px",
											display: "flex",
											alignItems: "center",
											justifyContent: "space-between",
											gap: 12,
											textAlign: "left",
											transition: "background 0.2s ease",
										}}
									>
										<span
											style={{
												fontSize: 14,
												fontWeight: isOpen ? 600 : 400,
												color: isOpen ? theme.colors.textPrimary : theme.colors.textSecondarys,
												lineHeight: 1.5,
												flex: 1,
												transition: "color 0.2s, font-weight 0.2s",
											}}
										>
											{item.question}
										</span>

										{/* Animated indicator pill */}
										<span
											style={{
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
												width: 28,
												height: 28,
												borderRadius: 8,
												// background: isOpen ? "#c9a84c18" : "#2a2a2e",
												flexShrink: 0,
												transition: "background 0.25s ease",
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
												transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
												style={{ overflow: "hidden" }}
											>
												<motion.p
													initial={{ y: -6, opacity: 0 }}
													animate={{ y: 0, opacity: 1 }}
													exit={{ y: -4, opacity: 0 }}
													transition={{ duration: 0.25, delay: 0.05 }}
													style={{
														margin: 0,
														padding: "0 20px 18px 20px",
														fontSize: 13.5,
														color: theme.colors.textSecondary,
														lineHeight: 1.7,
													}}
												>
													{item.answer}
												</motion.p>
											</motion.div>
										)}
									</AnimatePresence>
								</div>
							);
						})}

						{/* View full guide row */}
						<motion.button
							whileHover={{ x: 2 }}
							whileTap={{ scale: 0.99 }}
							onClick={() => navigate(ROUTE_PATHS.USER_GUIDE)}
							style={{
								width: "100%",
								background: "transparent",
								border: "none",
								borderTop: "1px solid",
								borderColor: theme.colors.divider1,
								cursor: "pointer",
								padding: "15px 20px",
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								color: theme.colors.primaryBrand,
								fontSize: 13.5,
								fontWeight: 500,
							}}
						>
							<span>More help? View full guide.</span>
							<ArrowSVG />
						</motion.button>
					</div>
				</motion.section>

				{/* Contact + Warranty row */}
				<motion.div
					variants={fadeUp}
					style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}
				>
					{/* Contact Support */}
					<div
						style={{
							background: theme.colors.card1,
							// border: "1px solid #2a2a2e",
							borderRadius: 16,
							padding: "20px 18px",
						}}
					>
						<p
							style={{
								fontSize: 11,
								fontWeight: 600,
								letterSpacing: "0.1em",
								textTransform: "uppercase",
								color: "#7a7672",
								margin: "0 0 10px",
							}}
						>
							Contact Support
						</p>
						<p style={{ fontSize: 12, color: "#7a7672", margin: "0 0 16px" }}>Email Us</p>
						<p style={{ fontSize: 13, fontWeight: 600, color: "#c9a84c", margin: "0 0 16px" }}>
							support@iinvsys.com
						</p>
						<motion.button
							whileHover={{ scale: 1.02, y: -1 }}
							whileTap={{ scale: 0.97 }}
							onClick={() => (window.location.href = "mailto:support@iinvsys.com?subject=Queries")}
							style={{
								width: "100%",
								background: theme.colors.primaryBrand,
								color: theme.colors.textButton,
								border: "none",
								borderRadius: 30,
								padding: "11px 0",
								fontSize: 13,
								fontWeight: 700,
								cursor: "pointer",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								gap: 7,
								letterSpacing: "0.02em",
							}}
						>
							<MailSVG />
							Send Message
						</motion.button>
					</div>

					{/* Warranty */}
					<div
						style={{
							background: theme.colors.card1,
							// border: "1px solid #2a2a2e",
							borderRadius: 16,
							padding: "20px 18px",
						}}
					>
						<p
							style={{
								fontSize: 11,
								fontWeight: 600,
								letterSpacing: "0.1em",
								textTransform: "uppercase",
								color: theme.colors.textSecondary,
								margin: "0 0 20px",
							}}
						>
							Warranty Information
						</p>
						<p style={{ fontSize: 12.5, color: "#908d88", lineHeight: 1.6, margin: "0 0 16px" }}>
							All Sanctuary IoT devices are covered by our 24-month premium hardware guarantee.
						</p>
						<motion.button
							whileHover={{ scale: 1.02, y: -1 }}
							whileTap={{ scale: 0.97 }}
							onClick={() => window.open("https://iinvsys.com/productregistration")}
							style={{
								width: "100%",
								background: "transparent",
								color: theme.colors.primaryBrand,
								border: "1.5px solid " + theme.colors.primaryBrand + "44",
								borderRadius: 30,
								padding: "11px 0",
								fontSize: 13,
								fontWeight: 600,
								cursor: "pointer",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								gap: 7,
								letterSpacing: "0.02em",
								transition: "border-color 0.2s",
							}}
						>
							<DocSVG />
							File Warranty Claim
							<ArrowSVG />
						</motion.button>
					</div>
				</motion.div>

				{/* Footer CTA */}
				<motion.div variants={fadeUp} style={{ textAlign: "center", paddingTop: 4 }}>
					<p
						style={{
							fontSize: 13,
							color: theme.colors.textSecondary,
							lineHeight: 1.7,
							margin: "0 0 20px",
							maxWidth: 440,
							marginInline: "auto",
						}}
					>
						We're constantly improving our application and value your feedback. Facing an issue? Let
						us know and we'll get it sorted.
					</p>
					<motion.button
						whileHover={{ scale: 1.025, y: -2 }}
						whileTap={{ scale: 0.97 }}
						onClick={() => setShowReport(true)}
						style={{
							background: theme.colors.primaryBrand,

							color: theme.colors.textButton,
							border: "none",
							borderRadius: 30,
							padding: "15px 36px",
							fontSize: 14,
							fontWeight: 700,
							cursor: "pointer",
							letterSpacing: "0.03em",
							boxShadow: "0 8px 32px #c9a84c30",
							display: "inline-flex",
							alignItems: "center",
							gap: 8,
						}}
					>
						<BugSVG />
						Help with more info
					</motion.button>
				</motion.div>
			</motion.div>
		</div>
	);
}
