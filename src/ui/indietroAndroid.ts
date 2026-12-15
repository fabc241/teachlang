// Android's Back button (or back gesture). On the iPhone, lessons, exercises and games cannot be closed
// with a swipe (gestureEnabled: false): you leave only with the X, which asks first if you are sure.
// On Android Back would leave at once and the work in progress would be lost: here it does what the X does.
// On iOS and in the browser BackHandler never fires, so nothing changes there.

import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';

/** While the screen is in front, Android's Back calls `onIndietro` instead of closing the screen. */
export function useIndietroAndroid(onIndietro: () => void) {
  const azione = useRef(onIndietro);
  useEffect(() => {
    azione.current = onIndietro;
  }, [onIndietro]);
  useFocusEffect(
    useCallback(() => {
      const ascolto = BackHandler.addEventListener('hardwareBackPress', () => {
        azione.current();
        return true;
      });
      return () => ascolto.remove();
    }, []),
  );
}
