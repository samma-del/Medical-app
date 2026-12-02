
import React, {
  useEffect,
  useState,
} from 'react';

import {
  View,
  Image,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

type Props = {

  image?: string | null;

  size?: number;

};

export default function DoctorAvatar({
  image,
  size = 70,
}: Props) {

  const [failed, setFailed] =
    useState(false);

  useEffect(() => {
    setFailed(false);
  }, [image]);

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >

      {image && !failed ? (

        <Image
          source={{ uri: image }}
          resizeMode="cover"
          onError={() => setFailed(true)}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
          }}
        />

      ) : (

        <Ionicons
          name="person-outline"
          size={size * 0.48}
          color="#2463FF"
        />

      )}

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    backgroundColor: '#E8EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

});
