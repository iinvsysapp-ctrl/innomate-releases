export function elementProps(id, additionalProps = {}) {
  return {
    id: id,
    "data-testid": id,
    ...additionalProps,
  };
}
