import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@innomate/theme";
import { APP_CONFIG, elementProps } from "@packages/shared";
import { ROUTE_PATHS } from "../../routes/routePaths";

const fadeIn = {
	hidden: { opacity: 0, y: 16 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

const UserGuide = () => {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const [pdfUrl, setPdfUrl] = useState("");
	const objectUrlRef = useRef(null);
	const abortRef = useRef(null);

	const manualUrl = `${APP_CONFIG?.MANUAL_URL || ""}5_user_manual.pdf`;

	const releaseObjectUrl = () => {
		if (objectUrlRef.current) {
			URL.revokeObjectURL(objectUrlRef.current);
			objectUrlRef.current = null;
		}
	};

	const loadPdf = useCallback(async () => {
		if (!manualUrl) {
			setError(true);
			setLoading(false);
			return;
		}
		if (abortRef.current) abortRef.current.abort();
		const controller = new AbortController();
		abortRef.current = controller;
		releaseObjectUrl();
		setLoading(true);
		setError(false);
		try {
			const response = await fetch(manualUrl, { signal: controller.signal });
			if (!response.ok) {
				throw new Error(`Failed to load PDF (${response.status})`);
			}
			const blob = await response.blob();
			const objectUrl = URL.createObjectURL(blob);
			objectUrlRef.current = objectUrl;
			setPdfUrl(objectUrl);
		} catch (err) {
			if (err?.name === "AbortError") return;
			setError(true);
			setPdfUrl("");
		} finally {
			setLoading(false);
		}
	}, [manualUrl]);

	useEffect(() => {
		loadPdf();
		return () => {
			if (abortRef.current) abortRef.current.abort();
			releaseObjectUrl();
		};
	}, [loadPdf]);

	return (
		<div
			className="min-h-screen w-full px-3 sm:px-4 lg:px-5 py-3"
			style={{ background: theme.colors.background, color: theme.colors.textPrimary }}
			{...elementProps("UserGuide_Container")}
		>
			<motion.div
				variants={fadeIn}
				initial="hidden"
				animate="visible"
				className="flex items-center gap-3"
			>
				<button
					type="button"
					onClick={() => navigate(`${ROUTE_PATHS.SETTINGS}?tab=help`)}
					className="h-10 w-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer"
					style={{
						background: theme.colors.card1,
						borderColor: theme.colors.divider1,
						color: theme.colors.textPrimary,
					}}
					{...elementProps("UserGuide_BackButton")}
				>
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
						<line x1="19" y1="12" x2="5" y2="12" />
						<polyline points="12 5 5 12 12 19" />
					</svg>
				</button>
				<div>
					<h1 className="text-lg sm:text-2xl font-semibold">User Guide</h1>
					<p className="text-sm" style={{ color: theme.colors.textSecondary }}>
						Read the full product manual in your browser
					</p>
				</div>
			</motion.div>

			<motion.div
				variants={fadeIn}
				initial="hidden"
				animate="visible"
				className="mt-6 rounded-2xl border overflow-hidden"
				style={{ borderColor: theme.colors.divider1, background: theme.colors.card1 }}
			>
				{loading && (
					<div className="flex flex-col items-center justify-center py-20">
						<div
							className="h-10 w-10 rounded-full border-2 border-transparent animate-spin"
							style={{
								borderTopColor: theme.colors.primaryBrand,
								borderRightColor: theme.colors.primaryBrand,
							}}
						/>
						<p className="mt-4 text-sm" style={{ color: theme.colors.textSecondary }}>
							Loading user guide...
						</p>
					</div>
				)}

				{!loading && error && (
					<div className="flex flex-col items-center justify-center py-16 px-6 text-center">
						<p className="text-sm" style={{ color: theme.colors.textSecondary }}>
							Unable to load the user guide. Please try again.
						</p>
						<button
							type="button"
							onClick={loadPdf}
							className="mt-4 px-5 py-2 rounded-full text-sm font-semibold cursor-pointer"
							style={{
								background: theme.colors.primaryBrand,
								color: theme.colors.textButton,
							}}
							{...elementProps("UserGuide_RetryButton")}
						>
							Try again
						</button>
					</div>
				)}

				{!loading && !error && pdfUrl && (
					<iframe title="User Guide PDF" src={pdfUrl} className="w-full h-[72vh] md:h-[78vh]" />
				)}
			</motion.div>
		</div>
	);
};

export default UserGuide;
