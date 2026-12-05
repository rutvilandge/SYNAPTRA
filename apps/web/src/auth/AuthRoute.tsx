import { AuthProvider } from './AuthContext';
import { AuthPage } from './AuthPage';

export default function AuthRoute() {
  return <AuthProvider><AuthPage /></AuthProvider>;
}
