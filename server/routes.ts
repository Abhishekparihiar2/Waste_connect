import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertListingSchema, insertMessageSchema, insertConversationSchema } from "@shared/schema";
import { z } from "zod";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Categories routes
  app.get('/api/categories', async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Listings routes
  app.get('/api/listings', async (req, res) => {
    try {
      const {
        categoryId,
        location,
        searchQuery,
        minPrice,
        maxPrice,
        condition,
        isFree,
        page = '1',
        limit = '20'
      } = req.query as Record<string, string>;

      const offset = (parseInt(page) - 1) * parseInt(limit);

      const params = {
        categoryId: categoryId || undefined,
        location: location || undefined,
        searchQuery: searchQuery || undefined,
        minPrice: minPrice ? parseFloat(minPrice) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
        condition: condition || undefined,
        isFree: isFree === 'true' ? true : undefined,
        limit: parseInt(limit),
        offset,
      };

      const result = await storage.getListings(params);
      res.json(result);
    } catch (error) {
      console.error("Error fetching listings:", error);
      res.status(500).json({ message: "Failed to fetch listings" });
    }
  });

  app.get('/api/listings/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const listing = await storage.getListingById(id);
      
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }

      // Increment view count
      await storage.incrementListingViews(id);

      res.json(listing);
    } catch (error) {
      console.error("Error fetching listing:", error);
      res.status(500).json({ message: "Failed to fetch listing" });
    }
  });

  app.get('/api/listings/slug/:slug', async (req, res) => {
    try {
      const { slug } = req.params;
      const listing = await storage.getListingBySlug(slug);
      
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }

      // Increment view count
      await storage.incrementListingViews(listing.id);

      res.json(listing);
    } catch (error) {
      console.error("Error fetching listing:", error);
      res.status(500).json({ message: "Failed to fetch listing" });
    }
  });

  app.post('/api/listings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertListingSchema.parse(req.body);
      
      const listing = await storage.createListing({
        ...validatedData,
        userId,
      });

      res.status(201).json(listing);
    } catch (error) {
      console.error("Error creating listing:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid listing data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create listing" });
    }
  });

  app.put('/api/listings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      // Check if user owns the listing
      const existingListing = await storage.getListingById(id);
      if (!existingListing) {
        return res.status(404).json({ message: "Listing not found" });
      }
      
      if (existingListing.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to update this listing" });
      }

      const validatedData = insertListingSchema.partial().parse(req.body);
      const updatedListing = await storage.updateListing(id, validatedData);

      res.json(updatedListing);
    } catch (error) {
      console.error("Error updating listing:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid listing data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update listing" });
    }
  });

  app.delete('/api/listings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      // Check if user owns the listing
      const existingListing = await storage.getListingById(id);
      if (!existingListing) {
        return res.status(404).json({ message: "Listing not found" });
      }
      
      if (existingListing.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this listing" });
      }

      const deleted = await storage.deleteListing(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Listing not found" });
      }

      res.json({ message: "Listing deleted successfully" });
    } catch (error) {
      console.error("Error deleting listing:", error);
      res.status(500).json({ message: "Failed to delete listing" });
    }
  });

  // User listings
  app.get('/api/user/listings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const listings = await storage.getUserListings(userId);
      res.json(listings);
    } catch (error) {
      console.error("Error fetching user listings:", error);
      res.status(500).json({ message: "Failed to fetch user listings" });
    }
  });

  // Messages routes
  app.get('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.post('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { listingId, sellerId } = req.body;

      // Check if conversation already exists
      const existingConversation = await storage.getConversation(listingId, userId, sellerId);
      if (existingConversation) {
        return res.json(existingConversation);
      }

      // Create new conversation
      const conversation = await storage.createConversation({
        listingId,
        buyerId: userId,
        sellerId,
      });

      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertMessageSchema.parse({
        ...req.body,
        senderId: userId,
      });

      const message = await storage.createMessage(validatedData);
      res.status(201).json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid message data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  app.get('/api/messages/unread-count', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const count = await storage.getUnreadMessageCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread message count:", error);
      res.status(500).json({ message: "Failed to fetch unread message count" });
    }
  });

  // Stats for homepage
  app.get('/api/stats', async (req, res) => {
    try {
      const { listings: recentListings } = await storage.getListings({ limit: 1 });
      const categories = await storage.getCategories();
      
      // Mock stats for now - in production these would be real counts
      const stats = {
        totalListings: 2547,
        materialsExchanged: 18392,
        registeredUsers: 1234,
        categories: categories.length,
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Object Storage routes for file uploads
  
  // Serve public objects (listing photos)
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve objects (both public and private with ACL protection)
  app.get("/objects/:objectPath(*)", async (req: any, res) => {
    // Extract user ID if authenticated, but don't require authentication
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Get upload URL for object entities
  app.post("/api/objects/upload", isAuthenticated, async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Update listing photos after upload
  app.put("/api/listings/:id/photos", isAuthenticated, async (req: any, res) => {
    if (!req.body.photoUrls || !Array.isArray(req.body.photoUrls)) {
      return res.status(400).json({ error: "photoUrls array is required" });
    }

    const userId = req.user?.claims?.sub;
    const { id } = req.params;

    try {
      // Check if user owns the listing
      const existingListing = await storage.getListingById(id);
      if (!existingListing) {
        return res.status(404).json({ message: "Listing not found" });
      }
      
      if (existingListing.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to update this listing" });
      }

      const objectStorageService = new ObjectStorageService();
      const normalizedPaths: string[] = [];

      // Set ACL policy for each uploaded photo and normalize paths
      for (const photoUrl of req.body.photoUrls) {
        const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
          photoUrl,
          {
            owner: userId,
            visibility: "public", // Material listing photos should be public
          },
        );
        normalizedPaths.push(objectPath);
      }

      // Update the listing with the normalized photo paths
      const updatedListing = await storage.updateListing(id, {
        photos: normalizedPaths,
      });

      res.status(200).json({
        objectPaths: normalizedPaths,
        listing: updatedListing,
      });
    } catch (error) {
      console.error("Error updating listing photos:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
