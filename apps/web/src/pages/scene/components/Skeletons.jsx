export function SceneCardSkeleton({ theme }) {
	return (
		<div className="rounded-2xl px-3 py-5 animate-pulse" style={{ background: theme.colors.card1 }}>
			<div className="flex items-center gap-3 mb-5">
				<div className="w-10 h-10 rounded-xl shrink-0" style={{ background: theme.colors.divider1 }} />
				<div className="flex-1 h-4 rounded-lg" style={{ background: theme.colors.divider1 }} />
			</div>
			<div
				className="w-full h-9 rounded-full mt-3 mb-4"
				style={{ background: theme.colors.divider1 }}
			/>
		</div>
	);
}

export function AccordionSkeleton({ theme, rows = 3 }) {
	return (
		<div
			className="rounded-2xl overflow-hidden animate-pulse mb-4"
			style={{ background: theme.colors.card1 }}
		>
			<div className="px-4 pt-4 pb-3 border-b" style={{ borderColor: theme.colors.divider1 }}>
				<div className="flex items-center gap-3">
					<div className="w-9 h-9 rounded-full" style={{ background: theme.colors.divider1 }} />
					<div className="h-3 w-28 rounded" style={{ background: theme.colors.divider1 }} />
				</div>
			</div>
			<div className="px-4 pb-2">
				{Array.from({ length: rows }).map((_, i) => (
					<div
						key={i}
						className="py-4 border-t first:border-0 first:pt-3"
						style={{ borderColor: theme.colors.divider1 }}
					>
						<div className="flex items-center justify-between gap-3">
							<div className="min-w-0 flex-1">
								<div className="h-3 w-24 rounded" style={{ background: theme.colors.divider1 }} />
								<div className="h-2 w-20 rounded mt-2" style={{ background: theme.colors.divider1 }} />
							</div>
							<div className="w-24 h-7 rounded-full" style={{ background: theme.colors.divider1 }} />
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
