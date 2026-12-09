import { StyleSheet, View } from 'react-native';

import { palette, space } from '@/constants/tokens';

import { AppText } from './app-text';

/** A rule with a word in the middle, between two ways of doing the same thing ("or"). */
export function Divider({ label }: { label: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <AppText variant="label" color="textFaint">
        {label}
      </AppText>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  line: { flex: 1, height: 1, backgroundColor: palette.border },
});
