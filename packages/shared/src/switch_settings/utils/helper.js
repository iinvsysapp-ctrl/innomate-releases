import { deviceConfigParams } from "../constant";

const getMenuConfig = (deviceName) => deviceConfigParams[deviceName]?.menu ?? [];

export { getMenuConfig };
