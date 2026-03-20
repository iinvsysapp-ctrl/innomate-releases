import { motion } from "framer-motion";

const ROW_GAP_MOBILE = 12;
const ROW_GAP_DESKTOP = 20;
const CONNECTOR_W = 90;
const ConnectorSVG = ({ index, paddingLeft, rowHeight, theme, width }) => {
	let RADIUS = width < 1024 ? 10 : 20;
	const rowGap = width < 768 ? ROW_GAP_MOBILE : ROW_GAP_DESKTOP;

	const offset = rowHeight * (width > 790 ? 0.3 : 0.2);
	const TOTAL_H = rowHeight + rowGap - offset;
	const VERT_STOP = TOTAL_H - RADIUS;

	const PATH_START_X = CONNECTOR_W / 2;
	const PATH_END_X = CONNECTOR_W;

	const SVG_PATH = `M${PATH_START_X} 0 V${VERT_STOP} A${RADIUS} ${RADIUS} 0 0 0 ${
		PATH_START_X + RADIUS
	} ${TOTAL_H} H${PATH_END_X}`;

	const connectorLeft = paddingLeft - rowHeight;

	return (
		<motion.div
			layout
			style={{
				position: "absolute",
				left: connectorLeft,
				top: -(rowHeight / 2),
				width: CONNECTOR_W,
				height: TOTAL_H,
				pointerEvents: "none",
				zIndex: 0,
			}}
		>
			<svg width={CONNECTOR_W} height={TOTAL_H} style={{ overflow: "visible" }}>
				<motion.path
					layout
					d={SVG_PATH}
					stroke={theme.colors.divider1}
					strokeWidth={2.5}
					fill="none"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</svg>
		</motion.div>
	);
};
export default ConnectorSVG;
