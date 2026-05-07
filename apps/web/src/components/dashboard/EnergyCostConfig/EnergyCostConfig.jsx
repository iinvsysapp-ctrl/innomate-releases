import { useState } from "react";
import "./EnergyCostConfig.css";
import { elementProps } from "@packages/shared";

// ─── Icons (inline SVG) ────────────────────────────────────────────────────────

function CloseIcon() {
 return (
  <svg
   width={20}
   height={20}
   viewBox="0 0 13 13"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
  >
   <g clipPath="url(#clip0_146_11847)">
    <path
     d="M6.32813 11.6016C9.24057 11.6016 11.6016 9.24057 11.6016 6.32813C11.6016 3.41569 9.24057 1.05469 6.32813 1.05469C3.41569 1.05469 1.05469 3.41569 1.05469 6.32813C1.05469 9.24057 3.41569 11.6016 6.32813 11.6016Z"
     stroke="#C9A35F"
     strokeWidth={1.05469}
     strokeLinecap="round"
     strokeLinejoin="round"
    />
    <path
     d="M7.91016 4.74609L4.74609 7.91016"
     stroke="#C9A35F"
     strokeWidth={1.05469}
     strokeLinecap="round"
     strokeLinejoin="round"
    />
    <path
     d="M4.74609 4.74609L7.91016 7.91016"
     stroke="#C9A35F"
     strokeWidth={1.05469}
     strokeLinecap="round"
     strokeLinejoin="round"
    />
   </g>
   <defs>
    <clipPath id="clip0_146_11847">
     <rect width={12.6562} height={12.6562} fill="white" />
    </clipPath>
   </defs>
  </svg>
 );
}

function EditIcon() {
 return (
  <svg
   width={20}
   height={20}
   viewBox="0 0 13 13"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
  >
   <path
    d="M8.48409 2.78504L9.57431 3.87526M9.18498 1.82459L6.23567 4.77391C6.08282 4.92574 5.97882 5.11978 5.93698 5.33112L5.66455 6.6948L7.02823 6.42185C7.23937 6.37963 7.43301 6.27611 7.58544 6.12368L10.5348 3.17436C10.6234 3.08574 10.6937 2.98052 10.7417 2.86472C10.7896 2.74893 10.8143 2.62482 10.8143 2.49948C10.8143 2.37414 10.7896 2.25003 10.7417 2.13423C10.6937 2.01843 10.6234 1.91322 10.5348 1.82459C10.4461 1.73596 10.3409 1.66566 10.2251 1.6177C10.1093 1.56973 9.98521 1.54504 9.85987 1.54504C9.73453 1.54504 9.61042 1.56973 9.49462 1.6177C9.37883 1.66566 9.27361 1.73596 9.18498 1.82459Z"
    stroke="#C9A35F"
    strokeWidth={1.23596}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <path
    d="M9.78433 7.72473V9.26968C9.78433 9.54285 9.67582 9.80482 9.48266 9.99798C9.2895 10.1911 9.02753 10.2997 8.75436 10.2997H3.08954C2.81637 10.2997 2.5544 10.1911 2.36124 9.99798C2.16808 9.80482 2.05957 9.54285 2.05957 9.26968V3.60486C2.05957 3.33169 2.16808 3.06972 2.36124 2.87656C2.5544 2.6834 2.81637 2.57489 3.08954 2.57489H4.63449"
    stroke="#C9A35F"
    strokeWidth={1.23596}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
  </svg>
 );
}

function DeleteIcon() {
 return (
  <svg
   width={20}
   height={20}
   viewBox="0 0 13 13"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
  >
   <path
    d="M8.23978 4.63486V9.7847H4.1199V4.63486H8.23978ZM7.4673 1.54495H4.89238L4.3774 2.05994H2.57495V3.0899H9.78473V2.05994H7.98229L7.4673 1.54495ZM9.26975 3.60489H3.08994V9.7847C3.08994 10.3512 3.55342 10.8147 4.1199 10.8147H8.23978C8.80626 10.8147 9.26975 10.3512 9.26975 9.7847V3.60489Z"
    fill="#D92D20"
   />
  </svg>
 );
}

function LocationPinIcon() {
 return (
  <svg
   width={13}
   height={13}
   viewBox="0 0 10 10"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
  >
   <path
    d="M7.91016 3.95508C7.91016 5.92985 5.71944 7.98649 4.98379 8.62167C4.91526 8.67321 4.83184 8.70107 4.74609 8.70107C4.66035 8.70107 4.57693 8.67321 4.50839 8.62167C3.77275 7.98649 1.58203 5.92985 1.58203 3.95508C1.58203 3.11592 1.91539 2.31112 2.50876 1.71775C3.10214 1.12437 3.90693 0.791016 4.74609 0.791016C5.58526 0.791016 6.39005 1.12437 6.98342 1.71775C7.5768 2.31112 7.91016 3.11592 7.91016 3.95508Z"
    stroke="#6B6B6B"
    strokeWidth={0.791016}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <path
    d="M4.74609 5.1416C5.40139 5.1416 5.93262 4.61038 5.93262 3.95508C5.93262 3.29978 5.40139 2.76855 4.74609 2.76855C4.09079 2.76855 3.55957 3.29978 3.55957 3.95508C3.55957 4.61038 4.09079 5.1416 4.74609 5.1416Z"
    stroke="#6B6B6B"
    strokeWidth={0.791016}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
  </svg>
 );
}

const DownArrowIcon = (props) => (
 <svg
  width={18}
  height={18}
  viewBox="0 0 13 13"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  {...props}
 >
  <path
   d="M3.19598 4.79402L6.39199 7.99003L9.588 4.79402"
   stroke="#6B6B6B"
   strokeWidth={1.06534}
   strokeLinecap="round"
   strokeLinejoin="round"
  />
 </svg>
);

function RupeeIcon() {
 return (
  <svg
   width={12}
   height={13}
   viewBox="0 0 9 10"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
  >
   <g clipPath="url(#clip0_146_11885)">
    <path
     d="M1.42872 5.46046C1.36113 5.46069 1.29486 5.44174 1.23761 5.40581C1.18036 5.36987 1.13448 5.31843 1.1053 5.25746C1.07613 5.19648 1.06485 5.12848 1.07278 5.06136C1.08071 4.99423 1.10753 4.93073 1.15011 4.87824L4.68632 1.23487C4.71285 1.20425 4.749 1.18356 4.78883 1.1762C4.82867 1.16883 4.86982 1.17522 4.90554 1.19433C4.94127 1.21344 4.96943 1.24412 4.98541 1.28134C5.0014 1.31857 5.00425 1.36012 4.99351 1.39918L4.3077 3.54948C4.28748 3.6036 4.28069 3.66183 4.28791 3.71915C4.29513 3.77648 4.31615 3.83119 4.34917 3.87861C4.38218 3.92602 4.42621 3.96472 4.47746 3.99139C4.52872 4.01805 4.58568 4.03188 4.64346 4.03169H7.14381C7.21141 4.03146 7.27768 4.05042 7.33493 4.08635C7.39218 4.12229 7.43806 4.17373 7.46723 4.2347C7.49641 4.29567 7.50769 4.36367 7.49975 4.4308C7.49182 4.49793 7.46501 4.56142 7.42242 4.61392L3.88621 8.25729C3.85969 8.2879 3.82354 8.30859 3.7837 8.31596C3.74387 8.32333 3.70271 8.31693 3.66699 8.29783C3.63127 8.27872 3.60311 8.24804 3.58712 8.21081C3.57114 8.17359 3.56828 8.13204 3.57903 8.09298L4.26484 5.94268C4.28506 5.88855 4.29185 5.83033 4.28463 5.77301C4.27741 5.71568 4.25639 5.66096 4.22337 5.61355C4.19035 5.56613 4.14633 5.52743 4.09507 5.50077C4.04381 5.47411 3.98685 5.46028 3.92907 5.46046H1.42872Z"
     stroke="#6B6B6B"
     strokeWidth={0.714386}
     strokeLinecap="round"
     strokeLinejoin="round"
    />
   </g>
   <defs>
    <clipPath id="clip0_146_11885">
     <rect width={8.57263} height={9.49219} fill="white" />
    </clipPath>
   </defs>
  </svg>
 );
}

function ArrowIcon() {
 return (
  <svg
   width={16}
   height={16}
   viewBox="0 0 16 16"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
  >
   <path
    d="M4.23507 5.25709C4.2719 5.29383 4.30113 5.33748 4.32107 5.38553C4.341 5.43358 4.35127 5.48509 4.35127 5.53711C4.35127 5.58914 4.341 5.64065 4.32107 5.6887C4.30113 5.73675 4.2719 5.78039 4.23507 5.81713L2.93227 7.11915H6.72361C6.8285 7.11915 6.9291 7.16081 7.00327 7.23499C7.07745 7.30916 7.11911 7.40976 7.11911 7.51465C7.11911 7.61955 7.07745 7.72015 7.00327 7.79432C6.9291 7.86849 6.8285 7.91016 6.72361 7.91016H2.93227L4.23507 9.21217C4.30934 9.28644 4.35106 9.38716 4.35106 9.49219C4.35106 9.59722 4.30934 9.69795 4.23507 9.77221C4.16081 9.84648 4.06008 9.8882 3.95505 9.8882C3.85002 9.8882 3.7493 9.84648 3.67503 9.77221L1.69749 7.79467C1.66066 7.75793 1.63144 7.71429 1.6115 7.66624C1.59156 7.61819 1.5813 7.56668 1.5813 7.51465C1.5813 7.46263 1.59156 7.41112 1.6115 7.36307C1.63144 7.31502 1.66066 7.27137 1.69749 7.23463L3.67503 5.25709C3.71177 5.22026 3.75542 5.19104 3.80347 5.1711C3.85152 5.15116 3.90303 5.1409 3.95505 5.1409C4.00708 5.1409 4.05859 5.15116 4.10664 5.1711C4.15469 5.19104 4.19833 5.22026 4.23507 5.25709ZM11.5852 5.25709C11.6219 5.22026 11.6656 5.19104 11.7136 5.1711C11.7617 5.15116 11.8132 5.1409 11.8652 5.1409C11.9172 5.1409 11.9687 5.15116 12.0168 5.1711C12.0648 5.19104 12.1085 5.22026 12.1452 5.25709L14.1228 7.23463C14.1596 7.27137 14.1888 7.31502 14.2088 7.36307C14.2287 7.41112 14.239 7.46263 14.239 7.51465C14.239 7.56668 14.2287 7.61819 14.2088 7.66624C14.1888 7.71429 14.1596 7.75793 14.1228 7.79467L12.1452 9.77221C12.071 9.84648 11.9702 9.8882 11.8652 9.8882C11.7602 9.8882 11.6595 9.84648 11.5852 9.77221C11.5109 9.69795 11.4692 9.59722 11.4692 9.49219C11.4692 9.38716 11.5109 9.28644 11.5852 9.21217L12.888 7.91016H9.09665C8.99176 7.91016 8.89116 7.86849 8.81699 7.79432C8.74282 7.72015 8.70115 7.61955 8.70115 7.51465C8.70115 7.40976 8.74282 7.30916 8.81699 7.23499C8.89116 7.16081 8.99176 7.11915 9.09665 7.11915H12.888L11.5852 5.81713C11.5484 5.78039 11.5191 5.73675 11.4992 5.6887C11.4793 5.64065 11.469 5.58914 11.469 5.53711C11.469 5.48509 11.4793 5.43358 11.4992 5.38553C11.5191 5.33748 11.5484 5.29383 11.5852 5.25709Z"
    fill="#6B6B6B"
   />
  </svg>
 );
}

const EqualIcon = (props) => (
 <svg
  width={19}
  height={19}
  viewBox="0 0 19 19"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  {...props}
 >
  <path
   d="M5.1416 7.91016C5.1416 7.80526 5.18327 7.70466 5.25744 7.63049C5.33162 7.55632 5.43221 7.51465 5.53711 7.51465H13.4473C13.5522 7.51465 13.6528 7.55632 13.7269 7.63049C13.8011 7.70466 13.8428 7.80526 13.8428 7.91016C13.8428 8.01505 13.8011 8.11565 13.7269 8.18982C13.6528 8.26399 13.5522 8.30566 13.4473 8.30566H5.53711C5.43221 8.30566 5.33162 8.26399 5.25744 8.18982C5.18327 8.11565 5.1416 8.01505 5.1416 7.91016ZM5.1416 11.0742C5.1416 10.9693 5.18327 10.8687 5.25744 10.7946C5.33162 10.7204 5.43221 10.6787 5.53711 10.6787H13.4473C13.5522 10.6787 13.6528 10.7204 13.7269 10.7946C13.8011 10.8687 13.8428 10.9693 13.8428 11.0742C13.8428 11.1791 13.8011 11.2797 13.7269 11.3539C13.6528 11.4281 13.5522 11.4697 13.4473 11.4697H5.53711C5.43221 11.4697 5.33162 11.4281 5.25744 11.3539C5.18327 11.2797 5.1416 11.1791 5.1416 11.0742Z"
   fill="#6B6B6B"
  />
 </svg>
);

// ─── Default unit row ─────────────────────────────────────────────────────────
const defaultUnitRow = () => ({ id: Date.now(), from: "", to: "", rate: "" });

// ─── Bill Configuration Form ──────────────────────────────────────────────────
function BillConfigForm({ initial, onSave, onCancel }) {
 const [country, setCountry] = useState(initial?.country || "India");
 const [city, setCity] = useState(initial?.city || "Delhi");
 const [units, setUnits] = useState(
  initial?.units?.length ? initial.units : [defaultUnitRow()],
 );

 const updateUnit = (id, field, val) =>
  setUnits((prev) => prev.map((u) => (u.id === id ? { ...u, [field]: val } : u)));

 const addUnit = () => setUnits((prev) => [...prev, defaultUnitRow()]);

 const removeUnit = (id) =>
  setUnits((prev) => (prev.length > 1 ? prev.filter((u) => u.id !== id) : prev));

 const handleSave = () => {
  if (!country || !city) return;
  onSave({ country, city, units, id: initial?.id || Date.now() });
 };

 return (
  <div
          {...elementProps("EnergyCostConfig_Container")} className="ecc-bill-config-box">
   <div className="ecc-section-label">BILL CONFIGURATION</div>

   {/* Device Location */}
   <div className="ecc-field-label">Device Location</div>
   <div className="ecc-location-row">
    <div className="ecc-select-wrap">
     <LocationPinIcon />
     <select
     	{...elementProps("EnergyCostConfig_Select1")}
      className="ecc-select"
      value={country}
      onChange={(e) => setCountry(e.target.value)}
     >
      <option>India</option>
      <option>United States</option>
      <option>New States</option>
     </select>
     <span className="ecc-select-chevron">
      <DownArrowIcon />
     </span>
    </div>
    <div className="ecc-select-wrap">
     <select {...elementProps("EnergyCostConfig_Select2")} className="ecc-select" value={city} onChange={(e) => setCity(e.target.value)}>
      <option>Delhi</option>
      <option>New York</option>
      <option>Chicago</option>
      <option>Mumbai</option>
     </select>
     <span className="ecc-select-chevron">
      <DownArrowIcon />
     </span>
    </div>
   </div>

   {/* Unit Range */}
   <div className="ecc-field-label" style={{ marginTop: 12 }}>
    Unit Range
   </div>
   <div className="ecc-units-list">
    {units.map((u) => (
     <div className="ecc-unit-row" key={u.id}>
      <div className="ecc-unit-input-wrap">
       <RupeeIcon />
       <input
       	{...elementProps("EnergyCostConfig_0_Input")}
        className="ecc-unit-input"
        type="number"
        placeholder="0"
        value={u.from}
        onChange={(e) => updateUnit(u.id, "from", e.target.value)}
       />
      </div>
      <span className="ecc-unit-arrow">
       <ArrowIcon />
      </span>
      <div className="ecc-unit-input-wrap">
       <RupeeIcon />
       <input
       	{...elementProps("EnergyCostConfig_0_Input")}
        className="ecc-unit-input"
        type="number"
        placeholder="0"
        value={u.to}
        onChange={(e) => updateUnit(u.id, "to", e.target.value)}
       />
      </div>
      <span className="ecc-unit-eq">
       <EqualIcon />
      </span>
      <div className="ecc-rate-input-wrap">
       <input
       	{...elementProps("EnergyCostConfig_Rate0_Input")}
        className="ecc-rate-input"
        type="number"
        placeholder="Rate: 0"
        value={u.rate}
        onChange={(e) => updateUnit(u.id, "rate", e.target.value)}
       />
       {units.length > 1 && (
        <button
        	{...elementProps("EnergyCostConfig_Button1")}
         className="ecc-remove-unit-btn"
         onClick={() => removeUnit(u.id)}
         title="Remove"
        >
         ×
        </button>
       )}
      </div>
     </div>
    ))}
   </div>

   {/* Actions */}
   <div className="ecc-bill-actions">
    <button {...elementProps("EnergyCostConfig_AddUnit_Button")} className="ecc-add-unit-btn" onClick={addUnit}>
     + Add Unit Price
    </button>
    <button {...elementProps("EnergyCostConfig_Save_Button")} className="ecc-save-btn" onClick={handleSave}>
     Save
    </button>
   </div>
  </div>
 );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────
function EnergyCostConfig({ isOpen, onClose }) {
 const [locations, setLocations] = useState([]);
 const [showForm, setShowForm] = useState(false);
 const [editingLocation, setEditingLocation] = useState(null);

 if (!isOpen) return null;

 const handleSave = (data) => {
  setLocations((prev) => {
   const exists = prev.find((l) => l.id === data.id);
   return exists ? prev.map((l) => (l.id === data.id ? data : l)) : [...prev, data];
  });
  setShowForm(false);
  setEditingLocation(null);
 };

 const handleEdit = (loc) => {
  setEditingLocation(loc);
  setShowForm(true);
 };

 const handleDelete = (id) => {
  setLocations((prev) => prev.filter((l) => l.id !== id));
  if (editingLocation?.id === id) {
   setShowForm(false);
   setEditingLocation(null);
  }
 };

 const handleAddLocation = () => {
  setEditingLocation(null);
  setShowForm(true);
 };

 return (
  <div className="ecc-overlay" onClick={onClose}>
   <div className="ecc-modal" onClick={(e) => e.stopPropagation()}>
    {/* Header */}
    <div className="ecc-modal-header">
     <div>
      <div className="ecc-modal-title">Energy Cost Configuration</div>
      <div className="ecc-modal-sub">Manage locations and compare energy costs</div>
     </div>
     <button {...elementProps("EnergyCostConfig_Close_Button")} className="ecc-close-btn" onClick={onClose}>
      <CloseIcon />
     </button>
    </div>

    {/* Scrollable body */}
    <div className="ecc-modal-body">
     {/* Bill Config Form — shown when adding or editing */}
     {showForm && (
      <BillConfigForm
       initial={editingLocation}
       onSave={handleSave}
       onCancel={() => {
        setShowForm(false);
        setEditingLocation(null);
       }}
      />
     )}

     {/* All Locations */}
     <div className="ecc-all-locations-header">
      <span className="ecc-section-label">ALL LOCATIONS</span>
      <button {...elementProps("EnergyCostConfig_AddLocation_Button")} className="ecc-add-location-btn" onClick={handleAddLocation}>
       + Add Location
      </button>
     </div>

     {locations.length === 0 ? (
      <div className="ecc-empty-state">
       No locations added yet. Click "+ Add Location" to begin.
      </div>
     ) : (
      <div className="ecc-locations-list">
       {locations.map((loc) => (
        <div className="ecc-location-item" key={loc.id}>
         <div className="ecc-location-info">
          <div className="ecc-location-name">
           {loc.country} - {loc.city}
          </div>
          <div className="ecc-location-desc">
           Electricity Cost per {loc.units?.[0]?.rate ? "Unit" : "kWh"}
          </div>
         </div>
         <div className="ecc-location-actions">
          <button
          	{...elementProps("EnergyCostConfig_Button6")}
           className="ecc-icon-btn ecc-edit-btn"
           onClick={() => handleEdit(loc)}
           title="Edit"
          >
           <EditIcon />
          </button>
          <button
          	{...elementProps("EnergyCostConfig_Button7")}
           className="ecc-icon-btn ecc-delete-btn"
           onClick={() => handleDelete(loc.id)}
           title="Delete"
          >
           <DeleteIcon />
          </button>
         </div>
        </div>
       ))}
      </div>
     )}
    </div>

    {/* Footer */}
    <div className="ecc-modal-footer">
     <button {...elementProps("EnergyCostConfig_Close_Button")} className="ecc-apply-btn" onClick={onClose}>
      Apply Changes
     </button>
    </div>
   </div>
  </div>
 );
}

export default EnergyCostConfig;
