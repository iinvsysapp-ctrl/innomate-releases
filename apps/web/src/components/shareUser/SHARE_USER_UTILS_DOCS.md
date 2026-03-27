# Share User — Complete Function Reference

Covers every function across the four files that make up the **Share User** feature.

| File                       | Functions                                                                                                                                                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shareUserUtils.js`        | `normalizeTopHierarchy`, `normalizeSubHierarchy`, `normalizeDeviceList`, `hasChildrenByType`, `getCountLabel`, `getBreadcrumb`, `toBadge`                                                                                                 |
| `ShareUserWorkspace.jsx`   | `mergeNodes`, `fetchTopHierarchy`, `fetchChildren`, `collectDescendantDeviceIds`, `getLeafIds`, `toggleExpand`, `handleCheckChange`, `getSelectionState`, `selectedDevices`, `removeSelectedDevice`, `shareSelectedDevices`, `renderNode` |
| `TreeNodeRow.jsx`          | `NodeCheckbox`, `TreeNodeRow`                                                                                                                                                                                                             |
| `SelectedDevicesPanel.jsx` | `UserAvatar`, `devBadgeLabel`, `filteredAll`, `SelectedDevicesPanel`                                                                                                                                                                      |

---

## Table of Contents

### shareUserUtils.js

1. [normalizeTopHierarchy](#1-normalizetophierarchy)
2. [normalizeSubHierarchy](#2-normalizesubhierarchy)
3. [normalizeDeviceList](#3-normalizedevicelist)
4. [hasChildrenByType](#4-haschildrenbytype)
5. [getCountLabel](#5-getcountlabel)
6. [getBreadcrumb](#6-getbreadcrumb)
7. [toBadge](#7-tobadge)

### ShareUserWorkspace.jsx

8. [mergeNodes](#8-mergenodes)
9. [fetchTopHierarchy](#9-fetchtophierarchy)
10. [fetchChildren](#10-fetchchildren)
11. [collectDescendantDeviceIds](#11-collectdescendantdeviceids)
12. [getLeafIds](#12-getleafids)
13. [toggleExpand](#13-toggleexpand)
14. [handleCheckChange](#14-handlecheckchange)
15. [getSelectionState](#15-getselectionstate)
16. [selectedDevices (useMemo)](#16-selecteddevices-usememo)
17. [removeSelectedDevice](#17-removeselecteddevice)
18. [shareSelectedDevices](#18-shareselecteddevices)
19. [renderNode](#19-rendernode)

### TreeNodeRow.jsx

20. [NodeCheckbox](#20-nodecheckbox)
21. [TreeNodeRow](#21-treenoderow)

### SelectedDevicesPanel.jsx

22. [UserAvatar](#22-useravatar)
23. [devBadgeLabel](#23-devbadgelabel)
24. [filteredAll (useMemo)](#24-filteredall-usememo)
25. [SelectedDevicesPanel](#25-selecteddevicespanel)

---

## 1. `normalizeTopHierarchy`

### Purpose

Extracts the root-level hierarchy array from whatever shape the API returns. Called after `GET /top-hierarchy` to get the list of top-level nodes (e.g., buildings, campuses).

### Signature

```js
normalizeTopHierarchy(payload) → Array
```

### Input Examples

**Case A — payload is already a plain array (direct array response)**

```js
const payload = [
	{ _id: "bld_01", name: "HQ Building", type: "Building" },
	{ _id: "bld_02", name: "West Wing", type: "Building" },
];
normalizeTopHierarchy(payload);
```

**Case B — payload has a `topHierarchy` key at root level**

```js
const payload = {
	topHierarchy: [{ _id: "bld_01", name: "HQ Building", type: "Building" }],
};
normalizeTopHierarchy(payload);
```

**Case C — payload wrapped in a `data` envelope (most common API shape)**

```js
const payload = {
	data: {
		topHierarchy: [{ _id: "bld_01", name: "HQ Building", type: "Building" }],
	},
};
normalizeTopHierarchy(payload);
```

**Case D — unrecognized shape (no valid array found)**

```js
const payload = null;
normalizeTopHierarchy(payload);
```

### Output

```js
// Cases A, B, C — all return the same normalized array:
[
  { _id: "bld_01", name: "HQ Building", type: "Building" },
  { _id: "bld_02", name: "West Wing",   type: "Building" }   // Case A only
]

// Case D — empty array (safe fallback)
[]
```

---

## 2. `normalizeSubHierarchy`

### Purpose

Extracts child nodes (leaf hierarchy) from the API response after `GET /sub-hierarchy?hierarchy_id=<id>`. Used when a user expands a node in the tree to load its children.

### Signature

```js
normalizeSubHierarchy(payload) → Array
```

### Input Examples

**Case A — `leafHierarchy` at root of payload**

```js
const payload = {
	leafHierarchy: [
		{ _id: "flr_01", name: "Floor 1", type: "Floor" },
		{ _id: "flr_02", name: "Floor 2", type: "Floor" },
	],
};
normalizeSubHierarchy(payload);
```

**Case B — `leafHierarchy` nested inside `data`**

```js
const payload = {
	data: {
		leafHierarchy: [{ _id: "flr_01", name: "Floor 1", type: "Floor" }],
	},
};
normalizeSubHierarchy(payload);
```

**Case C — no matching key**

```js
const payload = {};
normalizeSubHierarchy(payload);
```

### Output

```js
// Cases A & B:
[
  { _id: "flr_01", name: "Floor 1", type: "Floor" },
  { _id: "flr_02", name: "Floor 2", type: "Floor" }
]

// Case C:
[]
```

---

## 3. `normalizeDeviceList`

### Purpose

Extracts a flat array of device objects from the API response of `GET /device-list`. Handles multiple nesting patterns: bare array, array-of-groups, single object with `devices`, and `data` envelope variants.

### Signature

```js
normalizeDeviceList(payload) → Array
```

### Input Examples

**Case A — flat array of device objects**

```js
const payload = [
	{ _id: "dev_01", name: "Switch A1", type: "Switch" },
	{ _id: "dev_02", name: "Switch A2", type: "Switch" },
];
normalizeDeviceList(payload);
```

**Case B — array of group objects, each with a `devices` array**

```js
const payload = [
	{
		groupName: "Group 1",
		devices: [
			{ _id: "dev_01", name: "Switch A1", type: "Switch" },
			{ _id: "dev_02", name: "Switch A2", type: "Switch" },
		],
	},
	{
		groupName: "Group 2",
		devices: [{ _id: "dev_03", name: "Switch B1", type: "Switch" }],
	},
];
normalizeDeviceList(payload);
```

**Case C — single object with a `devices` key**

```js
const payload = {
	devices: [{ _id: "dev_01", name: "Switch A1", type: "Switch" }],
};
normalizeDeviceList(payload);
```

**Case D — wrapped in `data` envelope, each item has `devices`**

```js
const payload = {
	data: [
		{
			devices: [{ _id: "dev_01", name: "Switch A1", type: "Switch" }],
		},
	],
};
normalizeDeviceList(payload);
```

### Output

All cases return a **flat** array of device objects:

```js
[
  { _id: "dev_01", name: "Switch A1", type: "Switch" },
  { _id: "dev_02", name: "Switch A2", type: "Switch" },
  { _id: "dev_03", name: "Switch B1", type: "Switch" }
]

// Empty fallback:
[]
```

---

## 4. `hasChildrenByType`

### Purpose

Determines whether a hierarchy node is expandable (can have children). Returns `false` for devices, switches, and leaf nodes so the tree does not try to load children for them.

### Signature

```js
hasChildrenByType(node) → boolean
```

### Input → Output Examples

**Building node — has children**

```js
const node = { _id: "bld_01", name: "HQ Building", type: "Building", isDevice: false };
hasChildrenByType(node);
// → true
```

**Room node explicitly marked as leaf**

```js
const node = { _id: "room_01", name: "Room 101", type: "Room", leaf: true };
hasChildrenByType(node);
// → false
```

**Device node with isDevice flag**

```js
const node = { _id: "dev_01", name: "Switch A1", type: "Switch", isDevice: true };
hasChildrenByType(node);
// → false
```

**Node whose type string contains "device"**

```js
const node = { _id: "dev_02", name: "Smart Device", type: "SmartDevice" };
hasChildrenByType(node);
// → false  (type contains "device")
```

**Floor node without any blocking flags**

```js
const node = { _id: "flr_01", name: "Floor 1", type: "Floor" };
hasChildrenByType(node);
// → true
```

---

## 5. `getCountLabel`

### Purpose

Returns a human-readable count string for a node. Shown as a sub-label in the tree row to indicate how many devices or switches belong to a node.

### Signature

```js
getCountLabel(node) → string | undefined
```

### Input → Output Examples

**Node with `device_count`**

```js
const node = { _id: "bld_01", name: "HQ Building", type: "Building", device_count: 42 };
getCountLabel(node);
// → "42 Devices"
```

**Node with `switch_count`**

```js
const node = { _id: "flr_01", name: "Floor 1", type: "Floor", switch_count: 8 };
getCountLabel(node);
// → "8 Switches"
```

**Node with a `switches` array**

```js
const node = {
	_id: "room_01",
	name: "Room 101",
	type: "Room",
	switches: [
		{ _id: "sw_01", name: "Switch 1" },
		{ _id: "sw_02", name: "Switch 2" },
		{ _id: "sw_03", name: "Switch 3" },
	],
};
getCountLabel(node);
// → "3 Switches"
```

**Node with no count information**

```js
const node = { _id: "bld_01", name: "HQ Building", type: "Building" };
getCountLabel(node);
// → undefined  (nothing rendered in the UI)
```

---

## 6. `getBreadcrumb`

### Purpose

Builds a breadcrumb path string for a given node by walking up the `nodesById` map using `parent_id` links. Used to show context like `"Campus > Building > Floor"` above a node.

### Signature

```js
getBreadcrumb(nodeId, nodesById) → string
```

### Input

```js
const nodesById = {
	campus_01: { _id: "campus_01", name: "Main Campus", type: "Campus", parent_id: null },
	bld_01: { _id: "bld_01", name: "HQ Building", type: "Building", parent_id: "campus_01" },
	flr_01: { _id: "flr_01", name: "Floor 1", type: "Floor", parent_id: "bld_01" },
	room_01: { _id: "room_01", name: "Room 101", type: "Room", parent_id: "flr_01" },
};
```

**Get breadcrumb for a room (3 ancestors)**

```js
getBreadcrumb("room_01", nodesById);
// Walks: room_01 → flr_01 → bld_01 → campus_01 → null (stop)
```

**Get breadcrumb for a floor (2 ancestors)**

```js
getBreadcrumb("flr_01", nodesById);
```

**Get breadcrumb for a root node (no ancestors)**

```js
getBreadcrumb("campus_01", nodesById);
```

### Output

```js
getBreadcrumb("room_01", nodesById);
// → "Main Campus > HQ Building > Floor 1"

getBreadcrumb("flr_01", nodesById);
// → "Main Campus > HQ Building"

getBreadcrumb("campus_01", nodesById);
// → ""  (no parents, empty string)
```

---

## 7. `toBadge`

### Purpose

Returns the **first uppercase letter** of the node's `type` to use as a compact badge/avatar in the tree and device selection panel. For example a `"Building"` node shows a `"B"` badge, a `"Switch"` node shows `"S"`.

### Signature

```js
toBadge(node) → string  // single uppercase character
```

### Input → Output Examples

| Input node `type`  | Output                   |
| ------------------ | ------------------------ |
| `"Building"`       | `"B"`                    |
| `"Floor"`          | `"F"`                    |
| `"Room"`           | `"R"`                    |
| `"Switch"`         | `"S"`                    |
| `"Device"`         | `"D"`                    |
| `"Campus"`         | `"C"`                    |
| `""` (empty)       | `"N"` (default fallback) |
| `null` / undefined | `"N"` (default fallback) |

**Full example**

```js
const node = { _id: "bld_01", name: "HQ Building", type: "Building" };
toBadge(node);
// → "B"

const switchNode = { _id: "sw_01", name: "Switch A1", type: "Switch", isDevice: true };
toBadge(switchNode);
// → "S"

// Used in SelectedDevicesPanel to build badge labels like "S1", "S2", "D1"
const devBadgeLabel = (device, index) => {
	const match = `${device?.name || ""}`.match(/\d+/);
	return `${toBadge(device)}${match ? match[0] : index + 1}`;
};
devBadgeLabel({ name: "Switch 3", type: "Switch" }, 0);
// → "S3"
```

---

## Data Flow Overview

```
API Response
    │
    ├── normalizeTopHierarchy()   →  root nodes array  →  setRoots / mergeNodes
    ├── normalizeSubHierarchy()   →  child nodes array →  mergeNodes
    └── normalizeDeviceList()     →  flat device array →  mergeNodes (as leaf items)

nodesById map (built by mergeNodes)
    │
    ├── hasChildrenByType(node)   →  should the expand chevron be shown?
    ├── getCountLabel(node)       →  "42 Devices" / "8 Switches" sub-label
    ├── getBreadcrumb(id, map)    →  "Campus > Building > Floor" path string
    └── toBadge(node)             →  "B" / "F" / "S" badge character
```

---

# ShareUserWorkspace.jsx — Function Reference

The main orchestrator component. Owns all state (node map, selection, loading) and coordinates fetching, tree rendering, and the share API call.

---

## 8. `mergeNodes`

### Purpose

Writes a batch of freshly-fetched nodes into the `nodesById` state map. Computes derived flags (`isDevice`, `leaf`, `canLoadDevices`) so the tree always has consistent metadata about every node.

### Signature

```js
mergeNodes(nodes: Array, level: number = 0, parentId: string | null = null) → void
```

### Gets

| Param      | Type             | Example                                     |
| ---------- | ---------------- | ------------------------------------------- |
| `nodes`    | `Array`          | raw nodes from API (after normalization)    |
| `level`    | `number`         | `0` = root, `1` = child, `2` = grandchild … |
| `parentId` | `string \| null` | `"bld_01"` or `null` for root               |

```js
// Called after fetchTopHierarchy():
mergeNodes(
	[
		{ _id: "bld_01", name: "HQ Building", type: "Building" },
		{ _id: "bld_02", name: "West Wing", type: "Building" },
	],
	0, // root level
	null, // no parent
);

// Called after fetchChildren("bld_01"):
mergeNodes(
	[
		{ _id: "flr_01", name: "Floor 1", type: "Floor" },
		{ _id: "sw_01", name: "Switch 1", type: "Switch" },
	],
	1, // one level deep
	"bld_01", // parent is the building
);
```

### Gives

Updates `nodesById` state. Each node is enriched:

```js
// nodesById["bld_01"] after the first call above:
{
  _id: "bld_01",
  name: "HQ Building",
  type: "Building",
  parent_id: null,
  isDevice: false,
  canLoadDevices: false,   // true only for "Room" type nodes
  leaf: false,             // Building can have children
  expanded: false,
  childrenLoaded: false,
  level: 0
}

// nodesById["sw_01"] after the second call:
{
  _id: "sw_01",
  name: "Switch 1",
  type: "Switch",
  parent_id: "bld_01",
  isDevice: true,          // type contains "switch"
  canLoadDevices: false,
  leaf: true,              // devices are always leaf
  expanded: false,
  childrenLoaded: false,
  level: 1
}
```

---

## 9. `fetchTopHierarchy`

### Purpose

Calls `GET /top-hierarchy`, normalizes the response, populates `roots` (array of root IDs) and `nodesById`.

### Signature

```js
fetchTopHierarchy() → Promise<void>
```

### Gets

Nothing — reads from `SUB_URL.TOP_HIERARCHY` constant.

### API Request

```
GET /api/top-hierarchy
```

### API Response (example)

```js
{
	data: {
		topHierarchy: [
			{ _id: "bld_01", name: "HQ Building", type: "Building", device_count: 12 },
			{ _id: "bld_02", name: "West Wing", type: "Building", device_count: 4 },
		];
	}
}
```

### Gives

After the call resolves:

```js
roots        → ["bld_01", "bld_02"]

nodesById    → {
  "bld_01": { _id: "bld_01", name: "HQ Building", type: "Building",
              level: 0, parent_id: null, leaf: false, isDevice: false, ... },
  "bld_02": { _id: "bld_02", name: "West Wing",   type: "Building",
              level: 0, parent_id: null, leaf: false, isDevice: false, ... }
}

loadingTop   → false   (reset after fetch)
```

---

## 10. `fetchChildren`

### Purpose

Loads sub-hierarchy nodes **and** devices for a given node ID in parallel (`Promise.allSettled`). Merges results into the state maps. Safe to call multiple times — skips fetch if `childrenLoaded` is already `true`.

### Signature

```js
fetchChildren(nodeId: string) → Promise<Array>
```

### Gets

```js
fetchChildren("bld_01");
// nodeId = "bld_01"
```

### API Requests (parallel)

```
GET /api/sub-hierarchy?hierarchy_id=bld_01
GET /api/device-list?location_id=bld_01&shared_user_id=null&is_recursive=false&page=1&limit=10
```

### API Responses (example)

```js
// sub-hierarchy response:
{
	data: {
		leafHierarchy: [{ _id: "flr_01", name: "Floor 1", type: "Floor" }];
	}
}

// device-list response:
{
	data: [{ _id: "sw_01", name: "Switch 1", type: "Switch", device_type: "Switch" }];
}
```

### Gives

Returns the merged child array and updates state:

```js
// Return value:
[
	{
		_id: "flr_01",
		name: "Floor 1",
		type: "Floor",
		isDevice: false,
		leaf: false,
		level: 1,
		parent_id: "bld_01",
	},
	{
		_id: "sw_01",
		name: "Switch 1",
		type: "Switch",
		isDevice: true,
		leaf: true,
		level: 1,
		parent_id: "bld_01",
	},
];

// childrenById["bld_01"] → ["flr_01", "sw_01"]

// nodesById["bld_01"].childrenLoaded → true
```

---

## 11. `collectDescendantDeviceIds`

### Purpose

Recursively walks the tree downward from a given node and collects the IDs of **every device** underneath it. Fetches unloaded children on the fly. Used when a user checks a non-leaf node to select all its devices.

### Signature

```js
collectDescendantDeviceIds(nodeId: string) → Promise<string[]>
```

### Gets

```js
// User checks the "HQ Building" node — collect all device IDs under it
collectDescendantDeviceIds("bld_01");
```

### Example tree state

```
bld_01 (Building)
  └── flr_01 (Floor)
        ├── room_01 (Room)
        │     ├── sw_01 (Switch, isDevice: true)
        │     └── sw_02 (Switch, isDevice: true)
        └── sw_03 (Switch, isDevice: true)
```

### Gives

```js
await collectDescendantDeviceIds("bld_01");
// → ["sw_01", "sw_02", "sw_03"]

// If target is already a device:
await collectDescendantDeviceIds("sw_01");
// → ["sw_01"]

// If target is a non-device leaf (e.g. empty room):
await collectDescendantDeviceIds("emptyRoom");
// → []
```

---

## 12. `getLeafIds`

### Purpose

Synchronous version of `collectDescendantDeviceIds`. Walks only **already-loaded** children in `childrenById` and returns the IDs of all leaf nodes. Used by `getSelectionState` to calculate checked/indeterminate state without triggering fetches.

### Signature

```js
getLeafIds(nodeId: string) → string[]
```

### Gets

```js
// State already loaded:
// childrenById = { "bld_01": ["flr_01", "sw_03"], "flr_01": ["sw_01", "sw_02"] }
// nodesById["sw_01"].leaf = true, nodesById["sw_02"].leaf = true, etc.

getLeafIds("bld_01");
```

### Gives

```js
getLeafIds("bld_01");
// → ["sw_01", "sw_02", "sw_03"]   (all loaded leaf descendants)

// If called on a device directly:
getLeafIds("sw_01");
// → ["sw_01"]

// If children not loaded yet (childrenById has no entry):
getLeafIds("bld_01"); // with empty childrenById
// → []
```

---

## 13. `toggleExpand`

### Purpose

Expands or collapses a node in the tree. Triggers `fetchChildren` first if the node has not been loaded yet, then flips the `expanded` flag.

### Signature

```js
toggleExpand(nodeId: string) → Promise<void>
```

### Gets

```js
toggleExpand("bld_01");
```

### Gives

Updates `nodesById[nodeId].expanded`:

```js
// Before (node is collapsed, children not loaded):
nodesById["bld_01"].expanded       → false
nodesById["bld_01"].childrenLoaded → false

// After toggleExpand("bld_01"):
nodesById["bld_01"].expanded       → true
nodesById["bld_01"].childrenLoaded → true   // fetch was triggered
childrenById["bld_01"]             → ["flr_01", "sw_03"]

// Second call (collapse):
nodesById["bld_01"].expanded       → false
// childrenLoaded stays true — no re-fetch needed
```

---

## 14. `handleCheckChange`

### Purpose

Called when the user ticks or unticks a checkbox in the tree. For non-leaf nodes it calls `collectDescendantDeviceIds` to find all descendant device IDs and adds/removes them all from `selectedIds`.

### Signature

```js
handleCheckChange(nodeId: string, checked: boolean) → Promise<void>
```

### Gets

```js
// User checks "HQ Building" (non-leaf):
handleCheckChange("bld_01", true);

// User unchecks a single switch:
handleCheckChange("sw_01", false);
```

### Gives

Updates `selectedIds` Set:

```js
// After handleCheckChange("bld_01", true):
// (assuming building has sw_01, sw_02, sw_03 underneath)
selectedIds → Set { "sw_01", "sw_02", "sw_03" }

// After handleCheckChange("sw_01", false):
selectedIds → Set { "sw_02", "sw_03" }

// After handleCheckChange("bld_01", false):
selectedIds → Set {}   // all descendants removed
```

---

## 15. `getSelectionState`

### Purpose

Returns the visual checkbox state for any node — whether it should appear checked, unchecked, or in an indeterminate (partially selected) state.

### Signature

```js
getSelectionState(nodeId: string) → { checked: boolean, indeterminate: boolean }
```

### Gets

```js
// selectedIds = Set { "sw_01", "sw_02" }
// bld_01 has leaves: sw_01, sw_02, sw_03

getSelectionState("sw_01"); // leaf device, is selected
getSelectionState("sw_03"); // leaf device, not selected
getSelectionState("bld_01"); // parent — 2 of 3 leaves selected
```

### Gives

```js
getSelectionState("sw_01");
// → { checked: true, indeterminate: false }

getSelectionState("sw_03");
// → { checked: false, indeterminate: false }

getSelectionState("bld_01");
// → { checked: false, indeterminate: true }  ← partial selection dash

// All 3 selected:
getSelectionState("bld_01");
// → { checked: true, indeterminate: false }

// None selected:
getSelectionState("bld_01");
// → { checked: false, indeterminate: false }
```

---

## 16. `selectedDevices` (useMemo)

### Purpose

Derives the list of selected device objects to display in `SelectedDevicesPanel`. Filters `selectedIds` to only include nodes where `isDevice === true`, and enriches each with a `breadcrumb` string.

### Gets

Reactively depends on `selectedIds` and `nodesById`.

### Example state

```js
selectedIds = Set { "sw_01", "sw_02" }

nodesById = {
  "sw_01": { _id: "sw_01", name: "Switch 1", type: "Switch", isDevice: true, parent_id: "room_01" },
  "sw_02": { _id: "sw_02", name: "Switch 2", type: "Switch", isDevice: true, parent_id: "room_01" },
  "room_01": { _id: "room_01", name: "Room 101", type: "Room", parent_id: "flr_01" },
  "flr_01":  { _id: "flr_01",  name: "Floor 1",  type: "Floor", parent_id: "bld_01" },
  "bld_01":  { _id: "bld_01",  name: "HQ Building", type: "Building", parent_id: null }
}
```

### Gives

```js
selectedDevices → [
  {
    _id: "sw_01", name: "Switch 1", type: "Switch", isDevice: true, parent_id: "room_01",
    breadcrumb: "HQ Building > Floor 1 > Room 101"
  },
  {
    _id: "sw_02", name: "Switch 2", type: "Switch", isDevice: true, parent_id: "room_01",
    breadcrumb: "HQ Building > Floor 1 > Room 101"
  }
]
```

---

## 17. `removeSelectedDevice`

### Purpose

Removes a single device from `selectedIds` when the user clicks the ✕ button on a device chip in `SelectedDevicesPanel`.

### Signature

```js
removeSelectedDevice(device: object) → void
```

### Gets

```js
const device = {
	_id: "sw_01",
	name: "Switch 1",
	type: "Switch",
	breadcrumb: "HQ Building > Floor 1 > Room 101",
};
removeSelectedDevice(device);
```

### Gives

```js
// Before:
selectedIds → Set { "sw_01", "sw_02" }

// After removeSelectedDevice({ _id: "sw_01", ... }):
selectedIds → Set { "sw_02" }
```

---

## 18. `shareSelectedDevices`

### Purpose

Builds and sends the `POST /share` payload. Intelligently deduplicates the selection: if a full location (e.g. a whole building) is selected it is sent as a `location_id` entry; only partially-selected devices are sent individually as `device_ids`. Validates that a user and at least one device are present before calling the API.

### Signature

```js
shareSelectedDevices() → Promise<void>
```

### Gets

Reads from component state: `users`, `selectedDevices`, `selectedRole`, `nodesById`.

### Example state used

```js
users = "john.doe@example.com";
selectedRole = "2"; // Partial Access

// bld_01 fully selected (all its devices are in selectedIds)
// sw_99 is a lone device under bld_02, partially selected
```

### API Request

```
POST /api/share
```

### Payload sent

```js
{
  to_user: "john.doe@example.com",
  location_ids: ["bld_01"],        // full locations — no need to list individual devices
  device_ids: [
    {
      location_id: "bld_02",
      device_ids: ["sw_99"]        // only the specific device under bld_02
    }
  ],
  role: "2",
  force_flag: true,
  is_recursive: true,
  type: "smart_panel"
}
```

### Gives

On success:

```js
toastSuccess("Share access updated successfully");
users      → ""        // cleared
selectedIds → Set {}   // cleared
```

On validation failure:

```js
// No user entered:
toastWarning("Add a user to share with");

// No devices selected:
toastWarning("Select at least one device");
```

On API error:

```js
toastError("Failed to share selected devices");
```

---

## 19. `renderNode`

### Purpose

Recursively renders a `TreeNodeRow` for a node and all its loaded children. Called for each ID in `roots` to paint the full tree.

### Signature

```js
renderNode(nodeId: string) → JSX.Element | null
```

### Gets

```js
renderNode("bld_01");
```

### Gives

Returns a JSX tree. For `"bld_01"` with children `["flr_01", "sw_03"]` it renders:

```
<div key="bld_01">
  <TreeNodeRow node={nodesById["bld_01"]}
               childrenNodes={[
                 { id: "flr_01", type: "Floor",  render: () => renderNode("flr_01") },
                 { id: "sw_03",  type: "Switch", render: () => renderNode("sw_03") }
               ]}
               selectionState={{ checked: false, indeterminate: true }}
               isLoading={subLoadingId === "bld_01"}
               childHeading="Floor"      ← type of first child
               childCount={2}
               ... />
</div>
```

Returns `null` if `nodeId` is not found in `nodesById`.

---

# TreeNodeRow.jsx — Function Reference

---

## 20. `NodeCheckbox`

### Purpose

A fully custom styled checkbox that supports three visual states: unchecked, checked, and indeterminate. Bridges the native `<input type="checkbox">` (for accessibility) with a custom visual overlay.

### Props

| Prop            | Type          | Example                                   |
| --------------- | ------------- | ----------------------------------------- |
| `checked`       | `boolean`     | `true`                                    |
| `indeterminate` | `boolean`     | `false`                                   |
| `onChange`      | `(e) => void` | `(e) => onToggleCheck(e.target.checked)`  |
| `theme`         | `object`      | `{ colors: { primaryBrand: "#c9a35f" } }` |

### Gets

```js
<NodeCheckbox
	checked={false}
	indeterminate={true}
	onChange={(e) => handleCheckChange("bld_01", e.target.checked)}
	theme={{ colors: { primaryBrand: "#c9a35f" } }}
/>
```

### Gives

| `checked` | `indeterminate` | Visual                            |
| --------- | --------------- | --------------------------------- |
| `false`   | `false`         | Empty white box                   |
| `true`    | `false`         | Filled amber box with ✓ checkmark |
| `false`   | `true`          | Filled amber box with — dash      |

---

## 21. `TreeNodeRow`

### Purpose

Renders a single row in the hierarchy tree. Shows the expand chevron, checkbox, badge, node name, type, and count label. When expanded, renders a connector line and recursively renders children via `childrenNodes[i].render()`.

### Props

| Prop             | Type                | Example                                                                                           |
| ---------------- | ------------------- | ------------------------------------------------------------------------------------------------- |
| `node`           | `object`            | `{ _id: "bld_01", name: "HQ Building", type: "Building", leaf: false, expanded: true, level: 0 }` |
| `level`          | `number`            | `0`                                                                                               |
| `childrenNodes`  | `Array`             | `[{ id: "flr_01", type: "Floor", render: () => <TreeNodeRow .../> }]`                             |
| `selectionState` | `object`            | `{ checked: false, indeterminate: true }`                                                         |
| `onToggleExpand` | `() => void`        | `() => toggleExpand("bld_01")`                                                                    |
| `onToggleCheck`  | `(checked) => void` | `(checked) => handleCheckChange("bld_01", checked)`                                               |
| `isLoading`      | `boolean`           | `true` while children are being fetched                                                           |
| `childHeading`   | `string`            | `"Floor"` — shown in the divider label inside expanded section                                    |
| `childCount`     | `number`            | `3`                                                                                               |

### Gets (example render call)

```js
<TreeNodeRow
	node={{
		_id: "bld_01",
		name: "HQ Building",
		type: "Building",
		leaf: false,
		expanded: false,
		level: 0,
		device_count: 12,
	}}
	level={0}
	childrenNodes={[]}
	selectionState={{ checked: false, indeterminate: false }}
	onToggleExpand={() => toggleExpand("bld_01")}
	onToggleCheck={(c) => handleCheckChange("bld_01", c)}
	isLoading={false}
	childHeading="Floor"
	childCount={0}
/>
```

### Gives

Renders a row that looks like:

```
  ▼  ☐  [B]  HQ Building          12 Devices
             Building
```

When expanded (`node.expanded = true`) and children loaded:

```
  ▼  ☐  [B]  HQ Building          12 Devices
  │          Building
  │  ────────── Floor · 2 ──────────
  │    ▼  ☐  [F]  Floor 1         4 Devices
  │    ...
```

---

# SelectedDevicesPanel.jsx — Function Reference

---

## 22. `UserAvatar`

### Purpose

Renders a circular avatar showing the first 1–2 initials of a name, styled in amber. Used to represent users in the share panel.

### Props

| Prop   | Type                   | Example          |
| ------ | ---------------------- | ---------------- |
| `name` | `string`               | `"John Doe"`     |
| `size` | `"xs" \| "sm" \| "md"` | `"sm"` (default) |

### Gets → Gives

```js
<UserAvatar name="John Doe" size="sm" />
// Renders: amber circle (w-8 h-8) showing "JD"

<UserAvatar name="Alice" size="xs" />
// Renders: small amber circle (w-5 h-5) showing "A"

<UserAvatar name="" size="md" />
// Renders: medium amber circle (w-10 h-10) showing "?"
```

---

## 23. `devBadgeLabel`

### Purpose

Builds the short label shown inside each device's avatar circle in the selected-devices list. Combines the badge letter from `toBadge()` with the numeric part of the device name, or falls back to the item index + 1.

### Signature

```js
devBadgeLabel(device: object, index: number) → string
```

### Gets → Gives

```js
devBadgeLabel({ name: "Switch 3", type: "Switch" }, 0);
// toBadge → "S", name has "3" → "S3"

devBadgeLabel({ name: "Switch A", type: "Switch" }, 1);
// toBadge → "S", name has no digits, index 1 → "S2"  (index + 1)

devBadgeLabel({ name: "Device 12", type: "Device" }, 4);
// toBadge → "D", name has "12" → "D12"

devBadgeLabel({ name: "Panel", type: "Room" }, 0);
// toBadge → "R", name has no digits, index 0 → "R1"
```

---

## 24. `filteredAll` (useMemo)

### Purpose

Reactively filters `selectedDevices` by the text the user types into the search box inside the "View All" modal. Matches against both `name` and `type` fields, case-insensitively.

### Gets

Depends on `searchText` (state) and `selectedDevices` (prop).

```js
// selectedDevices:
[
	{ _id: "sw_01", name: "Switch 1", type: "Switch" },
	{ _id: "sw_02", name: "Switch 2", type: "Switch" },
	{ _id: "dev_01", name: "Panel A", type: "Device" },
];

searchText = "switch";
```

### Gives

```js
filteredAll → [
  { _id: "sw_01", name: "Switch 1", type: "Switch" },
  { _id: "sw_02", name: "Switch 2", type: "Switch" }
]

// searchText = "" (empty):
filteredAll → [all selectedDevices unchanged]

// searchText = "panel":
filteredAll → [{ _id: "dev_01", name: "Panel A", type: "Device" }]

// searchText = "xyz" (no match):
filteredAll → []
```

---

## 25. `SelectedDevicesPanel`

### Purpose

The right-side panel of the share screen. Shows the list of selected devices, a user search input, permission level radio-buttons, and the Share / Cancel action buttons. Also contains a "View All" modal with search for browsing large selections.

### Props

| Prop                | Type               | Example                                                                                  |
| ------------------- | ------------------ | ---------------------------------------------------------------------------------------- |
| `selectedDevices`   | `Array`            | `[{ _id: "sw_01", name: "Switch 1", type: "Switch", breadcrumb: "Building > Floor 1" }]` |
| `onRemove`          | `(device) => void` | Calls `removeSelectedDevice(device)`                                                     |
| `users`             | `string`           | `"john.doe@example.com"`                                                                 |
| `onUsersChange`     | `(value) => void`  | `setUsers`                                                                               |
| `selectedRole`      | `string`           | `"2"`                                                                                    |
| `onRoleChange`      | `(roleId) => void` | `setSelectedRole`                                                                        |
| `permissionOptions` | `Array`            | `[{ role_id: "3", role_name: "View Only", descrp: "..." }, ...]`                         |
| `onShare`           | `() => void`       | `shareSelectedDevices`                                                                   |
| `onCancel`          | `() => void`       | Closes the share panel                                                                   |
| `sharing`           | `boolean`          | `true` while API call is in-flight (disables button)                                     |

### Gets (example)

```js
<SelectedDevicesPanel
	selectedDevices={[
		{
			_id: "sw_01",
			name: "Switch 1",
			type: "Switch",
			breadcrumb: "HQ Building > Floor 1 > Room 101",
		},
	]}
	onRemove={removeSelectedDevice}
	users="john.doe@example.com"
	onUsersChange={setUsers}
	selectedRole="2"
	onRoleChange={setSelectedRole}
	permissionOptions={[
		{ role_id: "3", role_name: "View Only", descrp: "Can view building status." },
		{ role_id: "2", role_name: "Partial Access", descrp: "Can toggle switches." },
		{ role_id: "1", role_name: "Full Access", descrp: "Can manage hierarchy." },
	]}
	onShare={shareSelectedDevices}
	sharing={false}
	onCancel={() => {}}
/>
```

### Gives

Renders (from top to bottom):

```
┌─────────────────────────────────────┐
│ Share Device Access                 │
│ [1 Devices Selected]                │
├─────────────────────────────────────┤
│ SELECTED DEVICES (1)    [View All]  │
│  [S1] Switch 1                 ✕   │
│       HQ Building > Floor 1 > R101 │
├─────────────────────────────────────┤
│ SHARE WITH USER                     │
│ 🔍 john.doe@example.com        ✕   │
├─────────────────────────────────────┤
│ PERMISSION LEVEL                    │
│  ○  View Only                       │
│  ●  Partial Access   ← selected     │
│  ○  Full Access                     │
├─────────────────────────────────────┤
│ [Cancel]          [Share Access]    │
└─────────────────────────────────────┘
```

While `sharing = true`: "Share Access" button shows "Sharing..." and is disabled.

---

## Complete Data Flow

```
User opens Share screen
        │
        ▼
fetchTopHierarchy()
  └─ GET /top-hierarchy
  └─ normalizeTopHierarchy(response)
  └─ mergeNodes(roots, level=0, parent=null)
  └─ roots = ["bld_01", "bld_02"]
        │
        ▼
renderNode("bld_01") ─── renders TreeNodeRow
                               └─ toBadge(node)       → "B"
                               └─ getCountLabel(node) → "12 Devices"
        │
        ▼ (user clicks ▼ chevron on bld_01)
toggleExpand("bld_01")
  └─ fetchChildren("bld_01")
       ├─ GET /sub-hierarchy?hierarchy_id=bld_01  → normalizeSubHierarchy()
       ├─ GET /device-list?location_id=bld_01     → normalizeDeviceList()
       └─ mergeNodes([flr_01, sw_03], level=1, parent="bld_01")
        │
        ▼ (user checks bld_01 checkbox)
handleCheckChange("bld_01", true)
  └─ collectDescendantDeviceIds("bld_01")  → ["sw_01","sw_02","sw_03"]
  └─ selectedIds = Set { "sw_01","sw_02","sw_03" }
        │
        ▼
getSelectionState("bld_01")  → { checked: true, indeterminate: false }
selectedDevices (memo)       → [{ _id:"sw_01", breadcrumb:"..." }, ...]
        │
        ▼ (user fills in user + clicks Share Access)
shareSelectedDevices()
  └─ builds location_ids + device_ids payload
  └─ POST /api/share { to_user, location_ids, device_ids, role, ... }
  └─ toastSuccess / toastError
  └─ clears users + selectedIds
```
