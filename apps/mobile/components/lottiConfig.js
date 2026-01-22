import { PRIMARY, SECONDARY } from "../config/theme"
export const ADDDEVICE_ANIMATION_PATH = {
  car_searching: require("../assets/lotte/car-searching.json"),
  search_icon: require("../assets/lotte/search-icon.json"),
  mobile_search: require("../assets/lotte/search-animation.json"),
  waitingTime_red: require("../assets/lotte/waitingTime-red.json"),
  dataTransfer: require("../assets/lotte/dataTransfer.json"),
}

export const ADDDEVICE_ANIMATION_FILTERS = {
  car_searching: [
    {
      keypath: "Shape Layer 1",
      color: PRIMARY,
    },
    {
      keypath: "Shape Layer 2",
      color: PRIMARY,
    },
    {
      keypath: "Shape Layer 3",
      color: PRIMARY,
    },
    {
      keypath: "Shape Layer 4",
      color: PRIMARY,
    },
  ],
  search_icon: [
    {
      keypath: "Layer 1/search Outlines",
      color: PRIMARY,
    },
    {
      keypath: "Layer 2/search Outlines",
      color: SECONDARY,
    },
  ],
  mobile_search: [
    {
      keypath: "Shape Layer 1",
      color: PRIMARY,
    },
    {
      keypath: "Shape Layer 2",
      color: SECONDARY,
    },
  ],
}

export const ADDEVICE_ANIMATION = {

}
