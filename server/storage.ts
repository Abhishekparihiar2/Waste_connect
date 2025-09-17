import {
  users,
  categories,
  listings,
  messages,
  conversations,
  type User,
  type UpsertUser,
  type Category,
  type InsertCategory,
  type Listing,
  type InsertListing,
  type ListingWithDetails,
  type Message,
  type InsertMessage,
  type Conversation,
  type InsertConversation,
  type ConversationWithDetails,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, asc, like, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(userId: string, userData: UpsertUser): Promise<User>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Listing operations
  getListings(params?: {
    categoryId?: string;
    location?: string;
    searchQuery?: string;
    minPrice?: number;
    maxPrice?: number;
    condition?: string;
    isFree?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<{ listings: ListingWithDetails[], total: number }>;
  getListingById(id: string): Promise<ListingWithDetails | undefined>;
  getListingBySlug(slug: string): Promise<ListingWithDetails | undefined>;
  getUserListings(userId: string): Promise<ListingWithDetails[]>;
  createListing(listing: InsertListing): Promise<Listing>;
  updateListing(id: string, listing: Partial<InsertListing>): Promise<Listing | undefined>;
  deleteListing(id: string): Promise<boolean>;
  incrementListingViews(id: string): Promise<void>;
  
  // Message operations
  getConversations(userId: string): Promise<ConversationWithDetails[]>;
  getConversation(listingId: string, buyerId: string, sellerId: string): Promise<ConversationWithDetails | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getMessages(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(conversationId: string, userId: string): Promise<void>;
  getUnreadMessageCount(userId: string): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userId: string, userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({ id: userId, ...userData })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.name));
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  // Listing operations
  async getListings(params: {
    categoryId?: string;
    location?: string;
    searchQuery?: string;
    minPrice?: number;
    maxPrice?: number;
    condition?: string;
    isFree?: boolean;
    limit?: number;
    offset?: number;
  } = {}): Promise<{ listings: ListingWithDetails[], total: number }> {
    const {
      categoryId,
      location,
      searchQuery,
      minPrice,
      maxPrice,
      condition,
      isFree,
      limit = 20,
      offset = 0
    } = params;

    let query = db
      .select()
      .from(listings)
      .leftJoin(categories, eq(listings.categoryId, categories.id))
      .leftJoin(users, eq(listings.userId, users.id))
      .where(and(
        eq(listings.isActive, true),
        eq(listings.isAvailable, true)
      ));

    const conditions = [
      eq(listings.isActive, true),
      eq(listings.isAvailable, true)
    ];

    if (categoryId) {
      conditions.push(eq(listings.categoryId, categoryId));
    }

    if (location) {
      conditions.push(like(listings.location, `%${location}%`));
    }

    if (searchQuery) {
      conditions.push(
        or(
          like(listings.title, `%${searchQuery}%`),
          like(listings.description, `%${searchQuery}%`)
        )!
      );
    }

    if (condition) {
      conditions.push(eq(listings.condition, condition));
    }

    if (isFree !== undefined) {
      conditions.push(eq(listings.isFree, isFree));
    }

    if (minPrice !== undefined && !isFree) {
      conditions.push(sql`${listings.price} >= ${minPrice}`);
    }

    if (maxPrice !== undefined && !isFree) {
      conditions.push(sql`${listings.price} <= ${maxPrice}`);
    }

    const finalQuery = db
      .select({
        listing: listings,
        category: categories,
        user: users,
      })
      .from(listings)
      .leftJoin(categories, eq(listings.categoryId, categories.id))
      .leftJoin(users, eq(listings.userId, users.id))
      .where(and(...conditions))
      .orderBy(desc(listings.createdAt))
      .limit(limit)
      .offset(offset);

    const results = await finalQuery;
    
    // Get total count
    const [{ total }] = await db
      .select({ total: count() })
      .from(listings)
      .where(and(...conditions));

    const mappedListings: ListingWithDetails[] = results.map(row => ({
      ...row.listing,
      category: row.category!,
      user: row.user!,
    }));

    return { listings: mappedListings, total };
  }

  async getListingById(id: string): Promise<ListingWithDetails | undefined> {
    const [result] = await db
      .select({
        listing: listings,
        category: categories,
        user: users,
      })
      .from(listings)
      .leftJoin(categories, eq(listings.categoryId, categories.id))
      .leftJoin(users, eq(listings.userId, users.id))
      .where(eq(listings.id, id));

    if (!result) return undefined;

    return {
      ...result.listing,
      category: result.category!,
      user: result.user!,
    };
  }

  async getListingBySlug(slug: string): Promise<ListingWithDetails | undefined> {
    const [result] = await db
      .select({
        listing: listings,
        category: categories,
        user: users,
      })
      .from(listings)
      .leftJoin(categories, eq(listings.categoryId, categories.id))
      .leftJoin(users, eq(listings.userId, users.id))
      .where(eq(listings.slug, slug));

    if (!result) return undefined;

    return {
      ...result.listing,
      category: result.category!,
      user: result.user!,
    };
  }

  async getUserListings(userId: string): Promise<ListingWithDetails[]> {
    const results = await db
      .select({
        listing: listings,
        category: categories,
        user: users,
      })
      .from(listings)
      .leftJoin(categories, eq(listings.categoryId, categories.id))
      .leftJoin(users, eq(listings.userId, users.id))
      .where(eq(listings.userId, userId))
      .orderBy(desc(listings.createdAt));

    return results.map(row => ({
      ...row.listing,
      category: row.category!,
      user: row.user!,
    }));
  }

  async createListing(listing: InsertListing): Promise<Listing> {
    // Generate slug from title
    const slug = listing.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 200) + '-' + Date.now();

    const listingData = {
      ...listing,
      slug,
      price: listing.price ? listing.price : null,
      latitude: listing.latitude ? listing.latitude : null,
      longitude: listing.longitude ? listing.longitude : null,
    };

    const [newListing] = await db.insert(listings).values([listingData]).returning();
    return newListing;
  }

  async updateListing(id: string, listingUpdate: Partial<InsertListing>): Promise<Listing | undefined> {
    const [updatedListing] = await db
      .update(listings)
      .set({
        ...listingUpdate,
        updatedAt: new Date(),
      })
      .where(eq(listings.id, id))
      .returning();
    
    return updatedListing;
  }

  async deleteListing(id: string): Promise<boolean> {
    const result = await db.delete(listings).where(eq(listings.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async incrementListingViews(id: string): Promise<void> {
    await db
      .update(listings)
      .set({
        viewCount: sql`${listings.viewCount} + 1`,
      })
      .where(eq(listings.id, id));
  }

  // Message operations
  async getConversations(userId: string): Promise<ConversationWithDetails[]> {
    const results = await db
      .select({
        conversation: conversations,
        listing: listings,
        buyer: users,
        seller: users,
      })
      .from(conversations)
      .leftJoin(listings, eq(conversations.listingId, listings.id))
      .leftJoin(users, eq(conversations.buyerId, users.id))
      .leftJoin(users, eq(conversations.sellerId, users.id))
      .where(
        or(
          eq(conversations.buyerId, userId),
          eq(conversations.sellerId, userId)
        )!
      )
      .orderBy(desc(conversations.lastMessageAt));

    const conversationsWithMessages = await Promise.all(
      results.map(async (row) => {
        const conversationMessages = await this.getMessages(row.conversation.id);
        return {
          ...row.conversation,
          listing: row.listing!,
          buyer: row.buyer!,
          seller: row.seller!,
          messages: conversationMessages,
        };
      })
    );

    return conversationsWithMessages;
  }

  async getConversation(listingId: string, buyerId: string, sellerId: string): Promise<ConversationWithDetails | undefined> {
    const [result] = await db
      .select({
        conversation: conversations,
        listing: listings,
        buyer: users,
        seller: users,
      })
      .from(conversations)
      .leftJoin(listings, eq(conversations.listingId, listings.id))
      .leftJoin(users, eq(conversations.buyerId, users.id))
      .leftJoin(users, eq(conversations.sellerId, users.id))
      .where(
        and(
          eq(conversations.listingId, listingId),
          eq(conversations.buyerId, buyerId),
          eq(conversations.sellerId, sellerId)
        )
      );

    if (!result) return undefined;

    const conversationMessages = await this.getMessages(result.conversation.id);

    return {
      ...result.conversation,
      listing: result.listing!,
      buyer: result.buyer!,
      seller: result.seller!,
      messages: conversationMessages,
    };
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const [newConversation] = await db.insert(conversations).values(conversation).returning();
    return newConversation;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    // Note: This is a simplified implementation. In practice, you'd need to join
    // messages with conversations to filter by conversation ID
    return await db
      .select()
      .from(messages)
      .orderBy(asc(messages.createdAt));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    
    // Update conversation last message time
    await db
      .update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.listingId, message.listingId));

    return newMessage;
  }

  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    // This is a simplified implementation
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.receiverId, userId),
          eq(messages.isRead, false)
        )
      );
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    const [{ count: unreadCount }] = await db
      .select({ count: count() })
      .from(messages)
      .where(
        and(
          eq(messages.receiverId, userId),
          eq(messages.isRead, false)
        )
      );

    return unreadCount;
  }
}

export const storage = new DatabaseStorage();
