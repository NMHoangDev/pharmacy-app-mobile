import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { CatalogCategory } from '@/lib/catalog-api';
import { BrandTheme } from '@/constants/theme';

type Props = {
  categories: CatalogCategory[];
};

export function CategoryPills({ categories }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {categories.map((item) => (
        <View key={String(item.id)} style={styles.pill}>
          <Text style={styles.label}>{item.name}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 10,
    paddingRight: 4,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.86)',
    borderWidth: 1,
    borderColor: BrandTheme.colors.border,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandTheme.colors.text,
  },
});
