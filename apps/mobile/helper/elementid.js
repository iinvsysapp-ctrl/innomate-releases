import { elementProps } from "@packages/shared";
export function elementProps(id, additionalProps = {}) {
 return {
  testID: id,
  accessibilityLabel: "com.CaaZa_Smart:id/" + id,
  ...additionalProps,
 };
}
