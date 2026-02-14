export * from "./payloadcreation.native";

/**
 * Remove whitespaces from each value in the object. Both front and back.
 *
 * @param {object} data - Object value
 * @returns {object} Trimmed object
 *
 * @example
 * trimAllFieldsInObjectAndChildren({'b ': ' bob '}) => {'b ': 'bob'}
 */
export const trimAllFieldsInObjectAndChildren = (data) => {
	return JSON.parse(JSON.stringify(data).replace(/"\s+|\s+"/g, '"'));
};
