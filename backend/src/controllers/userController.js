import { db, auth } from '../config/firebase.js';
import { User } from '../models/User.js';
import { FieldValue } from 'firebase-admin/firestore';

export class UserController {
  static async createUser(req, res) {
    try {
      const { email, password } = req.body;
      
      // Create Firebase auth user
      const userRecord = await auth.createUser({
        email,
        password,
        emailVerified: false
      });

      // Create user document in Firestore
      const user = new User({
        id: userRecord.uid,
        email: userRecord.email
      });

      await db.collection(User.collectionName).doc(userRecord.uid).set(user.toFirestore());

      res.status(201).json({ message: 'User created successfully', userId: userRecord.uid });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getUserProfile(req, res) {
    try {
      const userId = req.user.uid;
      console.log('Fetching profile for user:', userId);
      
      const userRef = db.collection(User.collectionName).doc(userId);
      console.log('User collection name:', User.collectionName);
      
      const userDoc = await userRef.get();
      console.log('User document exists:', userDoc.exists);
      
      if (!userDoc.exists) {
        // Upsert a minimal user profile if missing
        const newUser = new User({ id: userId, email: req.user.email });
        console.log('Creating new user profile:', newUser);
        await userRef.set(newUser.toFirestore());
        return res.json(newUser);
      }

      const userData = userDoc.data();
      console.log('User data retrieved:', userData);
      res.json(new User({ id: userDoc.id, ...userData }));
    } catch (error) {
      console.error('Error in getUserProfile:', error);
      console.error('Error code:', error.code);
      console.error('Error details:', error.details);
      res.status(500).json({ error: error.message, code: error.code });
    }
  }

  static async updateRewards(req, res) {
    try {
      const userId = req.user.uid;
      const { amount } = req.body;

      // await db.collection(User.collectionName).doc(userId).update({
      //   rewards: admin.firestore.FieldValue.increment(amount)
      // });

      await db.collection(User.collectionName).doc(userId).update({
        rewards: FieldValue.increment(amount)
      });

      res.json({ message: 'Rewards updated successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}