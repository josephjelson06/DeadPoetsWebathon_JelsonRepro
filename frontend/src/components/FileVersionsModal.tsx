import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  IconButton,
  Spinner,
  Text
} from '@chakra-ui/react';
import { FiDownload } from 'react-icons/fi';
import { useQuery, useMutation } from 'react-query';
import { fileApi } from '../services/api';
import { FileEncryption } from '../utils/encryption';

interface FileVersion {
  id: string;
  cid: string;
  createdAt: string;
  encryptionKey: string;
}

interface FileVersionsModalProps {
  file: {
    fileName: string;
    id: string;
  };
  isOpen: boolean;
  onClose: () => void;
}

export default function FileVersionsModal({
  file,
  isOpen,
  onClose
}: FileVersionsModalProps) {
  const { data: versions, isLoading } = useQuery(
    ['fileVersions', file.id],
    () => fileApi.getFileVersions(file.fileName),
    {
      enabled: isOpen
    }
  );

  const downloadMutation = useMutation(async (version: FileVersion) => {
    const response = await fileApi.getFile(version.id);
    const encryptedBlob = new Blob([response.data]);
    const decryptedBlob = await FileEncryption.decryptFile(
      encryptedBlob,
      version.encryptionKey
    );

    const url = window.URL.createObjectURL(decryptedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${file.fileName} (${new Date(version.createdAt).toLocaleDateString()})`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  });

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Versions of {file.fileName}</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          {isLoading ? (
            <Spinner />
          ) : versions?.data.length ? (
            <Table variant="simple">
              <Thead>
                <Tr>
                  <Th>Version Date</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {versions.data.map((version: FileVersion) => (
                  <Tr key={version.id}>
                    <Td>{new Date(version.createdAt).toLocaleString()}</Td>
                    <Td>
                      <IconButton
                        aria-label="Download version"
                        icon={<FiDownload />}
                        onClick={() => downloadMutation.mutate(version)}
                        isLoading={downloadMutation.isLoading}
                      />
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          ) : (
            <Text>No previous versions found</Text>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}