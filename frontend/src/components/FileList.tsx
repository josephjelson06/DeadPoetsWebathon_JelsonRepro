import {
  Box,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Spinner,
  Text,
  useToast
} from '@chakra-ui/react';
import { FiDownload, FiMoreVertical, FiClock } from 'react-icons/fi';
import { useMutation } from 'react-query';
import { fileApi } from '../services/api';
import { FileEncryption } from '../utils/encryption';
import { useState } from 'react';
import FileVersionsModal from './FileVersionsModal';
import type { AxiosError } from 'axios';

interface File {
  id: string;
  fileName: string;
  size: number;
  createdAt: string;
  cid: string;
  encryptionKey: string;
}

interface FileListProps {
  files: File[];
  isLoading: boolean;
  error: any;
}

export default function FileList({ files, isLoading, error }: FileListProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const toast = useToast();

  const downloadMutation = useMutation(
    async (file: File) => {
      // Fetch encrypted file from backend
      const response = await fileApi.getFile(file.id);
      const encryptedBlob = new Blob([response.data]);

      // Decrypt the file
      const decryptedBlob = await FileEncryption.decryptFile(
        encryptedBlob,
        file.encryptionKey
      );

      // Create download link
      const url = window.URL.createObjectURL(decryptedBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    },
    {
      onError: (error) => {
        const msg = error instanceof Error ? error.message : 'Download failed';
        toast({
          title: 'Download failed',
          description: msg,
          status: 'error',
          duration: 5000,
        });
      }
    }
  );

  if (isLoading) {
    return <Spinner />;
  }

  if (error) {
    return <Text color="red.500">Error loading files: {error.message}</Text>;
  }

  const formatSize = (bytes: number) => {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  };

  return (
    <Box>
      <Table variant="simple">
        <Thead>
          <Tr>
            <Th>Name</Th>
            <Th>Size</Th>
            <Th>Uploaded</Th>
            <Th>Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {files.map((file) => (
            <Tr key={file.id}>
              <Td>{file.fileName}</Td>
              <Td>{formatSize(file.size)}</Td>
              <Td>{new Date(file.createdAt).toLocaleDateString()}</Td>
              <Td>
                <IconButton
                  aria-label="Download file"
                  icon={<FiDownload />}
                  mr={2}
                  onClick={() => downloadMutation.mutate(file)}
                  isLoading={downloadMutation.isLoading}
                />
                <Menu>
                  <MenuButton
                    as={IconButton}
                    icon={<FiMoreVertical />}
                    variant="ghost"
                  />
                  <MenuList>
                    <MenuItem
                      icon={<FiClock />}
                      onClick={() => setSelectedFile(file)}
                    >
                      View Versions
                    </MenuItem>
                  </MenuList>
                </Menu>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>

      {selectedFile && (
        <FileVersionsModal
          file={selectedFile}
          isOpen={!!selectedFile}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </Box>
  );
}