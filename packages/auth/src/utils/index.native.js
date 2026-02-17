export * from "./payloadcreation.native";

export const trimAllFieldsInObjectAndChildren = (data) => {
	return JSON.parse(JSON.stringify(data).replace(/"\s+|\s+"/g, '"'));
};
