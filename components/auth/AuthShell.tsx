import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';

import { BrandTheme } from '@/constants/theme';
import { AuthBackground } from '@/components/auth/AuthBackground';
import { BrandMark } from '@/components/auth/BrandMark';

type Props = {
  children: ReactNode;
};

export function AuthShell({ children }: Props) {
  return (
    <AuthBackground>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
        <View style={styles.content}>
          <BrandMark />
          {children}
        </View>
      </SafeAreaView>
    </AuthBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: BrandTheme.spacing.lg,
    paddingTop: 18,
    paddingBottom: BrandTheme.spacing.lg,
    gap: BrandTheme.spacing.lg,
  },
});
