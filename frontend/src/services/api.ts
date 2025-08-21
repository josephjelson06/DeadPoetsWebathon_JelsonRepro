// filepath: c:\Users\josep\Documents\LastAttempt1\frontend\src\services\api.ts
import axios from 'axios';
import { auth } from '../config/firebase';

// Temporary logging
// console.log('Auth header:', config.headers.Authorization);

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
    // Temporary Debugging/Logging
    console.log('Auth header:', config.headers.Authorization);
  }
  return config;
});

export const fileApi = {
  uploadFile: async (file: Blob | File, encryptionKey: string, fileName?: string) => {
    const formData = new FormData();
    if (file instanceof Blob && fileName) {
      formData.append('file', file, fileName);
    } else {
      formData.append('file', file as File);
    }
    formData.append('encryptionKey', encryptionKey);
    return api.post('/files/upload', formData);
  },

  listFiles: async () => {
    return api.get('/files');
  },

  getFile: async (fileId: string) => {
    return api.get(`/files/${fileId}`, { responseType: 'arraybuffer' });
  },

  getFileVersions: async (fileName: string) => {
    return api.get(`/files/versions/${fileName}`);
  }
};

export const userApi = {
  signup: async (email: string, password: string) => {
    return api.post('/users/signup', { email, password });
  },

  getProfile: async () => {
    return api.get('/users/profile');
  },

  updateRewards: async (amount: number) => {
    return api.post('/users/rewards', { amount });
  }
};