import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  consultationRequests: defineTable({
    phoneNumber: v.string(),
    answers: v.array(v.object({
      question: v.string(),
      answer: v.string(),
    })),
    completedAt: v.number(),
    status: v.optional(v.union(
      v.literal("pending"),
      v.literal("contacted"), 
      v.literal("completed")
    )),
    notes: v.optional(v.string()),
    updatedAt: v.optional(v.number()),
  }).index("by_status", ["status"])
    .index("by_phone", ["phoneNumber"])
    .index("by_completion_date", ["completedAt"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
