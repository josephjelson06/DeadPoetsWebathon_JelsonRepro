export class User {
  constructor(data) {
    this.id = data.id;
    this.email = data.email;
    this.storageUsed = data.storageUsed || 0;
    this.rewards = data.rewards || 0;
    this.createdAt = data.createdAt || new Date();
  }

  static collectionName = 'users';

  toFirestore() {
    return {
      email: this.email,
      storageUsed: this.storageUsed,
      rewards: this.rewards,
      createdAt: this.createdAt
    };
  }
}

        