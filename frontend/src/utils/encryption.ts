export class FileEncryption {
  static async generateKey(): Promise<CryptoKey> {
    return await window.crypto.subtle.generateKey(
      {
        name: 'AES-GCM',
        length: 256
      },
      true,
      ['encrypt', 'decrypt']
    );
  }

  static async exportKey(key: CryptoKey): Promise<string> {
    const exported = await window.crypto.subtle.exportKey('raw', key);
    const bytes = new Uint8Array(exported);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  static async importKey(keyStr: string): Promise<CryptoKey> {
    const keyData = Uint8Array.from(atob(keyStr), c => c.charCodeAt(0));
    return await window.crypto.subtle.importKey(
      'raw',
      keyData,
      'AES-GCM',
      true,
      ['encrypt', 'decrypt']
    );
  }

  static async encryptFile(file: File): Promise<{ encryptedFile: Blob; key: string }> {
    const key = await this.generateKey();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const fileData = await file.arrayBuffer();

    const encryptedData = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv
      },
      key,
      fileData
    );

    const encryptedFile = new Blob([iv, encryptedData], { type: 'application/octet-stream' });
    const exportedKey = await this.exportKey(key);

    return { encryptedFile, key: exportedKey };
  }

  static async decryptFile(encryptedBlob: Blob, keyStr: string): Promise<Blob> {
    const key = await this.importKey(keyStr);
    const encryptedData = await encryptedBlob.arrayBuffer();
    
    const iv = encryptedData.slice(0, 12);
    const data = encryptedData.slice(12);

    const decryptedData = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: new Uint8Array(iv)
      },
      key,
      data
    );

    return new Blob([decryptedData]);
  }
}