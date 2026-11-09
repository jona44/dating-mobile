import { Redirect } from 'expo-router';

// Login and signup are now unified via phone OTP.
// This redirect ensures any deep-links or navigation to /register
// land on the phone auth screen.
export default function RegisterScreen() {
  return <Redirect href="/login" />;
}
