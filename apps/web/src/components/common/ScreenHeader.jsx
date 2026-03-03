import { ArrowIcon } from "@packages/shared/src/commonAssets";

const ScreenHeader = ({ title, subtitle, onBack, children }) => {
	return (
		<div className="flex items-start sm:items-center justify-between mb-4 gap-3 flex-wrap">
			<div>
				<div className="flex items-center gap-4">
					<button onClick={onBack}>
						<ArrowIcon />
					</button>

					<h1>{title}</h1>
				</div>
				{subtitle && <p className="ml-6">{subtitle}</p>}
			</div>

			<div className="flex gap-2 flex-wrap">{children}</div>
		</div>
	);
};
export default ScreenHeader;
