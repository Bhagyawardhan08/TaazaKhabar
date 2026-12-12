import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  ReactNode,
} from 'react';
import { useDispatch } from 'react-redux';
import { setUser as setReduxUser, clearUser } from '../store/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { appwriteAuth, AppwriteUserProfile } from '../services/appwrite';

export const USER_STORAGE_KEY = '@TaazaKhabar_appwrite_user';

export type StoredUser = AppwriteUserProfile;

type AuthContextType = {
  user: StoredUser | null;
  isLoggedIn: boolean;
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
  isLoading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (
    email: string,
    password: string,
    name: string
  ) => Promise<void>;
  loginUser: (userData: StoredUser) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoggedIn: false,
  setIsLoggedIn: () => {},
  isLoading: true,
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  loginUser: async () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

type AuthProviderProps = {
  children: ReactNode;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const dispatch = useDispatch();

  const applyUserSession = async (userData: StoredUser) => {
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
    dispatch(setReduxUser(userData));
    setIsLoggedIn(true);
  };

  const signInWithEmail = async (email: string, password: string) => {
    const profile = await appwriteAuth.login(email, password);
    await applyUserSession(profile);
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    name: string
  ) => {
    const profile = await appwriteAuth.createAccount(email, password, name);
    await applyUserSession(profile);
  };

  // Demo / fallback local login ke liye compatibility
  const loginUser = async (userData: StoredUser) => {
    await applyUserSession(userData);
  };

  const logout = async () => {
    try {
      await appwriteAuth.logout();
    } catch {
      // Agar demo user tha toh Appwrite session nahi hoga
    } finally {
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
      dispatch(clearUser());
      setIsLoggedIn(false);
    }
  };

  useEffect(() => {
    const initializeAuthState = async () => {
      try {
        // Pehle Appwrite live session verify karo
        const liveUser = await appwriteAuth.getCurrentUser();
        if (liveUser) {
          await applyUserSession(liveUser);
          return;
        }

        // Agar local/demo cache bacha hai toh restore karo
        const savedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
        if (savedUser) {
          const parsed: StoredUser = JSON.parse(savedUser);
          if (parsed.uid.startsWith('demo-')) {
            setUser(parsed);
            dispatch(setReduxUser(parsed));
            setIsLoggedIn(true);
          } else {
            await AsyncStorage.removeItem(USER_STORAGE_KEY);
          }
        }
      } catch (error) {
        console.error('Error restoring Appwrite auth state:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuthState();
  }, [dispatch]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn,
        setIsLoggedIn,
        isLoading,
        signInWithEmail,
        signUpWithEmail,
        loginUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};