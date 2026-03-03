import { useEffect } from "react";
import DetailContent from "./DetailContent";

const BottomSheet = ({ node, breadcrumb, onNavigate, onClose }) => {
	useEffect(() => {
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = "";
		};
	}, []);

	return (
		<div
			className="fixed inset-0 z-50 flex flex-col justify-end xl:hidden"
			style={{ background: "rgba(15,8,0,0.55)", backdropFilter: "blur(4px)" }}
			onClick={onClose}
		>
			<div
				className="bg-white w-full rounded-t-3xl flex flex-col overflow-hidden shadow-2xl"
				style={{ maxHeight: "90vh", animation: "hz-sheet-up 0.3s cubic-bezier(0.32,0.72,0,1)" }}
				onClick={(e) => e.stopPropagation()}
			>
				{/* pill */}
				<div className="flex justify-center pt-3 pb-1 shrink-0">
					<div className="w-10 h-1 rounded-full bg-stone-200" />
				</div>
				{/* header */}
				<div className="flex items-center justify-between px-5 pt-1 pb-3.5 border-b border-amber-100 shrink-0">
					<div>
						<p className="text-[10px] font-bold tracking-widest text-stone-400 uppercase">Details</p>
						<p
							className="text-base font-bold text-stone-800 mt-0.5"
							style={{ fontFamily: "'DM Serif Display', serif" }}
						>
							{node.name}
						</p>
					</div>
					<button
						onClick={onClose}
						className="w-9 h-9 rounded-full bg-stone-100 hover:bg-amber-100 flex items-center justify-center text-stone-500 hover:text-amber-700 transition-all active:scale-95"
					>
						{/* <Icons.X /> */}
					</button>
				</div>
				{/* body */}
				<div className="overflow-y-auto flex-1 p-5  max-h-[calc(100vh-150px)]">
					<DetailContent node={node} breadcrumb={breadcrumb} onNavigate={onNavigate} />
				</div>
			</div>
		</div>
	);
};
export default BottomSheet;
