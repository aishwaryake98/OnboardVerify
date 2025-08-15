import { type User, type InsertUser, type Customer, type InsertCustomer, type Document, type InsertDocument, type VerificationResult, type InsertVerificationResult } from "@shared/schema";
import { db } from "./db";
import { users, customers, documents, verificationResults } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Customer methods
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  
  // Document methods
  getDocument(id: string): Promise<Document | undefined>;
  getDocumentsByCustomerId(customerId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocumentText(id: string, extractedText: string): Promise<void>;
  
  // Verification methods
  getVerificationResult(id: string): Promise<VerificationResult | undefined>;
  getVerificationsByCustomerId(customerId: string): Promise<VerificationResult[]>;
  createVerificationResult(result: InsertVerificationResult): Promise<VerificationResult>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer || undefined;
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const [customer] = await db
      .insert(customers)
      .values(insertCustomer)
      .returning();
    return customer;
  }

  async getDocument(id: string): Promise<Document | undefined> {
    const [document] = await db.select().from(documents).where(eq(documents.id, id));
    return document || undefined;
  }

  async getDocumentsByCustomerId(customerId: string): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.customerId, customerId));
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const [document] = await db
      .insert(documents)
      .values(insertDocument)
      .returning();
    return document;
  }

  async updateDocumentText(id: string, extractedText: string): Promise<void> {
    await db
      .update(documents)
      .set({ extractedText })
      .where(eq(documents.id, id));
  }

  async getVerificationResult(id: string): Promise<VerificationResult | undefined> {
    const [result] = await db.select().from(verificationResults).where(eq(verificationResults.id, id));
    return result || undefined;
  }

  async getVerificationsByCustomerId(customerId: string): Promise<VerificationResult[]> {
    return await db.select().from(verificationResults).where(eq(verificationResults.customerId, customerId));
  }

  async createVerificationResult(insertResult: InsertVerificationResult): Promise<VerificationResult> {
    const [result] = await db
      .insert(verificationResults)
      .values(insertResult)
      .returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
