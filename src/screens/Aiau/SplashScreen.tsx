
import React from 'react';
import {
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { useTranslation } from 'react-i18next';
import { C } from './ui';

type Props = {
  onNext?: () => void;
};

export default function SplashScreen({
  onNext,
}: Props) {

  const { t } = useTranslation();

  return (
    <Pressable
      onPress={onNext}
      style={styles.root}
    >

      <Text style={styles.flower}>
        {'\u273F'}
      </Text>

      <Text style={styles.brand}>
        Skin{'\n'}First
      </Text>

      <Text style={styles.tag}>
        {t('healthPriority')}
      </Text>

      <Text style={styles.hint}>
        {t('tapToContinue')}
      </Text>

    </Pressable>
  );
}

const styles = StyleSheet.create({

  root: {
    flex: 1,
    backgroundColor: C.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },

  flower: {
    color: '#FFFFFF',
    fontSize: 65,
  },

  brand: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '300',
    textAlign: 'center',
    lineHeight: 34,
  },

  tag: {
    color: '#FFFFFF',
    fontSize: 13,
    marginTop: 10,
    textAlign: 'center',
  },

  hint: {
    position: 'absolute',
    bottom: 48,
    color: '#DCE6FF',
    fontSize: 12,
  },

});
