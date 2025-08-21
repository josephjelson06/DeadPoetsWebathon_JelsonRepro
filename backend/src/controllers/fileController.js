import { FileService } from '../services/fileService.js';
import multer from 'multer';

const upload = multer({ memory: true });

export class FileController {
  static uploadMiddleware = upload.single('file');

  static async uploadFile(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file provided' });
      }

      const { encryptionKey } = req.body;
      if (!encryptionKey) {
        return res.status(400).json({ error: 'Encryption key is required' });
      }

      const file = await FileService.uploadFile(
        req.user.uid,
        req.file,
        req.file.buffer,
        encryptionKey
      );

      res.status(201).json(file);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getFile(req, res) {
    try {
      const file = await FileService.getFile(req.params.fileId, req.user.uid);
      res.json(file);
    } catch (error) {
      res.status(error.message.includes('not found') ? 404 : 500)
        .json({ error: error.message });
    }
  }

  static async listFiles(req, res) {
    try {
      const files = await FileService.listFiles(req.user.uid);
      res.json(files);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getFileVersions(req, res) {
    try {
      const versions = await FileService.getFileVersions(
        req.user.uid,
        req.params.fileName
      );
      res.json(versions);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}