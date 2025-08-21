import { useState } from 'react';
import { 
  Box, 
  Button, 
  Progress, 
  Text, 
  useToast, 
  VStack 
} from '@chakra-ui/react';
import { useMutation, useQueryClient } from 'react-query';
import { fileApi } from '../services/api';
import { FileEncryption } from '../utils/encryption';

export default function FileUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const toast = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation(
    async (file: File) => {
      setIsUploading(true);
      setProgress(0);

      try {
        // Step 1: Encrypt the file
        const { encryptedFile, key } = await FileEncryption.encryptFile(file);
        setProgress(30);

        // Step 2: Upload to backend
        const formData = new FormData();
        formData.append('file', encryptedFile);
        formData.append('encryptionKey', key);
        formData.append('originalName', file.name);

        const response = await fileApi.uploadFile(encryptedFile, key, file.name);
        setProgress(100);
        return response.data;
      } finally {
        setIsUploading(false);
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('files');
        toast({
          title: 'File uploaded successfully',
          status: 'success',
          duration: 3000,
        });
      },
      onError: (error) => {
        const msg = error instanceof Error ? error.message : 'Upload failed';
        toast({
          title: 'Upload failed',
          description: msg,
          status: 'error',
          duration: 5000,
        });
      }
    }
  );

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  return (
    <VStack spacing={4} align="stretch">
      <Box
        border="2px dashed"
        borderColor="gray.300"
        borderRadius="md"
        p={6}
        textAlign="center"
        _hover={{ borderColor: 'blue.500' }}
      >
        <input
          type="file"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
          id="file-upload"
          disabled={isUploading}
        />
        <label htmlFor="file-upload">
          <Button
            as="span"
            colorScheme="blue"
            disabled={isUploading}
          >
            {isUploading ? 'Uploading...' : 'Select File'}
          </Button>
        </label>
        <Text mt={2} fontSize="sm" color="gray.500">
          Files are encrypted before upload
        </Text>
      </Box>

      {isUploading && (
        <Progress 
          value={progress} 
          size="sm" 
          colorScheme="blue" 
          isAnimated
        />
      )}
    </VStack>
  );
}