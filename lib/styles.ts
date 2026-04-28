import { StyleSheet } from 'react-native';

export const appStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4efe6',
  },
  screen: {
    padding: 20,
    paddingBottom: 44,
    gap: 16,
  },
  heroCard: {
    backgroundColor: '#16302b',
    borderRadius: 24,
    padding: 24,
    gap: 8,
  },
  eyebrow: {
    color: '#f4d58d',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: '#fffdf7',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
  },
  heroCopy: {
    color: '#dce5dc',
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#fffdf8',
    borderRadius: 24,
    padding: 18,
    gap: 14,
  },
  highlightCard: {
    backgroundColor: '#f4d58d',
    borderRadius: 24,
    padding: 20,
    gap: 4,
  },
  highlightLabel: {
    color: '#3d2d12',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  highlightValue: {
    color: '#1e1405',
    fontSize: 42,
    lineHeight: 48,
    fontWeight: '900',
  },
  highlightCopy: {
    color: '#4e3f24',
    fontSize: 15,
  },
  sectionTitle: {
    color: '#15291f',
    fontSize: 22,
    fontWeight: '800',
  },
  sectionCopy: {
    color: '#57655b',
    fontSize: 14,
    lineHeight: 21,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    color: '#203229',
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#f2ecdf',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: '#102018',
    fontSize: 16,
  },
  inputError: {
    borderWidth: 1,
    borderColor: '#bb5c45',
  },
  errorText: {
    color: '#bb5c45',
    fontSize: 13,
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: '#16302b',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fffaf0',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: '#d7e7db',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#16302b',
    fontSize: 15,
    fontWeight: '800',
  },
  tabRow: {
    flexDirection: 'row',
    gap: 10,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#e4dfd4',
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#16302b',
  },
  tabLabel: {
    color: '#5a665e',
    fontWeight: '700',
  },
  tabLabelActive: {
    color: '#fffdf8',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#fffdf8',
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  metricLabel: {
    color: '#5c6a61',
    fontSize: 13,
    fontWeight: '700',
  },
  metricValue: {
    color: '#13261f',
    fontSize: 24,
    fontWeight: '800',
  },
  rowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ebe4d7',
  },
  rowTitle: {
    color: '#192d23',
    fontSize: 15,
    fontWeight: '700',
  },
  rowSubtitle: {
    color: '#68776e',
    fontSize: 13,
    marginTop: 2,
  },
  rowValue: {
    color: '#15291f',
    fontSize: 15,
    fontWeight: '800',
  },
  formula: {
    color: '#3d4c42',
    fontSize: 15,
    lineHeight: 23,
  },
  settingsList: {
    gap: 6,
  },
  inlineValue: {
    color: '#16302b',
    fontSize: 15,
    fontWeight: '700',
  },
  page: {
    flex: 1,
    backgroundColor: '#f4efe6',
  },
  pageContent: {
    padding: 20,
    paddingBottom: 32,
    gap: 16,
  },
  emptyStateCard: {
    backgroundColor: '#eee6d7',
    borderRadius: 20,
    padding: 18,
    gap: 6,
  },
  emptyStateTitle: {
    color: '#173028',
    fontSize: 17,
    fontWeight: '800',
  },
  emptyStateBody: {
    color: '#5f6d64',
    fontSize: 14,
    lineHeight: 21,
  },
});
