import { useEffect, useState } from "react";
import Breadcrumb from "../common/BreadCrumb";
import { DeviceIcon } from "@packages/shared/src/commonAssets";

const DetailContent = ({ node, breadcrumb, onNavigate }) => {
	const [name, setName] = useState(node.name);
	const [type, setType] = useState(node.type);
	useEffect(() => {
		setName(node.name);
		setType(node.type);
	}, [node.id]);

	return (
		<div className="flex flex-col gap-5 h-full">
			<div>
				<h2
					className="text-xl font-bold text-stone-800 leading-tight"
					style={{ fontFamily: "'DM Serif Display', serif" }}
				>
					{node.name}
				</h2>
				<Breadcrumb items={breadcrumb} onNavigate={onNavigate} />
			</div>

			<div className="flex items-center gap-3 bg-stone-50 border border-amber-100 rounded-2xl p-4">
				<div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
					<DeviceIcon />
				</div>
				<div>
					<p className="text-[11px] font-medium text-stone-400 uppercase tracking-wide">Devices</p>
					<p className="text-3xl font-bold text-stone-800 leading-none mt-0.5">{node.devices}</p>
				</div>
			</div>

			<div>
				<p className="text-[10px] font-bold tracking-widest text-stone-400 uppercase mb-3">
					Properties
				</p>
				<label className="text-xs font-semibold text-stone-500 block mb-1.5">Name</label>
				<input
					value={name}
					onChange={(e) => setName(e.target.value)}
					className="w-full border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-stone-700 bg-stone-50 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 transition-all"
				/>
				<label className="text-xs font-semibold text-stone-500 block mt-4 mb-1.5">Type</label>
				<div className="relative">
					<select
						value={type}
						onChange={(e) => setType(e.target.value)}
						className="w-full border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-stone-700 bg-stone-50 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 appearance-none cursor-pointer transition-all"
					>
						{["Apartment", "Floor", "Home", "Room", "Office", "Lab"].map((t) => (
							<option key={t}>{t}</option>
						))}
					</select>
					<span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-amber-500">
						{/* <Icons.ChevronDown /> */}
					</span>
				</div>
			</div>

			<div>
				<p className="text-[10px] font-bold tracking-widest text-stone-400 uppercase mb-2">
					Actions
				</p>
				{/* <ActionRow
					label="Add Entry"
					icon={
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.5"
							strokeLinecap="round"
						>
							<circle cx="12" cy="12" r="10" />
							<line x1="12" y1="8" x2="12" y2="16" />
							<line x1="8" y1="12" x2="16" y2="12" />
						</svg>
					}
				/>
				<ActionRow
					label="Reallocate Devices"
					icon={
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
						>
							<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
						</svg>
					}
				/>
				<ActionRow
					label="Transfer Room"
					icon={
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
						>
							<polyline points="17 1 21 5 17 9" />
							<path d="M3 11V9a4 4 0 014-4h14" />
							<polyline points="7 23 3 19 7 15" />
							<path d="M21 13v2a4 4 0 01-4 4H3" />
						</svg>
					}
				/> */}
			</div>

			<div className="flex gap-3">
				<button className="flex-1 py-3 rounded-full bg-red-500 hover:bg-red-600 active:scale-95 text-white font-bold text-sm transition-all shadow-sm">
					Delete
				</button>
				<button className="flex-1 py-3 rounded-full bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-bold text-sm transition-all shadow-sm">
					Add Entry
				</button>
			</div>
		</div>
	);
};

export default DetailContent;
