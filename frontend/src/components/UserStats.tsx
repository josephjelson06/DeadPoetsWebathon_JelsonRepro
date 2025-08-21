import {
  Box,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Icon,
  useColorModeValue
} from '@chakra-ui/react';
import { FiHardDrive, FiAward } from 'react-icons/fi';
import { useQuery } from 'react-query';
import { userApi } from '../services/api';

export default function UserStats() {
  const { data: profile } = useQuery('userProfile', userApi.getProfile);
  const bgColor = useColorModeValue('white', 'gray.700');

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
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
      <Stat
        px={4}
        py={3}
        shadow="base"
        borderRadius="lg"
        backgroundColor={bgColor}
      >
        <Box display="flex" alignItems="center">
          <Icon as={FiHardDrive} w={6} h={6} mr={2} />
          <Box>
            <StatLabel>Storage Used</StatLabel>
            <StatNumber>
              {profile ? formatSize(profile.data.storageUsed) : '0 B'}
            </StatNumber>
            <StatHelpText>Total uploaded files size</StatHelpText>
          </Box>
        </Box>
      </Stat>

      <Stat
        px={4}
        py={3}
        shadow="base"
        borderRadius="lg"
        backgroundColor={bgColor}
      >
        <Box display="flex" alignItems="center">
          <Icon as={FiAward} w={6} h={6} mr={2} />
          <Box>
            <StatLabel>Rewards Earned</StatLabel>
            <StatNumber>
              {profile ? profile.data.rewards.toFixed(2) : '0'} Credits
            </StatNumber>
            <StatHelpText>For hosting files</StatHelpText>
          </Box>
        </Box>
      </Stat>
    </SimpleGrid>
  );
}