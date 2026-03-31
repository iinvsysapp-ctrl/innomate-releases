import { useTheme } from "@innomate/theme";
import ScrollDrum from "./ScrollDrum";
import { FONT } from "../../config/fontConfig";

const TimePicker = ({ label, h, m, ampm, onChange, brandColor = "#C9A35F" }) => {
	const { theme } = useTheme();
	const hours = Array.from({ length: 12 }, (_, i) => i + 1);
	const minutes = Array.from({ length: 60 }, (_, i) => i);
	return (
		<div className="flex flex-col gap-2 items-start">
			<span
				className="font-bold text-left"
				style={{ color: theme.colors.text, fontSize: FONT.BASE }}
			>
				{label}
			</span>
			<div className="flex items-center gap-1">
				<ScrollDrum
					items={hours}
					value={h}
					onChange={(v) => onChange(v, m, ampm)}
					brandColor={brandColor}
					width={54}
				/>
				<span className="text-2xl font-bold pb-1" style={{ color: brandColor }}>
					:
				</span>
				<ScrollDrum
					items={minutes}
					value={m}
					onChange={(v) => onChange(h, v, ampm)}
					brandColor={brandColor}
					width={54}
				/>
				<ScrollDrum
					items={["AM", "PM"]}
					value={ampm}
					onChange={(v) => onChange(h, m, v)}
					brandColor={brandColor}
					width={52}
				/>
			</div>
		</div>
	);
};

export default TimePicker;
