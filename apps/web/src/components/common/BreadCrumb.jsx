import ArrowIcon from "@packages/shared/src/commonAssets/icons/ArrowIcon";

const Breadcrumb = ({ items, onNavigate }) => (
	<div className="flex items-center flex-wrap gap-0.5 mt-1.5">
		{items.map((item, i) => {
			const isLast = i === items.length - 1;
			return (
				<span key={item.id} className="flex items-center gap-0.5">
					{isLast ? (
						<span className="text-[11px] font-semibold text-amber-600">{item.name}</span>
					) : (
						<>
							<button
								onClick={() => onNavigate(item.id)}
								className="text-[11px] text-stone-400 hover:text-amber-600 transition-colors hover:underline underline-offset-2"
							>
								{item.name}
							</button>
							<span className="text-stone-300 mx-0.5">
								<ArrowIcon direction="right" height={8} width={6} color="#9CA3AF" />
							</span>
						</>
					)}
				</span>
			);
		})}
	</div>
);

export default Breadcrumb;
