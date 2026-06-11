import { useTheme } from "@innomate/theme";
import ScrollDrum from "./ScrollDrum";
import { FONT } from "../../config/fontConfig";
import { elementProps } from "@packages/shared";

const TimePicker = ({
	label,
	h,
	m,
	ampm,
	onChange,
	brandColor = "#C9A35F",
	compact = false,
}) => {
	const { theme } = useTheme();
	const hours = Array.from({ length: 12 }, (_, i) => i + 1);
	const minutes = Array.from({ length: 60 }, (_, i) => i);

	const drumW = compact ? 38 : 58; // ← slightly wider on desktop too
	const ampmW = compact ? 36 : 54;
	const drumGap = compact ? 2 : 4; // ← key: more gap on desktop

	return (
		<div
          {...elementProps("TimePicker_Container")} className="flex flex-col gap-2 items-start">
			<span
				className="font-bold text-left"
				style={{ color: theme.colors.text, fontSize: FONT.BASE }}
			>
				{label}
			</span>
			<div className="flex items-center" style={{ gap: drumGap }}>
				<ScrollDrum
					items={hours}
					value={h}
					onChange={(v) => onChange(v, m, ampm)}
					brandColor={brandColor}
					width={drumW}
				/>
				<span
					className="font-bold pb-1"
					style={{ color: brandColor, fontSize: compact ? 18 : 24 }}
				>
					:
				</span>
				<ScrollDrum
					items={minutes}
					value={m}
					onChange={(v) => onChange(h, v, ampm)}
					brandColor={brandColor}
					width={drumW}
				/>
				<div style={{ width: compact ? 4 : 10 }} /> {/* spacer before AM/PM */}
				<ScrollDrum
					items={["AM", "PM"]}
					value={ampm}
					onChange={(v) => onChange(h, m, v)}
					brandColor={brandColor}
					width={ampmW}
				/>
			</div>
		</div>
	);
};

export default TimePicker;
