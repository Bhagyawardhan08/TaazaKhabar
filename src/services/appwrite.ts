import { Client, Account, ID } from 'react-native-appwrite';
import {
  APPWRITE_ENDPOINT,
  APPWRITE_PROJECT_ID,
  APPWRITE_PLATFORM,
} from '@env';

const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID)
  .setPlatform(APPWRITE_PLATFORM);

export const account = new Account(client);

export interface AppwriteUserProfile {
  uid: string;
  email: string;
  name: string;
  photoURL?: string | null;
}

export const appwriteAuth = {
  createAccount: async (
    email: string,
    password: string,
    name: string
  ): Promise<AppwriteUserProfile> => {
    await account.create(ID.unique(), email.trim(), password, name.trim());
    await account.createEmailPasswordSession(email.trim(), password);
    const current = await account.get();
    return {
      uid: current.$id,
      email: current.email,
      name: current.name || name.trim(),
      photoURL: null,
    };
  },

  login: async (
    email: string,
    password: string
  ): Promise<AppwriteUserProfile> => {
    try {
      await account.deleteSession('current');
    } catch {
      // No active session
    }
    await account.createEmailPasswordSession(email.trim(), password);
    const current = await account.get();
    return {
      uid: current.$id,
      email: current.email,
      name: current.name || email.split('@')[0],
      photoURL: null,
    };
  },

  getCurrentUser: async (): Promise<AppwriteUserProfile | null> => {
    try {
      const current = await account.get();
      return {
        uid: current.$id,
        email: current.email,
        name: current.name || current.email.split('@')[0],
        photoURL: null,
      };
    } catch {
      return null;
    }
  },

  logout: async (): Promise<void> => {
    await account.deleteSession('current');
  },
};

export default client;