import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import {
  hpFromPx,
  wpFromPx,
} from "../../Application_Configuration_Modules/Scheduler_Module/scheduler_component/config";

function SettingIconSVG(props) {
  return (
    <Svg
      width={wpFromPx(19)}
      height={hpFromPx(20)}
      viewBox="0 0 14 15"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <G clipPath="url(#clip0_1503_6693)">
        <Path
          d="M5.23 2.75l.43-1.11A1 1 0 016.59 1h.82a1 1 0 01.93.64l.43 1.11 1.46.84 1.18-.18a1 1 0 011 .49l.4.7a1 1 0 01-.08 1.13l-.73.93v1.68l.75.93a1 1 0 01.08 1.13l-.4.7a1 1 0 01-1 .49l-1.18-.18-1.46.84-.43 1.11a1 1 0 01-.93.64h-.84a1 1 0 01-.93-.64l-.43-1.11-1.46-.84-1.18.18a1 1 0 01-1-.49l-.4-.7a1 1 0 01.08-1.13L2 8.34V6.66l-.75-.93a1 1 0 01-.08-1.13l.4-.7a1 1 0 011-.49l1.18.18 1.48-.84zM5 7.5a2 2 0 104 0 2 2 0 00-4 0z"
          stroke="#797979"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1503_6693">
          <Path fill="#fff" transform="translate(0 .5)" d="M0 0H14V14H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default SettingIconSVG;
