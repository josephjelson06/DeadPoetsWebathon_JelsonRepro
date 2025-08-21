// filepath: c:\Users\josep\Documents\LastAttempt1\frontend\src\pages\dashboard.tsx
import { Box, Container, Heading, VStack, useToast } from '@chakra-ui/react';
import { useQuery } from 'react-query';
import { fileApi } from '../services/api';
import FileUpload from '../components/FileUpload';
import FileList from '../components/FileList';
import UserStats from '../components/UserStats';
import { useAuth } from '../contexts/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const { data: files, isLoading, error } = useQuery(
    'files',
    () => fileApi.listFiles(),
    {
      enabled: !!user
    }
  );

  if (!user) {
    return null;
  }

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Heading>Decentralized Storage Dashboard</Heading>
        
        <Box>
          <UserStats />
        </Box>

        <Box>
          <FileUpload />
        </Box>

        <Box>
          <FileList 
            files={files?.data || []}
            isLoading={isLoading}
            error={error}
          />
        </Box>
      </VStack>
    </Container>
  );
}