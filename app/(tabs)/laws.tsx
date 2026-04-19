import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, ScrollView } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';

const lawsData = [
  {
    id: '1',
    title: 'The Prohibition of Child Marriage Act, 2006',
    content: 'According to the International Research Centre for Women, almost 47 percent of girls are married before the age of 18. Currently, India ranks 13 in the world when it comes to child marriages. Since child marriage has been steeped into the Indian culture and tradition since centuries, it has been tough eliminating it.\n\nThe Prohibition of Child Marriage Act was made effective in 2007. This act defines child marriage as a marriage where the groom or the bride are underage, that is, the bride is under 18 years of age or the boy is younger than 21 years.\n\nParents trying to marry underage girls are subject to action under this law. Since the law makes these marriages illegal, it acts as a major deterrent.'
  },
  {
    id: '2',
    title: 'Special Marriage Act, 1954',
    content: 'The objectives of this act is to provide – a special form of marriage in certain cases, provide for registration of certain marriages and, to provide for divorce. In a country like India and with the diverse religions and cast, when people from different faiths and caste chose to get married they do it under the Special Marriage Act.\n\nIt is not applicable to the state of Jammu and Kashmir and also extends to intending spouses who are Indian nationals and living abroad.'
  },
  {
    id: '3',
    title: 'Dowry Prohibition Act, 1961',
    content: 'According to this act, taking or giving of dowry at the time of the marriage to the bride or the bridegroom and their family is to be penalised. Dowry system, giving and taking of dowry, is a norm in India. Dowry is often asked of the bride and her family by the groom and his family. The system has taken strong roots because women after marriage move in with their spouse and in-laws. Also, over the centuries, the lack for economic independence of women and the taboo towards divorce has resulted in bride burning. When demands for dowry even after marriage are not met by the girl’s families, many women are tortured, beaten and even burnt.\n\nIt is one of the major challenges that our society is grappling with. Women openly complaining about it has helped to spread the word and encourage other women to take a stand.'
  },
  {
    id: '4',
    title: 'Indian Divorce Act, 1969',
    content: 'The Indian Divorce Act allows the dissolution of marriage, mutual consent, nullity of marriage, judicial separation and restitution of conjugal rights.\n\nFamily Courts are established to file, hear, and dispose of such cases.'
  },
  {
    id: '5',
    title: 'Maternity Benefit Act, 1861',
    content: 'This act regulates the employment of women and maternity benefits mandated by law. It states that a woman employee who has worked in an organisation for a period of at least 80 days during the 12 months preceding the date of her expected delivery is entitled to receive maternity benefits, which includes maternity leave, nursing breaks, medical allowance, etc.'
  },
  {
    id: '6',
    title: 'Medical Termination of Pregnancy Act, 1971',
    content: 'The Act came into effect into 1972, was amended in 1975 and 2002. The aim of the Act is to reduce the occurrence of illegal abortion and consequent maternal mortality and morbidity.\n\nIt clearly states the conditions under which a pregnancy can be ended or aborted and specifies the persons qualified to conduct the same.'
  },
  {
    id: '7',
    title: 'Sexual Harassment of Women at Workplace Act, 2013',
    content: 'To ensure women’s safety at workplace, this Act seeks to protect them from sexual harassment at their place of work. Thirty-six percent of Indian companies and 25 percent among MNC’s are not complaint with the Sexual Harassment Act according to a FICCI-EY November 2015 report.\n\nSexual harassment at workplace also includes – the use of language with sexual overtones, invasion of private space with a male colleague hovering too close for comfort, subtle touches and innuendoes.'
  },
  {
    id: '8',
    title: 'Indecent Representation of Women (Prevention) Act, 1986',
    content: 'This Act prohibits indecent representation of women through advertisement or in publications, writings, paintings, figures or in any other manner.'
  },
  {
    id: '9',
    title: 'National Commission for Women Act, 1990',
    content: 'The National Commission for Women (NCW) is a statutory body of the Government of India, established in January 1992. Lalitha Kumara mangalam was appointed its Chairperson in 2014.\n\nThe NCW represents the rights of women in India and provides a voice for their issues and concerns. The National Commission for Women Act aims to improve the status of women and worked for their economic empowerment.'
  },
  {
    id: '10',
    title: 'Equal Remuneration Act, 1976',
    content: 'This Act prevents discrimination in terms of remuneration. It provides for payment of equal recompense to men and women workers.\n\nIt is necessary to know these and other laws in place to protect the interests of women. Only if you are aware of your rights can you fight against any injustice meted out to you at home, at the workplace, or in the society.'
  }
];

export default function LawsScreen() {
  const [selectedLaw, setSelectedLaw] = useState<typeof lawsData[0] | null>(null);

  const renderItem = ({ item }: { item: typeof lawsData[0] }) => (
    <TouchableOpacity style={styles.lawCard} onPress={() => setSelectedLaw(item)}>
      <View style={styles.lawIconContainer}>
        <FontAwesome name="balance-scale" size={24} color="#e91e63" />
      </View>
      <View style={styles.lawTitleContainer}>
        <Text style={styles.lawTitle}>{item.title}</Text>
      </View>
      <FontAwesome name="chevron-right" size={16} color="#ccc" style={styles.chevron} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Women Safety Laws</Text>
      
      <FlatList 
        data={lawsData}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
      />

      <Modal
        visible={!!selectedLaw}
        animationType="slide"
        onRequestClose={() => setSelectedLaw(null)}
        presentationStyle="pageSheet"
      >
        {selectedLaw && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalHeaderTitle}>Law Details</Text>
              <TouchableOpacity onPress={() => setSelectedLaw(null)} style={styles.closeBtn}>
                <FontAwesome name="times" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              <View style={styles.modalContent}>
                <View style={styles.modalIconBox}>
                  <FontAwesome name="balance-scale" size={48} color="#e91e63" />
                </View>
                <Text style={styles.modalTitle}>{selectedLaw.title}</Text>
                <View style={styles.divider} />
                <Text style={styles.modalDesc}>{selectedLaw.content}</Text>
              </View>
            </ScrollView>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e91e63',
    marginBottom: 20,
    textAlign: 'center',
    marginTop: 10,
  },
  listContainer: {
    paddingBottom: 20,
  },
  lawCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  lawIconContainer: {
    backgroundColor: '#fff0f5',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  lawTitleContainer: {
    flex: 1,
  },
  lawTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    lineHeight: 22,
  },
  chevron: {
    marginLeft: 10,
  },
  
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  closeBtn: {
    padding: 5,
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    padding: 24,
  },
  modalIconBox: {
    alignItems: 'center',
    marginVertical: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#e91e63',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 30,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 16,
  },
  modalDesc: {
    fontSize: 18,
    color: '#444',
    lineHeight: 28,
    textAlign: 'justify',
  }
});
