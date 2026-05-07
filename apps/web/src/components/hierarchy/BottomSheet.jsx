import { useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import DetailContent from "./DetailContent";
import { useTheme } from "@innomate/theme";
import CreateHierarchy from "./CreateHierarchy";
import DeviceDetailContent from "./DeviceDetailContent";
import { elementProps } from "@packages/shared";

const BottomSheet = ({
	node,
	breadcrumb,
	onNavigate,
	onClose,
	isAddHierarchy,
	levelHierarchy,
	nodeDepth,
	parentId = null,
	openAddPopup,
	parentDepth = 0,
	ancestorChain,
	onSuccess,
	updateNode,
	roomTypes,
	selectedDevice,
	deviceBreadcrumb,
	onDeviceClose,
	onUpdateDevice,
	onRefreshDevice,
	removeNode,
}) => {
	const y = useMotionValue(0);
	const { theme } = useTheme();
	const opacity = useTransform(y, [0, 300], [1, 0]);
	const backdropOpacity = useTransform(y, [0, 300], [0.55, 0]);

	useEffect(() => {
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = "";
		};
	}, []);

	const handleDragEnd = (_, info) => {
		if (info.offset.y > 120 || info.velocity.y > 500) {
			// Animate out then close
			animate(y, 500, {
				type: "tween",
				duration: 0.25,
				ease: "easeIn",
				onComplete: onClose,
			});
		} else {
			// Snap back
			animate(y, 0, { type: "spring", stiffness: 400, damping: 30 });
		}
	};
	const isDevice = !!selectedDevice && !isAddHierarchy && !node;

	return (
		<div
          {...elementProps("BottomSheet_Container")}
			className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden"
			onClick={isDevice ? onDeviceClose : onClose}
		>
			{/* Backdrop — unchanged */}
			<motion.div
				className="absolute inset-0"
				style={{
					background: "rgba(15,8,0,1)",
					opacity: backdropOpacity,
					backdropFilter: "blur(4px)",
				}}
			/>

			{/* Sheet */}
			<motion.div
				className="relative w-full rounded-t-3xl flex flex-col overflow-hidden shadow-2xl"
				style={{
					maxHeight: isAddHierarchy ? "92vh" : "75vh",
					backgroundColor: theme.colors.card1,
					y,
					opacity,
				}}
				initial={{ y: "100%" }}
				animate={{ y: 0 }}
				transition={{ type: "spring", stiffness: 400, damping: 40 }}
				drag="y"
				dragConstraints={{ top: 0 }}
				dragElastic={{ top: 0.05, bottom: 0.3 }}
				onDragEnd={handleDragEnd}
				onClick={(e) => e.stopPropagation()}
			>
				{/* Drag pill */}
				<div className="flex justify-center pt-3 pb-1 shrink-0 cursor-grab active:cursor-grabbing">
					<div className="w-10 h-1 rounded-full" style={{ background: theme.colors.divider1 }} />
				</div>

				{/* Body */}
				<div className="overflow-y-auto flex-1" onPointerDown={(e) => e.stopPropagation()}>
					{isAddHierarchy ? (
						<div className="h-137.5 overflow-hidden">
							<CreateHierarchy
								levelHierarchy={levelHierarchy}
								parentId={parentId}
								parentDepth={parentDepth}
								ancestorChain={ancestorChain}
								onSuccess={onSuccess}
								onCancel={onClose}
								removeNode={removeNode}
							/>
						</div>
					) : isDevice ? (
						<DeviceDetailContent
							device={selectedDevice}
							breadcrumb={deviceBreadcrumb}
							onClose={onDeviceClose}
							onNavigate={onNavigate}
							onUpdateDevice={onUpdateDevice} // ← add
							onRefresh={onRefreshDevice}
						/>
					) : (
						<DetailContent
							key={`${node._id}-${node?.name}-${node?.catagory ?? ""}`}
							node={node}
							breadcrumb={breadcrumb}
							onNavigate={onNavigate}
							updateNode={updateNode}
							openAddPopup={openAddPopup}
							roomTypes={roomTypes}
							nodeDepth={nodeDepth}
							levelHierarchy={levelHierarchy}
							removeNode={removeNode}
							devices={node?.devices ?? (node?.total_device_count > 0 ? null : [])}
							onClose={onClose}
						/>
					)}
				</div>
			</motion.div>
		</div>
	);
};

export default BottomSheet;
