import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IMAGES, elementProps } from "@packages/shared";
import { useTheme } from "@innomate/theme";

const slides = [
	{
		image: IMAGES.onboarding.Slide1,
		title: "Welcome to The Smart Eco App!",
		subtitle:
			"Connect your smart devices in seconds. Scan, tap, and start managing lights, and plugs.",
	},
	{
		image: IMAGES.onboarding.Slide2,
		title: "Control Every Corner",
		subtitle:
			"From your living room to your garage, manage every device from one elegant dashboard.",
	},
	{
		image: IMAGES.onboarding.Slide3,
		title: "Automate Your Lifestyle",
		subtitle:
			"Set schedules, create scenes, and let your home respond to your daily rhythm automatically.",
	},
];

const AUTOPLAY_INTERVAL = 8000;

// Persists across auth-page navigations so the slide doesn't reset.
let _persistedSlide = 0;

const AuthLayout = ({ children }) => {
	const [current, _setCurrent] = useState(_persistedSlide);
	const [direction, setDirection] = useState(1);
	const [dragging, setDragging] = useState(false);
	const { theme, mode, setMode } = useTheme();

	// Sync to module-level variable on every update.
	const setCurrent = useCallback((valueOrUpdater) => {
		_setCurrent((prev) => {
			const next = typeof valueOrUpdater === "function" ? valueOrUpdater(prev) : valueOrUpdater;
			_persistedSlide = next;
			return next;
		});
	}, []);

	const heading = theme.responsive.scaleValue(
		theme.typography.fontSize.xlarge,
		theme.typography.responsiveScale,
	);

	const goTo = useCallback(
		(index, dir) => {
			setDirection(dir ?? (index > current ? 1 : -1));
			setCurrent(index);
		},
		[current],
	);

	const next = useCallback(() => {
		setDirection(1);
		setCurrent((prev) => (prev + 1) % slides.length);
	}, []);

	useEffect(() => {
		const timer = setInterval(next, AUTOPLAY_INTERVAL);
		return () => clearInterval(timer);
	}, [next]);

	const variants = {
		enter: (d) => ({ x: d > 0 ? "100%" : "-100%", opacity: 0 }),
		center: { x: 0, opacity: 1 },
		exit: (d) => ({ x: d > 0 ? "-100%" : "100%", opacity: 0 }),
	};

	return (
		<div {...elementProps("AuthLayout_Container")} className="min-h-screen w-screen grid grid-cols-1 lg:grid-cols-2 font-sans">
			{/* ── Left: Slider ── */}
			<div
				style={{ backgroundColor: theme.colors.textPrimary + "90" }}
				className="relative hidden lg:flex overflow-hidden select-none cursor-grab active:cursor-grabbing bg-black"
				onMouseDown={() => setDragging(false)}
			>
				{/* Slides */}
				<AnimatePresence initial={false} custom={direction}>
					<motion.div
						key={current}
						custom={direction}
						variants={variants}
						initial="enter"
						animate="center"
						exit="exit"
						transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
						drag="x"
						dragConstraints={{ left: 0, right: 0 }}
						dragElastic={0.15}
						onDragStart={() => setDragging(true)}
						onDragEnd={(_, info) => {
							if (!dragging) return;
							if (info.offset.x < -60) next();
							else if (info.offset.x > 60) {
								setDirection(-1);
								setCurrent((p) => (p - 1 + slides.length) % slides.length);
							}
						}}
						className="absolute inset-0 z-10"
					>
						{/* Background image */}
						<img
							src={slides[current].image}
							alt={slides[current].title}
							className=" w-full h-full object-cover object-center"
							draggable={false}
						/>

						{/* Overlay gradient */}
						<div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
					</motion.div>
				</AnimatePresence>

				{/* Bottom text + dots */}

				<div className="absolute bottom-0 left-0 right-0 px-10 pb-10 z-10 flex justify-center text-center flex-col items-center gap-6">
					<div className="flex gap-2">
						{slides.map((_, i) => (
							<button
								{...elementProps("AuthLayout_Button")}
								key={i}
								onClick={() => goTo(i)}
								className="group focus:outline-none"
								aria-label={`Go to slide ${i + 1}`}
							>
								<motion.div
									animate={{
										width: i === current ? 28 : 8,
										backgroundColor:
											i === current ? "rgb(202 138 4)" /* amber-600 */ : "rgba(255,255,255,0.45)",
									}}
									transition={{ duration: 0.35, ease: "easeInOut" }}
									className="h-2 rounded-full"
								/>
							</button>
						))}
					</div>
					<AnimatePresence mode="wait">
						<motion.div
							key={`text-${current}`}
							initial={{ opacity: 0, y: 16 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -10 }}
							transition={{ duration: 0.4, ease: "easeOut" }}
							className="mb-6 flex flex-col items-center gap-3"
						>
							<h2 className="text-white text-3xl font-bold leading-snug mb-2 drop-shadow-lg">
								{slides[current].title}
							</h2>
							<p className="text-white/75 text-sm leading-relaxed max-w-xs font-semibold ">
								{slides[current].subtitle}
							</p>
						</motion.div>
					</AnimatePresence>

					{/* Dots */}
				</div>
			</div>

			{/* ── Right: Form ── */}
			<div
				className="flex items-center overflow-y-auto h-screen justify-center p-6 "
				style={{ backgroundColor: theme.colors.background }}
			>
				{children}
			</div>
		</div>
	);
};

export default AuthLayout;

// /* ── Demo: Sign-in form wired into the layout ── */
// const SignInForm = () => (
// 	<div className="w-full max-w-sm space-y-6">
// 		<h1
// 			className="text-3xl font-semibold"
// 			style={{ color: "#b8860b", fontFamily: "Georgia, serif" }}
// 		>
// 			Sign In
// 		</h1>

// 		<div className="space-y-3">
// 			{/* Username */}
// 			<div className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm border border-stone-200">
// 				<svg
// 					className="w-4 h-4 text-stone-400"
// 					fill="none"
// 					viewBox="0 0 24 24"
// 					stroke="currentColor"
// 				>
// 					<path
// 						strokeLinecap="round"
// 						strokeLinejoin="round"
// 						strokeWidth={1.8}
// 						d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
// 					/>
// 				</svg>
// 				<input
// 					type="text"
// 					placeholder="Username"
// 					className="flex-1 bg-transparent outline-none text-sm text-stone-700 placeholder-stone-400"
// 				/>
// 			</div>

// 			{/* Password */}
// 			<div className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm border border-stone-200">
// 				<svg
// 					className="w-4 h-4 text-stone-400"
// 					fill="none"
// 					viewBox="0 0 24 24"
// 					stroke="currentColor"
// 				>
// 					<path
// 						strokeLinecap="round"
// 						strokeLinejoin="round"
// 						strokeWidth={1.8}
// 						d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
// 					/>
// 				</svg>
// 				<input
// 					type="password"
// 					placeholder="Password"
// 					className="flex-1 bg-transparent outline-none text-sm text-stone-700 placeholder-stone-400"
// 				/>
// 				<svg
// 					className="w-4 h-4 text-stone-400 cursor-pointer"
// 					fill="none"
// 					viewBox="0 0 24 24"
// 					stroke="currentColor"
// 				>
// 					<path
// 						strokeLinecap="round"
// 						strokeLinejoin="round"
// 						strokeWidth={1.8}
// 						d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
// 					/>
// 					<path
// 						strokeLinecap="round"
// 						strokeLinejoin="round"
// 						strokeWidth={1.8}
// 						d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
// 					/>
// 				</svg>
// 			</div>
// 		</div>

// 		<p className="text-right text-xs" style={{ color: "#b8860b", marginTop: 2 }}>
// 			<span className="cursor-pointer hover:underline">Forgot Password?</span>
// 		</p>

// 		<button
// 			className="w-full py-3 rounded-xl text-white text-sm font-semibold tracking-wide transition-opacity hover:opacity-90 active:scale-[0.98]"
// 			style={{ backgroundColor: "#c9972a" }}
// 		>
// 			Sign In
// 		</button>

// 		<p className="text-center text-xs text-stone-500">
// 			Don't have an account?{" "}
// 			<span className="cursor-pointer font-medium" style={{ color: "#b8860b" }}>
// 				Sign Up
// 			</span>
// 		</p>
// 	</div>
// );

// export default function App() {
// 	return (
// 		<AuthLayout>
// 			<SignInForm />
// 		</AuthLayout>
// 	);
// }
