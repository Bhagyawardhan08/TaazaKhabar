import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../context/ThemeContext';

interface LanguageModalProps {
  visible: boolean;
  onClose: () => void;
  languages: Array<{ code: string; name: string }>;
  onSelectLanguage: (code: string) => void;
  currentLanguage: string;
}

const LanguageModal: React.FC<LanguageModalProps> = ({
  visible,
  onClose,
  languages,
  onSelectLanguage,
  currentLanguage,
}) => {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
            {t('selectLanguage')}
          </Text>
          
          {languages.map((lang) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.languageOption,
                { borderBottomColor: theme.colors.border },
                currentLanguage === lang.code && { backgroundColor: 'rgba(255, 0, 0, 0.1)' }
              ]}
              onPress={() => onSelectLanguage(lang.code)}
            >
              <Text
                style={[
                  styles.languageText,
                  { color: theme.colors.text },
                  currentLanguage === lang.code && { fontWeight: 'bold' }
                ]}
              >
                {lang.name}
              </Text>
              {currentLanguage === lang.code && (
                <Text style={[styles.checkmark, { color: theme.colors.primary }]}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
          
          <TouchableOpacity
            style={[
              styles.cancelButton,
              { 
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.primary
              }
            ]}
            onPress={onClose}
          >
            <Text style={[styles.cancelText, { color: '#FFFFFF' }]}>
              {t('cancel')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    borderRadius: 8,
    padding: 16,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  languageOption: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  languageText: {
    flex: 1,
    fontSize: 16,
  },
  checkmark: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  cancelButton: {
    marginTop: 16,
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default LanguageModal;