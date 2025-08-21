import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
  Box,
  Button,
  Container,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Link,
  Text,
  VStack,
  useToast
} from '@chakra-ui/react';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const { user, login, signup } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSignup, setIsSignup] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace('/dashboard');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (isSignup) {
        await signup(email, password);
      } else {
        await login(email, password);
      }
      router.replace('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      toast({ title: 'Error', description: msg, status: 'error', duration: 5000 });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container maxW="sm" py={16}>
      <VStack spacing={6} align="stretch">
        <Heading size="lg" textAlign="center">
          {isSignup ? 'Create an account' : 'Welcome back'}
        </Heading>

        <Box as="form" onSubmit={handleSubmit}>
          <VStack spacing={4} align="stretch">
            <FormControl isRequired>
              <FormLabel>Email</FormLabel>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Password</FormLabel>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </FormControl>

            <Button type="submit" colorScheme="blue" isLoading={isSubmitting}>
              {isSignup ? 'Sign up' : 'Log in'}
            </Button>
          </VStack>
        </Box>

        <Text textAlign="center">
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <Link color="blue.500" onClick={() => setIsSignup(!isSignup)}>
            {isSignup ? 'Log in' : 'Sign up'}
          </Link>
        </Text>
      </VStack>
    </Container>
  );
}


