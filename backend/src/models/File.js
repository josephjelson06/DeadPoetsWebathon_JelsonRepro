export class File {
  constructor(data) {
    this.id = data.id;
    this.fileName = data.fileName;
    this.cid = data.cid;
    this.size = data.size;
    this.mimeType = data.mimeType;
    this.userId = data.userId;
    this.previousVersionCid = data.previousVersionCid || null;
    this.createdAt = data.createdAt || new Date();
    this.encryptionKey = data.encryptionKey; // Encrypted key stored for file access
  }

  static collectionName = 'files';

  toFirestore() {
    return {
      fileName: this.fileName,
      cid: this.cid,
      size: this.size,
      mimeType: this.mimeType,
      userId: this.userId,
      previousVersionCid: this.previousVersionCid,
      createdAt: this.createdAt,
      encryptionKey: this.encryptionKey
    };
  }
}