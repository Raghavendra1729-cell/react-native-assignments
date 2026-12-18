import { Alert, Platform } from 'react-native';

// Alert.alert does nothing in the browser, so web uses window.alert.
export function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}
