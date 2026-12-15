import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { POS_THEME, formatCurrency } from '../../constants/posTheme';

export function TicketModal() {
  return null;
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(6, 4, 14, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '85%',
    backgroundColor: POS_THEME.bgSecondary,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
    padding: 18,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  modalIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { color: POS_THEME.textPrimary, fontSize: 17, fontWeight: '800' },
  modalSubtitle: { color: POS_THEME.textSecondary, fontSize: 12 },
  closeIconBtn: { padding: 6, borderRadius: 8, backgroundColor: POS_THEME.surface },
  modalBody: { maxHeight: 340 },
  modalFooter: { flexDirection: 'row', gap: 10 },
  primaryModalBtnWrap: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  primaryModalBtn: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  primaryModalBtnText: { color: POS_THEME.darkText, fontSize: 14, fontWeight: '900' },
  secondaryModalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: POS_THEME.surface,
    borderWidth: 1,
    borderColor: POS_THEME.borderAccent,
  },
  secondaryModalBtnText: { color: POS_THEME.textPrimary, fontSize: 14, fontWeight: '700' },
  receiptPaper: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, gap: 4 },
  receiptBrand: { color: '#0D0A1A', fontSize: 16, fontWeight: '900', textAlign: 'center' },
  receiptMeta: { color: '#475569', fontSize: 11.5, textAlign: 'center' },
  receiptDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
    borderStyle: 'dashed',
    marginVertical: 8,
  },
  receiptItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  receiptItemName: { color: '#0F172A', fontSize: 12.5, fontWeight: '700' },
  receiptItemSub: { color: '#64748B', fontSize: 11 },
  receiptItemAmt: { color: '#0F172A', fontSize: 12.5, fontWeight: '700' },
  receiptSumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  receiptTotalLabel: { color: '#0F172A', fontSize: 15, fontWeight: '900' },
  receiptTotalVal: { color: '#FF5A00', fontSize: 16, fontWeight: '900' },
});