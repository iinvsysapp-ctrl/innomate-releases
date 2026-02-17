
/**
 * Remove whitespaces from each values in the object.. Both front and back
 *
 * @param data Object value.
 * 
 * trimAllFieldsInObjectAndChildren({'b ': ' bob '}), {'b': 'bob'}) returns {'b ': 'bob'}), {'b': 'bob'}
 * 
 * Written by Bala
 */
export const trimAllFieldsInObjectAndChildren = (data) => {
  return JSON.parse(JSON.stringify(data).replace(/"\s+|\s+"/g, '"'));
}
