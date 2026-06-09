import { useState, useRef, useMemo } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, SectionList, Text, View, TouchableOpacity, ScrollView } from "react-native";

import { convertedData } from "./mocks/motorcycles";

// Alturas exatas dos elementos para cálculo matemático do layout de rolagem
const HEADER_HEIGHT = 60;
const ITEM_HEIGHT = 180; // Altura do card (164) + margens verticais (16)
const FOOTER_HEIGHT = 60;

export default function App() {
  const sectionListRef = useRef<SectionList>(null);
  const [activeCategory, setActiveCategory] = useState(convertedData[0]?.title);

  // Pré-calcula a posição exata de cada item da lista (FlatIndex) para suporte nativo de rolagem
  const getItemLayout = useMemo(() => {
    const elements: { type: 'header' | 'item' | 'footer'; sectionIndex: number; itemIndex?: number }[] = [];
    
    convertedData.forEach((section, sIdx) => {
      elements.push({ type: 'header', sectionIndex: sIdx });
      section.data.forEach((_, iIdx) => {
        elements.push({ type: 'item', sectionIndex: sIdx, itemIndex: iIdx });
      });
      elements.push({ type: 'footer', sectionIndex: sIdx });
    });

    const layoutMap = elements.map((el, index) => {
      let length = 0;
      if (el.type === 'header') length = HEADER_HEIGHT;
      else if (el.type === 'item') length = ITEM_HEIGHT;
      else if (el.type === 'footer') length = FOOTER_HEIGHT;

      let offset = 0;
      for (let i = 0; i < index; i++) {
        const prevEl = elements[i];
        if (prevEl.type === 'header') offset += HEADER_HEIGHT;
        else if (prevEl.type === 'item') offset += ITEM_HEIGHT;
        else if (prevEl.type === 'footer') offset += FOOTER_HEIGHT;
      }

      return { length, offset, index };
    });

    return (data: any, index: number) => {
      if (index < 0 || index >= layoutMap.length) {
        return { length: 0, offset: 0, index };
      }
      return layoutMap[index];
    };
  }, []);

  const handleCategoryPress = (category: string, index: number) => {
    setActiveCategory(category);
    try {
      sectionListRef.current?.scrollToLocation({
        sectionIndex: index,
        itemIndex: 0,
        animated: true,
        viewOffset: HEADER_HEIGHT, // Rola para que o cabeçalho fique totalmente visível no topo
        viewPosition: 0,
      });
    } catch (error) {
      console.warn("Falha ao rolar para a categoria: ", error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Filtros horizontais de categorias */}
      <View style={styles.filterWrapper}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContainer}
        >
          {convertedData.map((section, index) => {
            const isActive = activeCategory === section.title;
            return (
              <TouchableOpacity
                key={section.title}
                style={[
                  styles.filterButton,
                  isActive && styles.filterButtonActive
                ]}
                onPress={() => handleCategoryPress(section.title, index)}
              >
                <Text style={[
                  styles.filterButtonText,
                  isActive && styles.filterButtonTextActive
                ]}>
                  {section.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <SectionList 
        ref={sectionListRef}
        sections={convertedData}
        keyExtractor={(item) => item.id}
        getItemLayout={getItemLayout}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.itemCard}>
            {/* Cabeçalho do Card: Apenas o ID (presente no mock original) */}
            <View style={styles.cardHeader}>
              <View style={styles.refBadge}>
                <Text style={styles.refText}>ID: #{item.id}</Text>
              </View>
            </View>

            {/* Marca e Modelo (presentes no mock original) */}
            <Text style={styles.brandText}>{item.brand.toUpperCase()}</Text>
            <Text style={styles.modelText}>{item.model}</Text>

            {/* Separador sutil */}
            <View style={styles.divider} />

            {/* Rodapé: Ano (presente no mock original) */}
            <View style={styles.cardFooter}>
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>📅</Text>
                <Text style={styles.infoValueText}>{item.year}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.sectionLine} />
          </View>
        )}
        renderSectionFooter={({ section: { quantity }}) => (
          <View style={styles.sectionFooter}>
            <Text style={styles.sectionCounted}>Total: {quantity} motocicletas</Text>
          </View>
        )}
      />
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0f19', // Fundo azul marinho escuro muito premium
  },
  filterWrapper: {
    paddingVertical: 16,
    backgroundColor: '#0b0f19',
    borderBottomWidth: 1,
    borderBottomColor: '#1e2d4a',
  },
  filterScrollContainer: {
    paddingHorizontal: 16,
  },
  filterButton: {
    backgroundColor: '#131e35',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#1e2d4a',
  },
  filterButtonActive: {
    backgroundColor: '#2563eb', // Azul brilhante da imagem do filtro ativo
    borderColor: '#2563eb',
  },
  filterButtonText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '700',
  },
  filterButtonTextActive: {
    color: '#ffffff',
  },
  sectionHeader: {
    backgroundColor: '#0b0f19',
    paddingHorizontal: 16,
    height: 60, // Altura fixa exata
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#38bdf8', // Cor de destaque para categorias
    marginRight: 12,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#1e2d4a', // Divisória suave entre seções
  },
  sectionFooter: {
    paddingHorizontal: 16,
    height: 60, // Altura fixa exata
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  sectionCounted: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94a3b8',
    backgroundColor: '#131e35',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1e2d4a',
  },
  itemCard: {
    backgroundColor: '#131e35', // Card levemente mais claro que o fundo principal
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e2d4a', // Borda sutil de tom azulado escuro
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
    height: 164, // Altura fixa exata
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  refBadge: {
    backgroundColor: '#1a243d', // Fundo escuro destacado para o ID/badge
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: '#2e3c5a',
  },
  refText: {
    color: '#94a3b8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  brandText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  modelText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#1e2d4a',
    marginVertical: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  infoValueText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94a3b8',
  },
});
