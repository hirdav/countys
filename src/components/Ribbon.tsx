import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, LINE } from '@/theme';

/** A cloth bookmark ribbon with a swallowtail end, hanging straight down. */
export function Ribbon({
  color,
  width = 14,
  length = 40,
  style,
}: {
  color: string;
  width?: number;
  length?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const inset = LINE / 2;
  const notch = Math.min(width * 0.45, length * 0.4);
  const d =
    `M${inset} ${inset} H${width - inset} V${length - inset} ` +
    `L${width / 2} ${length - inset - notch} L${inset} ${length - inset} Z`;
  return (
    <Svg width={width} height={length} style={style}>
      <Path d={d} fill={color} stroke={colors.ink} strokeWidth={LINE} strokeLinejoin="round" />
    </Svg>
  );
}
