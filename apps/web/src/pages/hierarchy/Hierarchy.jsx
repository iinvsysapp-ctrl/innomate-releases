import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HierarchyInputRow from "../../components/hierarchy/HierarchyInputRow";
import TransparentButton from "../../utils/TransparentButton";
import useBreakpoint from "../../hooks/useBreakpoint";
import { getPaddingLeft, getRowHeight } from "../../utils/layoutUtils";
import {
	CirclePlusIcon,
	InfoIcon,
	NetworkErrorScreen,
	toastError,
	toastSuccess,
	useHierarchy,
	VALID_NAME_REGEX,
	elementProps,
	DialogService,
} from "@packages/shared";
import { useTheme } from "@innomate/theme";
import ScreenHeader from "../../components/common/ScreenHeader";
import Button from "../../utils/Button";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { useLocation, useNavigate } from "react-router-dom";
import ConnectorSVG from "../../components/hierarchy/ConnectorSvgComponent";
import HierarchySkeletonRow from "../../components/skeleton/hierarchyModule/HierarchySkeletonRow";
import LinkButton from "../../utils/LinkButton";
import DeleteIcon from "@packages/shared/src/commonAssets/icons/DeleteIcon";

export default function HierarchySetup() {
	const {
		hierarchy: rawHierarchy,
		setHierarchy,
		createHierarchy,
		getHierarchyLevels,
		removeLevel,
	} = useHierarchy();

	const buttonRefs = useRef([]);
	const savedHierarchyRef = useRef(null);
	const hierarchyRef = useRef([]);
	const showSkip = localStorage.getItem("skipSetup") == "true";
	const [errorIndex, setErrorIndex] = useState(null);
	const errorTimerRef = useRef(null);
	const defaultRow = useRef({ id: Date.now().toString(), value: "" });
	const hierarchy = useMemo(
		() => (rawHierarchy?.length > 0 ? rawHierarchy : [defaultRow.current]),
		[rawHierarchy],
	);

	useEffect(() => {
		hierarchyRef.current = hierarchy;
	}, [hierarchy]);

	const isModified = useMemo(() => {
		const saved = savedHierarchyRef.current;
		if (!saved) return false;
		if (hierarchy.length !== saved.length) return true;
		return hierarchy.some((item, idx) => item.value !== saved[idx]?.value);
	}, [hierarchy, rawHierarchy]);

	const MAX_LEVELS = 4;
	const width = useBreakpoint();
	const { theme } = useTheme();
	const [isLoading, setIsLoading] = useState(true);
	const [networkError, setNetworkError] = useState(null);
	const [focusedIndex, setFocusedIndex] = useState(null); // ← tracks which row is focused
	const navigate = useNavigate();

	const canAddMore = hierarchy.length < MAX_LEVELS;
	const atMax = hierarchy.length >= MAX_LEVELS;

	const runInitialFetch = () => {
		if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
		setNetworkError(null);
		setIsLoading(true);
		getHierarchyLevels()
			.then((result) => {
				if (!result?.success) throw new Error("Network error");
				savedHierarchyRef.current = result?.data?.map((item) => ({ ...item })) ?? [];
				if (result?.data?.length > 0) {
					const stamped = result.data.map((item) => ({ ...item, _isSaved: true }));
					setHierarchy(stamped);
				}
				setIsLoading(false);
			})
			.catch((err) => {
				setNetworkError(err instanceof Error ? err : new Error("Network error"));
				setIsLoading(false);
			});
	};

	useEffect(() => {
		runInitialFetch();
	}, []);
	const showFieldError = (index) => {
		setErrorIndex(index);
		if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
		errorTimerRef.current = setTimeout(() => setErrorIndex(null), 2500);
	};

	useEffect(() => {
		if (savedHierarchyRef.current === null && rawHierarchy?.length > 0) {
			savedHierarchyRef.current = rawHierarchy.map((item) => ({ ...item }));
		}
	}, [rawHierarchy]);

	const addLevel = () => {
		if (hierarchy.length < MAX_LEVELS) {
			setHierarchy([...hierarchy, { id: `${Date.now()}-${Math.random()}`, value: "" }]);
		}
	};

	const handleAdd = useCallback((index) => {
		const h = hierarchyRef.current;
		if (index + 1 >= MAX_LEVELS || index !== h.length - 1) return;
		const hasEmpty = h.slice(0, index + 1).some((item) => !item?.value.trim());
		if (hasEmpty) {
			buttonRefs.current[index]?.shake();
			return;
		}
		const updated = [...h];
		updated.splice(index + 1, 0, { id: `${Date.now()}-${Math.random()}`, value: "" });
		setHierarchy(updated);
	}, []);

	const handleTextChange = useCallback((value, index) => {
		if (!VALID_NAME_REGEX.test(value)) {
			showFieldError(index);
			return; // reject keystroke — value stays unchanged
		}
		setErrorIndex(null);
		setHierarchy((prev) => {
			const updated = [...prev];
			updated[index] = { ...updated[index], value };
			return updated;
		});
	}, []);

	// Stable callback — won't cause memo re-renders
	const handleFocusChange = useCallback((index, isFocused) => {
		setFocusedIndex(isFocused ? index : null);
	}, []);

	const handleRemoveWithAnimation = useCallback(
		async (id) => {
			const h = hierarchyRef.current;
			const index = h.findIndex((item) => item.id === id);
			if (index === -1) return;

			const rowIsSaved = h[index]?._isSaved === true;

			if (!rowIsSaved) {
				setHierarchy((prev) => {
					const idx = prev.findIndex((item) => item.id === id);
					if (idx === -1) return prev;
					return prev.slice(0, idx);
				});
				return;
			}

			const levelValue = h[index].value;
			const capturedIndex = index;

			DialogService.show({
				model: 3,
				title: `Delete "${levelValue}"?`,
				but2Variant: "danger",
				icon: () => <DeleteIcon color={theme.colors.redLight} height={24} width={20} />,
				desc: "This action will permanently delete this hierarchy.",
				but1Text: "Cancel",
				but2Text: "Delete",
				but2Func: async () => {
					try {
						setIsLoading(true);
						const res = await removeLevel(levelValue);
						if (res?.success) {
							setHierarchy((prev) => prev.slice(0, capturedIndex));
							toastSuccess("Level removed successfully");
						} else {
							DialogService.show({
								model: 3,
								title: `${levelValue} Can't Be Deleted`,
								desc:
									"This hierarchy contains devices within this level or its sub-levels. Remove all devices before deleting it.",
								but1Text: "Cancel",
								but2Text: "Open",
								but2Func: () => navigate(ROUTE_PATHS.DEVICES),
							});
						}
					} catch (err) {
						toastError("Failed to remove level. Please try again.");
					} finally {
						setIsLoading(false);
					}
				},
			});
		},
		[removeLevel, navigate],
	);

	const lastIndex = hierarchy.length - 1;
	const rowHeight = getRowHeight(width);
	const lastPaddingLeft = getPaddingLeft(lastIndex, rowHeight, width);

	const handleSaveOrContinue = () => {
		const emptyIndexes = hierarchy
			.map((item, index) => (!item.value.trim() ? index : -1))
			.filter((index) => index !== -1);
		if (emptyIndexes.length > 0) {
			emptyIndexes.forEach((i) => {
				buttonRefs.current[i]?.shake?.();
			});
			if (emptyIndexes.length === 1) {
				toastError(`Level ${emptyIndexes[0] + 1} name cannot be empty.`);
			} else {
				toastError("All levels must have a name.");
			}
			return;
		}
		if (isModified) {
			createHierarchy(hierarchy, () => {
				toastSuccess("Hierarchy created successfully!");
				navigate(ROUTE_PATHS.MANAGE_HIERARCHY);
			});
		} else {
			navigate(ROUTE_PATHS.MANAGE_HIERARCHY);
		}
	};

	return (
		<div
			{...elementProps("Hierarchy_Container")}
			className="flex w-full h-full"
			style={{ background: theme.colors.background }}
		>
			<div className="flex-1 flex flex-col h-full min-h-0">
				<main className="flex-1 flex flex-col min-h-0 px-3 md:px-0 md:p-2">
					<ScreenHeader
						title="Hierarchy Setup"
						subtitle="Organize your home by creating spaces like Premise, Floor, Unit or Room. You can add between 1 and 4 levels and change them anytime."
						rightSlot={
							<div className="hidden lg:flex h-full items-center gap-5">
								<div className="flex-1">
									<TransparentButton
										onClick={addLevel}
										disabled={atMax}
										Icon={() => <CirclePlusIcon size={22} color={theme.colors.primaryBrand} />}
										title="Add Hierarchy"
									/>
								</div>
								<div className="flex-1">
									<Button
										{...elementProps("Hierarchy_SaveButton")}
										title={isModified ? "Save Changes" : "Continue"}
										disabled={false}
										onClick={handleSaveOrContinue}
									/>
								</div>
							</div>
						}
					/>

					<div className="flex-1 overflow-y-auto">
						{networkError ? (
							<NetworkErrorScreen
								loading={false}
								error={networkError}
								onRetry={runInitialFetch}
								theme={theme}
								style={{ minHeight: 320 }}
							/>
						) : (
						<div className="w-full pb-32 lg:pb-10">
							<div className="flex mt-5 sm:mt-2 xl:mt-10 flex-col mx-auto md:w-[75%] lg:w-[68%] p-2">
								{isLoading ? (
									Array(MAX_LEVELS)
										.fill(0)
										.map((_, idx) => {
											const rowH = getRowHeight(width);
											const paddingLeft = getPaddingLeft(idx, rowH, width);
											return <HierarchySkeletonRow key={idx} paddingLeft={paddingLeft} theme={theme} />;
										})
								) : (
									<>
										<AnimatePresence mode="popLayout">
											{hierarchy.map((item, idx) => {
												const rowH = getRowHeight(width);
												const paddingLeft = getPaddingLeft(idx, rowH, width);
												const isAutoFocus = idx === hierarchy.length - 1;

												const connectorFocused = focusedIndex === idx || focusedIndex === idx - 1;

												return (
													<motion.div
														key={item.id}
														layout
														initial={{ opacity: 0, y: -20, scale: 0.95 }}
														animate={{ opacity: 1, y: 0, scale: 1 }}
														exit={{ opacity: 0, y: -20, scale: 0.95 }}
														transition={{ duration: 0.25 }}
														style={{ position: "relative", zIndex: 10 - idx }}
													>
														{idx > 0 && (
															<div style={{ position: "absolute", zIndex: 0, width: "100%" }}>
																<ConnectorSVG
																	key={idx}
																	index={idx}
																	paddingLeft={paddingLeft}
																	rowHeight={rowH}
																	theme={theme}
																	width={width}
																	isFocused={connectorFocused} // ← pass focus state
																/>
															</div>
														)}
														<HierarchyInputRow
															ref={(el) => (buttonRefs.current[idx] = el)}
															key={idx}
															index={idx}
															item={item}
															originalValue={savedHierarchyRef.current?.[idx]?.value ?? ""}
															onRemove={handleRemoveWithAnimation}
															onChangeText={handleTextChange}
															onAdd={handleAdd}
															paddingLeft={paddingLeft}
															rowHeight={rowH}
															autoFocus={isAutoFocus}
															hasError={errorIndex === idx}
															errorMessage="Only letters, numbers and _ allowed"
															onFocusChange={handleFocusChange} // ← pass focus callback
														/>
													</motion.div>
												);
											})}
										</AnimatePresence>

										{canAddMore && (
											<div className="flex lg:hidden mt-1">
												<motion.div
													animate={{ width: lastPaddingLeft }}
													transition={{ type: "spring", stiffness: 500, damping: 35 }}
													style={{ flexShrink: 0 }}
												/>
												<div className="flex-1">
													<TransparentButton
														ref={(el) => (buttonRefs.current[lastIndex] = el)}
														onClick={() => handleAdd(lastIndex)}
														Icon={() => <CirclePlusIcon size={22} color={theme.colors.primaryBrand} />}
														title="Add Hierarchy"
													/>
												</div>
											</div>
										)}

										{atMax && (
											<div
												className="flex items-center gap-2 text-sm mt-2 mx-auto"
												style={{ color: theme.colors.textSecondary }}
											>
												<InfoIcon color={theme.colors.textSecondary} />
												You've reached the maximum of 4 hierarchy.
											</div>
										)}
									</>
								)}
							</div>
						</div>
						)}
					</div>

					<div
						className="lg:hidden shrink-0 flex flex-col gap-3 p-4 md:px-35"
						style={{ background: theme.colors.background }}
					>
						<Button
							{...elementProps("Hierarchy_MobileSaveButton")}
							title={isModified ? "Save Changes" : "Continue"}
							disabled={false}
							onClick={handleSaveOrContinue}
						/>
						{showSkip && (
							<div className="flex items-center justify-center">
								<LinkButton
									onClick={() => {
										navigate(ROUTE_PATHS.HOME);
										localStorage.removeItem("skipSetup");
									}}
								>
									Skip
								</LinkButton>
							</div>
						)}
					</div>

					{showSkip && (
						<div className="hidden lg:flex items-center justify-center py-4">
							<LinkButton
								onClick={() => {
									navigate(ROUTE_PATHS.HOME);
								}}
							>
								Skip setup for now
							</LinkButton>
						</div>
					)}
				</main>
			</div>
		</div>
	);
}
