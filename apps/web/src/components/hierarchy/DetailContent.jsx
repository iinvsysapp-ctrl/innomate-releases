import { useState, useCallback, useEffect } from "react";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import Breadcrumb from "../common/BreadCrumb";
import StatCard from "./StatCard";
import {
 HierarchyIcon,
 DeviceIcon,
 PlusIcon,
 ArrowIcon,
 useHierarchy,
 toastSuccess,
 elementProps,
} from "@packages/shared";
import DeleteIcon from "@packages/shared/src/commonAssets/icons/DeleteIcon";
import TransparentButton from "../../utils/TransparentButton";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import DialogService from "../PopUpComponent/popUpClass";

export default function DetailContent({
 node,
 breadcrumb = [],
 onNavigate,
 childLabel = "Floor",
 openAddPopup,
 removeNode,
 levelHierarchy = [],
 roomTypes = [],
 updateNode,
 nodeDepth: nodeDepthProp,
 onClose,
}) {
 const { theme } = useTheme();
 const { editNode } = useHierarchy();
 const navigate = useNavigate();
 const [name, setName] = useState(node?.name ?? "");
 const [selectedOption, setSelectedOption] = useState(null);
 const [saving, setSaving] = useState(false);
 const [deleting, setDeleting] = useState(false);
 const [catOpen, setCatOpen] = useState(false);
 const [committed, setCommitted] = useState(null);

 const nodeDepth = nodeDepthProp ?? (breadcrumb.length > 0 ? breadcrumb.length - 1 : 0);
 const isLastLevel = !levelHierarchy[nodeDepth + 1];

 useEffect(() => {
  setCommitted(null);
  setName(node?.name ?? "");
  if (isLastLevel && roomTypes.length > 0) {
   const match = roomTypes.find((o) => o.label === node?.catagory);
   setSelectedOption(match ?? null);
  } else {
   setSelectedOption(null);
  }
  setCatOpen(false);
 }, [node?._id, node?.name, node?.catagory, isLastLevel, roomTypes]);

 const baseName = committed?.name ?? node?.name ?? "";
 const baseCategory = committed?.catagory ?? node?.catagory ?? "";
 const isDirty = name !== baseName || (selectedOption?.label ?? "") !== baseCategory;

 const displayOption = selectedOption ?? {
  value: "",
  label: roomTypes.length === 0 ? "Loading…" : "Select type",
 };

 const handleSave = useCallback(async () => {
  if (!isDirty || saving) return;

  setSaving(true);
  try {
   const payload = {
    _id: node._id,
    name,
    ...(isLastLevel && selectedOption
     ? { catagory: selectedOption.label, category_image: selectedOption?.image }
     : {}),
   };

   const res = await editNode(payload);

   if (res?.success) {
    setCommitted({
     name,
     catagory: isLastLevel && selectedOption ? selectedOption.label : node?.catagory,
    });
    updateNode(node._id, payload);
    toastSuccess("Changes saved successfully.");
   }
  } finally {
   setSaving(false);
  }
 }, [isDirty, saving, name, isLastLevel, selectedOption, node, editNode]);

 const handleDelete = useCallback(async () => {
  if (deleting) return;
  DialogService.show({
   model: 3,
   title: `Delete "${node?.name}"?`,
   but2Variant: "danger",
   icon: () => <DeleteIcon color={theme.colors.redLight} height={24} width={20} />,
   desc: "This action will permanently delete this hierarchy.",
   but1Text: "Cancel",
   but2Text: "Delete",
   but2Func: async () => {
    setDeleting(true);
    try {
     const res = await removeNode(node?._id);
     if (res?.success) {
      if (node?.parent_id) {
       updateNode(node.parent_id, {
        children_count: Math.max(0, (nodeMap?.get?.(node.parent_id)?.children_count ?? 1) - 1),
        has_children: (nodeMap?.get?.(node.parent_id)?.children_count ?? 1) > 1,
        childrenLoaded: false,
       });
      }
     } else {
      DialogService.show({
       model: 3,
       title: `${node?.name} Can't Be Deleted`,
       desc:
        "This hierarchy contains devices within this level or its sub-levels. Remove all devices before deleting it.",
       but1Text: "Cancel",
       but2Text: "Open",
       but2Func: () => navigate(ROUTE_PATHS.DEVICES),
      });
     }
    } finally {
     setDeleting(false);
    }
   },
  });
 }, [deleting, removeNode, node, updateNode]);

 return (
  <div
   {...elementProps("DetailContent_Container")}
   className="flex flex-col h-full w-full min-h-0 overflow-hidden px-4 sm:px-8"
   style={{ backgroundColor: theme.colors.card1 }}
  >
   {/* ── HEADER ────────────────────────────────────────────── */}
   <div
    className="shrink-0 py-2 lg:py-4 flex flex-row justify-between items-center border-b-0 lg:border-b"
    style={{ borderColor: theme.colors.divider1 }}
   >
    {/* LEFT — spacer on mobile to balance the delete icon */}
    <div className="w-8 lg:hidden" />

    {/* CENTER — title + breadcrumb */}
    <div className="flex flex-col items-center lg:items-start flex-1">
     <h2
      className="font-bold leading-tight text-center lg:text-left"
      style={{ color: theme.colors.text, fontSize: 22 }}
     >
      {node?.name ?? "—"}
     </h2>

     {breadcrumb.length > 0 && (
      <div className="mt-1.5">
       <Breadcrumb items={breadcrumb} onNavigate={onNavigate} />
      </div>
     )}
    </div>

    {/* RIGHT — delete icon */}
    <button
     {...elementProps("DetailContent_Delete_Button")}
     onClick={handleDelete}
     className="w-8 cursor-pointer p-1 rounded-full hover:bg-gray-100 transition flex items-center justify-center"
    >
     <DeleteIcon color={theme.colors.redLight} />
    </button>
   </div>

   {/* ── BODY ──────────────────────────────────────────────── */}
   <div className="flex-1 overflow-y-auto min-h-0 py-5 flex flex-col gap-5">
    {/* Stat cards */}
    <div className="flex gap-3">
     {!isLastLevel && (
      <StatCard
       icon={<HierarchyIcon color={theme.colors.primaryBrand} />}
       label={`${childLabel}s`}
       value={node?.children_count}
      />
     )}
     <StatCard icon={<DeviceIcon />} label="Devices" value={node?.total_device_count} />
    </div>

    {/* Properties */}
    <div>
     <div className="flex items-center justify-between mb-4">
      <p
       className="font-semibold tracking-wide"
       style={{ color: theme.colors.text, fontSize: FONT.SECONDARY, letterSpacing: "0.06em" }}
      >
       PROPERTIES
      </p>
      {isDirty && (
       <button
        {...elementProps("DetailContent_Save_Button")}
        onClick={handleSave}
        disabled={saving}
        className="font-semibold transition-opacity active:opacity-60"
        style={{ color: theme.colors.primaryBrand, fontSize: FONT.SECONDARY }}
       >
        {saving ? "Saving…" : "Save Changes"}
       </button>
      )}
     </div>

     <div className="flex flex-col gap-3">
      {/* Name */}
      <div>
       <label
        className="block mb-1.5 font-semibold"
        style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
       >
        Name
       </label>
       <input
        {...elementProps("DetailContent_Input")}
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded-2xl px-4 py-3 outline-none transition-all"
        style={{
         backgroundColor: theme.colors.background ?? "#f5f5f3",
         color: theme.colors.text,
         fontSize: FONT.BODY,
         border: `1.5px solid ${isDirty ? theme.colors.primaryBrand : "transparent"}`,
        }}
       />
      </div>

      {/* Type dropdown — last level only */}
      {isLastLevel && (
       <div>
        <label
         className="block mb-1.5 font-semibold"
         style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
        >
         Type
        </label>

        <div className="relative">
         <button
          {...elementProps("DetailContent_Button3")}
          onClick={() => roomTypes.length > 0 && setCatOpen((p) => !p)}
          disabled={roomTypes.length === 0}
          className="w-full flex items-center justify-between rounded-2xl px-4 py-3 transition-all text-left"
          style={{
           backgroundColor: theme.colors.background ?? "#f5f5f3",
           color: displayOption.value ? theme.colors.text : theme.colors.textSecondary,
           fontSize: FONT.BODY,
           border: `1.5px solid ${catOpen ? theme.colors.primaryBrand : "transparent"}`,
           opacity: roomTypes.length === 0 ? 0.6 : 1,
           cursor: roomTypes.length === 0 ? "not-allowed" : "pointer",
          }}
         >
          <span>{displayOption.label}</span>
          <span
           style={{
            color: theme.colors.textSecondary,
            display: "inline-flex",
            transition: "transform 0.2s",
            transform: catOpen ? "rotate(180deg)" : "rotate(0deg)",
           }}
          >
           <ArrowIcon direction={catOpen ? "up" : "down"} height={11} />
          </span>
         </button>

         {catOpen && (
          <div
           className="absolute z-20 mt-1 w-full rounded-2xl overflow-hidden shadow-lg"
           style={{
            backgroundColor: theme.colors.card1,
            border: `1px solid ${theme.colors.divider1}`,
            maxHeight: 220,
            overflowY: "auto",
           }}
          >
           {roomTypes.map((opt) => (
            <button
             {...elementProps("DetailContent_Button4")}
             key={opt.value}
             onClick={() => {
              setSelectedOption(opt);
              setCatOpen(false);
             }}
             className="w-full text-left px-4 py-2.5 font-medium transition-colors hover:bg-gray-100"
             style={{
              fontSize: FONT.BODY,
              color:
               opt.value === selectedOption?.value
                ? theme.colors.primaryBrand
                : theme.colors.text,
              backgroundColor:
               opt.value === selectedOption?.value ? theme.colors.primaryHover : "transparent",
             }}
            >
             {opt.label}
            </button>
           ))}
          </div>
         )}
        </div>
       </div>
      )}
     </div>
    </div>
   </div>

   {/* ── FOOTER ────────────────────────────────────────────── */}
   <div
    className="w-full shrink-0 py-3 flex flex-col gap-3"
    style={{ borderTop: `1px solid ${theme.colors.divider1}` }}
   >
    {/* Add child — only when not last level */}
    {!isLastLevel && (
     <div className="flex-1">
      <button
       {...elementProps("DetailContent_Button5")}
       onClick={() => openAddPopup?.(node?._id, nodeDepth)}
       className="flex-1 w-full flex items-center justify-center gap-2 py-3 rounded-full font-semibold transition-all active:scale-95"
       style={{
        background: `linear-gradient(135deg, ${theme.colors.primaryBrand}, #c8912a)`,
        color: "#fff",
        fontSize: FONT.BODY,
       }}
      >
       <PlusIcon />
       Add {childLabel}
      </button>
     </div>
    )}
    <div className="flex-1 lg:hidden">
     <TransparentButton title="Cancel" onClick={onClose} className="w-full" />
    </div>
   </div>
  </div>
 );
}
