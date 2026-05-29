// import { useTheme } from "@innomate/theme";
// import { FONT } from "../../../config/fontConfig";
// import { elementProps } from "@packages/shared";

// const TitleDescription = ({ Title, Description, note, icon: Icon }) => {
// 	const { theme } = useTheme();

// 	return (
// 		<div {...elementProps("TitleDescription_Container")} className="flex-1 pb-[2%] text-center">
// 			{Icon && (
// 				<div className="w-full flex items-center justify-center py-[2%] mb-2">
// 					{/* ✅ Danger-styled icon container — matches image */}
// 					<div
// 						style={{
// 							backgroundColor: "#FEE2E2", // light red bg — matches pink circle
// 							borderRadius: "50%",
// 							width: 56,
// 							height: 56,
// 							display: "flex",
// 							alignItems: "center",
// 							justifyContent: "center",
// 						}}
// 					>
// 						<Icon />
// 					</div>
// 				</div>
// 			)}

// 			<h2
// 				className="text-center font-bold"
// 				style={{ fontSize: FONT.SUBTITLE, color: theme.colors.text }}
// 			>
// 				{Title}
// 			</h2>

// 			{Description && (
// 				<p
// 					className="text-center py-[2%]"
// 					style={{ fontSize: FONT.BASE, color: theme.colors.textSecondary }}
// 				>
// 					{Description}
// 				</p>
// 			)}

// 			{note && (
// 				<p className="font-inter text-[16px] text-[#555] text-center py-[2%] mt-3.75">
// 					<strong>NOTE: </strong>
// 					{note}
// 				</p>
// 			)}
// 		</div>
// 	);
// };

// export default TitleDescription;
