import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

const PATHS = {
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  back: 'M14.5 6l-6 6 6 6',
  close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  pencil: 'M4 20l1.2-4.6L16.6 4a2 2 0 0 1 2.9 0l.5.5a2 2 0 0 1 0 2.9L8.6 18.8 4 20zM14.6 6l3.4 3.4',
  trash: 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5',
  left: 'M14.5 6l-6 6 6 6',
  right: 'M9.5 6l6 6-6 6',
  arrow: 'M7.5 16.5l9-9M9 7.5h7.5V15',
  shelf: 'M4 4.5h3.5v15H4zM9.5 4.5H13v15H9.5zM15.2 6.3l3.2-.9 3.4 13.2-3.2.9z',
  diary: 'M7 3.5h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7zM4.5 7.5H7M4.5 12H7M4.5 16.5H7M11 8.5h4.5',
  chart: 'M5 20v-8M12 20V4.5M19 20v-5.5',
  flame:
    'M12 3.5c.5 3 4.8 4.8 4.8 9.5a4.8 4.8 0 0 1-9.6 0c0-1.7.8-3 1.8-4 .3 1.5 1 2.2 1.8 2.5-.6-3 .1-5.7 1.2-8z',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 22,
  color = colors.text,
  weight = 2,
}: {
  name: IconName;
  size?: number;
  color?: string;
  weight?: number;
}) {
  return (
    // Wrapped in a view so it stacks like one: on the web a bare <svg> would be
    // painted underneath any absolutely-positioned fill behind it.
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d={PATHS[name]}
          stroke={color}
          strokeWidth={weight}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}
