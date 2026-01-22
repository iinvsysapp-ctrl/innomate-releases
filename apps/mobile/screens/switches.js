import * as React from "react"
import Svg, {
  Rect,
  Path,
  Ellipse,
  Circle,
  Defs,
  LinearGradient,
  Stop,
  RadialGradient,
} from "react-native-svg"

const SwitchON = (props) => {
  return (
    <Svg
      width={55}
      height={78}
      viewBox="0 0 55 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Rect
        x={3.5}
        y={2}
        width={50.49}
        height={74}
        rx={5}
        fill="url(#prefix__paint0_linear)"
        stroke="url(#prefix__paint1_linear)"
        strokeWidth={0}
      />
      <Rect
        x={8.143}
        y={6.725}
        width={40.855}
        height={65.982}
        rx={7}
        stroke="url(#prefix__paint2_linear)"
        strokeWidth={0}
      />
      <Path
        d="M8.734 15.548c-.054.28-.109.583-.163.91.005-.26.04-.57.163-.91.446-2.317.86-3.064.973-3.383l.026-.08a6 6 0 015.79-4.153l26.895.367a5 5 0 014.706 3.515l1.445 4.645c-1.442-1.909-3.011-3.041-4.021-2.863H10.464c-1.041.681-1.518 1.363-1.73 1.952z"
        fill="url(#prefix__paint3_linear)"
      />
      <Path
        d="M8.57 16.459c.506-3.041 1.01-3.936 1.137-4.294l.026-.08a6 6 0 015.79-4.153l26.895.367a5 5 0 014.706 3.515l1.445 4.645c-1.442-1.909-3.011-3.041-4.021-2.863H10.464c-1.64 1.074-1.88 2.147-1.893 2.863z"
        stroke="url(#prefix__paint4_linear)"
      />
      <Path
        d="M41.147 13.596H14.053c-4.102 0-7.322 3.51-7.04 7.602 1.114 16.13 1.472 32.435 1.57 43.37.034 3.865 3.166 6.992 7.032 6.992H40.88c3.797 0 6.897-3.026 6.95-6.823.175-12.73.23-30.19 1.324-41.725.446-4.714-3.272-9.416-8.007-9.416z"
        fill="url(#prefix__paint5_linear)"
        stroke="url(#prefix__paint6_linear)"
        strokeWidth={2}
      />
      <Path
        d="M46 54c0 10.493-8.059 19-18 19s-18-8.507-18-19 8.059-19 18-19 18 8.507 18 19z"
        fill="url(#prefix__paint7_radial)"
      />
      <Rect
        x={25.423}
        y={46.185}
        width={6.356}
        height={19.274}
        rx={3.178}
        fill="url(#prefix__paint8_linear)"
        stroke="url(#prefix__paint9_radial)"
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <Circle
        cx={28}
        cy={29}
        r={6}
        stroke="url(#prefix__paint10_radial)"
        strokeWidth={2}
      />
      <Defs>
        <LinearGradient
          id="prefix__paint0_linear"
          x1={28.745}
          y1={0}
          x2={28.745}
          y2={78}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#E8E8E8" />
          <Stop offset={1} stopColor="#AFB1B0" />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint1_linear"
          x1={28.745}
          y1={0}
          x2={28.745}
          y2={78}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#fff" />
          <Stop offset={1} stopColor="#626060" stopOpacity={0.4} />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint2_linear"
          x1={28.57}
          y1={5.725}
          x2={28.57}
          y2={73.706}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#B1B1B1" />
          <Stop offset={1} stopColor="#868585" stopOpacity={0.46} />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint3_linear"
          x1={28.39}
          y1={7.872}
          x2={28.39}
          y2={13.954}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#7B7B7B" />
          <Stop offset={1} stopColor="#fff" />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint4_linear"
          x1={28.375}
          y1={7.872}
          x2={28.375}
          y2={16.459}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#5C5C5C" stopOpacity={0.81} />
          <Stop offset={1} stopColor="#F1F1F1" stopOpacity={0.58} />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint5_linear"
          x1={28.57}
          y1={13.596}
          x2={28.57}
          y2={71.56}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#B0B2B1" />
          <Stop offset={1} stopColor="#EAECEB" />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint6_linear"
          x1={28.57}
          y1={13.596}
          x2={28.57}
          y2={71.56}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#EDEDED" />
          <Stop offset={1} stopOpacity={0.58} />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint8_linear"
          x1={28.194}
          y1={55.567}
          x2={29.279}
          y2={55.567}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#53FF26" />
          <Stop offset={0.26} stopColor="#76F156" />
          <Stop offset={0.505} stopColor="#64FD3C" />
          <Stop offset={0.818} stopColor="#ACFD97" />
          <Stop offset={1} stopColor="#71FF4D" />
        </LinearGradient>
        <RadialGradient
          id="prefix__paint7_radial"
          cx={0}
          cy={0}
          r={1}
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(0 19 -18 0 28 54)"
        >
          <Stop stopColor="#B1FF74" />
          <Stop offset={1} stopColor="#C8FF9D" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient
          id="prefix__paint9_radial"
          cx={0}
          cy={0}
          r={1}
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(0 -11 4.3366 0 28.5 56)"
        >
          <Stop offset={0.045} stopColor="#fff" />
          <Stop offset={1} stopColor="#fff" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient
          id="prefix__paint10_radial"
          cx={0}
          cy={0}
          r={1}
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(0 7 -7 0 28 29)"
        >
          <Stop />
          <Stop offset={0.854} stopColor="#757575" stopOpacity={0.56} />
          <Stop offset={1} stopColor="#151515" stopOpacity={0.56} />
        </RadialGradient>
      </Defs>
    </Svg>
  )
}
const SwitchOff = (props) => {
  return (
    <Svg
      width={55}
      height={78}
      viewBox="0 0 58 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Rect
        x={2.5}
        y={2}
        width={50.45}
        height={74}
        rx={5}
        fill="url(#prefix__paint0_linear)"
        stroke="url(#prefix__paint1_linear)"
        strokeWidth={4}
      />
      <Rect
        x={3}
        y={-3}
        width={34.529}
        height={63.079}
        rx={4}
        transform="matrix(1 0 0 -1 6.875 67.415)"
        stroke="url(#prefix__paint2_linear)"
        strokeWidth={6}
      />
      <Path
        d="M7.164 63.166C7.11 62.808 7.054 62.42 7 62c.005.335.04.731.164 1.166.451 2.969.869 3.925.982 4.334a7.303 7.303 0 007.077 5.5H35.89a11 11 0 0010.58-7.99l.53-1.864c-1.529 2.75-2.675 2.75-3.694 2.52H8.91c-1.051-.872-1.532-1.744-1.747-2.5z"
        fill="url(#prefix__paint3_linear)"
      />
      <Path
        d="M7 62c.51 3.896 1.02 5.042 1.146 5.5v0a7.303 7.303 0 007.077 5.5H35.89a11 11 0 0010.58-7.99l.53-1.864c-1.529 2.75-2.675 2.75-3.694 2.52H8.91C7.255 64.293 7.014 62.917 7 62z"
        stroke="url(#prefix__paint4_linear)"
      />
      <Path
        d="M38.937 67.55H14.424c-4.074 0-7.285-3.465-7.034-7.531C8.464 42.643 8.8 25.017 8.887 13.366c.029-3.865 3.16-6.992 7.027-6.992H38.52c3.805 0 6.91 3.035 6.956 6.84.172 13.772.213 32.967 1.311 45.228.414 4.618-3.214 9.108-7.85 9.108z"
        fill="url(#prefix__paint5_linear)"
        stroke="url(#prefix__paint6_linear)"
        strokeWidth={2}
      />
      <Rect
        width={1.275}
        height={14.275}
        rx={0.637}
        transform="matrix(1 0 0 -1 27.022 62.96)"
        fill="url(#prefix__paint7_linear)"
      />
      <Ellipse
        rx={18.655}
        ry={18.93}
        transform="matrix(1 0 0 -1 27.245 22.57)"
        fill="url(#prefix__paint8_radial)"
      />
      <Circle
        r={6.5}
        transform="matrix(1 0 0 -1 27 22)"
        stroke="url(#prefix__paint9_radial)"
      />
      <Defs>
        <LinearGradient
          id="prefix__paint0_linear"
          x1={27.02}
          y1={0}
          x2={27.02}
          y2={78}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#E8E8E8" />
          <Stop offset={1} stopColor="#AFB1B0" />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint1_linear"
          x1={27.02}
          y1={0}
          x2={27.02}
          y2={78}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#fff" />
          <Stop offset={1} stopColor="#626060" stopOpacity={0.4} />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint2_linear"
          x1={20.265}
          y1={0}
          x2={20.265}
          y2={69.079}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#D3D0D0" />
          <Stop offset={1} stopColor="#B0AEAE" stopOpacity={0.56} />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint3_linear"
          x1={27}
          y1={73}
          x2={27}
          y2={65.208}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#7B7B7B" />
          <Stop offset={1} stopColor="#676565" />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint4_linear"
          x1={26.985}
          y1={73}
          x2={26.985}
          y2={62}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#5C5C5C" stopOpacity={0.81} />
          <Stop offset={1} stopColor="#F1F1F1" stopOpacity={0.58} />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint5_linear"
          x1={27.522}
          y1={67.55}
          x2={27.522}
          y2={6.374}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#E2E2E2" />
          <Stop offset={1} stopColor="#C2C5C3" />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint6_linear"
          x1={27.522}
          y1={67.55}
          x2={27.522}
          y2={6.374}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#A7A5A5" />
          <Stop offset={1} stopColor="#F5F2F2" stopOpacity={0.58} />
        </LinearGradient>
        <LinearGradient
          id="prefix__paint7_linear"
          x1={0.255}
          y1={6.882}
          x2={1.275}
          y2={6.882}
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#9F9F9F" />
          <Stop offset={0.26} stopColor="#656665" />
          <Stop offset={0.505} stopColor="#4F514F" />
          <Stop offset={0.583} stopColor="#454645" />
          <Stop offset={1} stopColor="#929292" />
        </LinearGradient>
        <RadialGradient
          id="prefix__paint8_radial"
          cx={0}
          cy={0}
          r={1}
          gradientUnits="userSpaceOnUse"
          gradientTransform="rotate(89.475 -.225 18.878) scale(17.7192 17.4616)"
        >
          <Stop stopColor="#FF7474" stopOpacity={0.55} />
          <Stop offset={0.279} stopColor="#FFBCBC" stopOpacity={0.396} />
          <Stop offset={0.36} stopColor="#FBFBFB" stopOpacity={0.379} />
          <Stop offset={0.361} stopColor="#fff" stopOpacity={0.352} />
          <Stop offset={0.489} stopColor="#FE8D7B" stopOpacity={0.333} />
          <Stop offset={1} stopColor="#FFCC9D" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient
          id="prefix__paint9_radial"
          cx={0}
          cy={0}
          r={1}
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(0 7 -7 0 7 7)"
        >
          <Stop stopColor="#FF3E3E" />
          <Stop offset={0.854} stopColor="#FF2D2D" stopOpacity={0.56} />
          <Stop offset={1} stopColor="red" stopOpacity={0.56} />
        </RadialGradient>
      </Defs>
    </Svg>
  )
}
export { SwitchON, SwitchOff }
