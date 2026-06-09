import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../services/api';

interface AuthState {
  token: string | null;
  user: User | null;
}

interface AuthContextType extends AuthState {
  signIn: (token: string, user: User) => Promise<void>;
  signOut: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ token: null, user: null });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.multiGet(['@token', '@user']).then(pairs => {
      const token = pairs[0][1];
      const userStr = pairs[1][1];
      if (token && userStr) {
        setState({ token, user: JSON.parse(userStr) });
      }
      setIsLoading(false);
    });
  }, []);

  const signIn = async (token: string, user: User) => {
    await AsyncStorage.multiSet([
      ['@token', token],
      ['@user', JSON.stringify(user)],
    ]);
    setState({ token, user });
  };

  const signOut = async () => {
    await AsyncStorage.multiRemove(['@token', '@user']);
    setState({ token: null, user: null });
  };

  return (
    <AuthContext.Provider value={{ ...state, signIn, signOut, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
