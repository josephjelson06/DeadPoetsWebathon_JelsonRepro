import { db } from '../config/firebase.js';
import ipfs from '../config/ipfs.js';
import { File } from '../models/File.js';

export class FileService {
  static async uploadFile(userId, fileData, encryptedFile, encryptionKey) {
    try {
      // Upload to IPFS
      const result = await ipfs.add(encryptedFile);
      
      // Check for previous versions
      const previousVersion = await this.getLatestVersion(
        userId,
        fileData.originalname || fileData.fileName
      );
      
      // Create file record
      const file = new File({
        fileName: fileData.originalname || fileData.fileName,
        cid: (result && (result.cid?.toString?.() || result.path)) || null,
        size: fileData.size,
        mimeType: fileData.mimetype,
        userId: userId,
        previousVersionCid: previousVersion?.cid || null,
        encryptionKey: encryptionKey
      });

      // Save to Firestore
      const docRef = await db.collection(File.collectionName).add(file.toFirestore());
      
      // Update user's storage usage
      await this.updateStorageUsage(userId, fileData.size);

      return { ...file, id: docRef.id };
    } catch (error) {
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  static async getFile(fileId, userId) {
    const doc = await db.collection(File.collectionName).doc(fileId).get();
    if (!doc.exists) throw new Error('File not found');
    
    const data = doc.data();
    if (data.userId !== userId) throw new Error('Unauthorized access');

    const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt;
    return new File({ id: doc.id, ...data, createdAt });
  }

  static async getLatestVersion(userId, fileName) {
    const snapshot = await db.collection(File.collectionName)
      .where('userId', '==', userId)
      .where('fileName', '==', fileName)
      .get();

    if (snapshot.empty) return null;
    const docs = snapshot.docs
      .map(d => {
        const data = d.data();
        const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt;
        return { id: d.id, ...data, createdAt };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const latest = docs[0];
    return latest ? new File(latest) : null;
  }

  static async updateStorageUsage(userId, size) {
    const userRef = db.collection('users').doc(userId);
    await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);
      const newStorageUsed = (userDoc.data()?.storageUsed || 0) + size;
      transaction.set(userRef, { storageUsed: newStorageUsed }, { merge: true });
    });
  }

  static async listFiles(userId) {
    const snapshot = await db.collection(File.collectionName)
      .where('userId', '==', userId)
      .get();

    const files = snapshot.docs.map(doc => {
      const data = doc.data();
      const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt;
      return new File({ id: doc.id, ...data, createdAt });
    });
    files.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return files;
  }

  static async getFileVersions(userId, fileName) {
    const snapshot = await db.collection(File.collectionName)
      .where('userId', '==', userId)
      .where('fileName', '==', fileName)
      .get();

    const versions = snapshot.docs.map(doc => {
      const data = doc.data();
      const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt;
      return new File({ id: doc.id, ...data, createdAt });
    });
    versions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return versions;
  }
}