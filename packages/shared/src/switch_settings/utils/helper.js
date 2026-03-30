import { deviceConfig } from "../constant";

const getMenuConfig = (deviceName) => deviceConfig[deviceName]?.menu ?? [];

export { getMenuConfig };
