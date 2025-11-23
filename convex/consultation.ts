import { mutation, query, action, internalAction } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

export const submitConsultationRequest = mutation({
  args: {
    phoneNumber: v.string(),
    answers: v.array(v.object({
      question: v.string(),
      answer: v.string(),
    })),
  },
  handler: async (ctx, args) => {
    const requestId = await ctx.db.insert("consultationRequests", {
      phoneNumber: args.phoneNumber,
      answers: args.answers,
      completedAt: Date.now(),
      status: "pending",
    });

    // Schedule email notification
    await ctx.scheduler.runAfter(0, internal.consultation.sendEmailNotification, {
      requestId,
      phoneNumber: args.phoneNumber,
      answers: args.answers,
    });

    return requestId;
  },
});

export const getConsultationRequests = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("consultationRequests").order("desc").collect();
  },
});

export const updateRequestStatus = mutation({
  args: {
    requestId: v.id("consultationRequests"),
    status: v.union(v.literal("pending"), v.literal("contacted"), v.literal("completed")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.requestId, {
      status: args.status,
      updatedAt: Date.now(),
    });
  },
});

export const addNotesToRequest = mutation({
  args: {
    requestId: v.id("consultationRequests"),
    notes: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.requestId, {
      notes: args.notes,
      updatedAt: Date.now(),
    });
  },
});

export const exportConsultationData = mutation({
  args: {},
  handler: async (ctx) => {
    const requests = await ctx.db.query("consultationRequests").collect();
    
    return requests.map(request => ({
      id: request._id,
      phoneNumber: request.phoneNumber,
      completedAt: new Date(request.completedAt).toISOString(),
      status: request.status || "pending",
      notes: request.notes || "",
      answers: request.answers,
    }));
  },
});

export const sendEmailNotification = internalAction({
  args: {
    requestId: v.id("consultationRequests"),
    phoneNumber: v.string(),
    answers: v.array(v.object({
      question: v.string(),
      answer: v.string(),
    })),
  },
  handler: async (ctx, args) => {
    // This would integrate with an email service like Resend
    // For now, we'll just log the notification
    console.log("New consultation request received:", {
      requestId: args.requestId,
      phoneNumber: args.phoneNumber,
      answersCount: args.answers.length,
      timestamp: new Date().toISOString(),
    });

    // If you have email service configured, uncomment and modify:
    /*
    const resend = new Resend(process.env.RESEND_API_KEY);
    
    const emailContent = `
      <h2>درخواست مشاوره جدید</h2>
      <p><strong>شماره تماس:</strong> ${args.phoneNumber}</p>
      <p><strong>زمان ثبت:</strong> ${new Date().toLocaleString('fa-IR')}</p>
      
      <h3>پاسخ‌های ارزیابی:</h3>
      ${args.answers.map((answer, index) => `
        <div style="margin-bottom: 15px; padding: 10px; background-color: #f5f5f5; border-radius: 5px;">
          <strong>سوال ${index + 1}:</strong> ${answer.question}<br>
          <strong>پاسخ:</strong> ${answer.answer}
        </div>
      `).join('')}
    `;

    await resend.emails.send({
      from: "مهرآسا <noreply@mehrasa.com>",
      to: "admin@mehrasa.com",
      subject: "درخواست مشاوره جدید - مهرآسا",
      html: emailContent,
    });
    */
  },
});

export const sendSMSNotification = action({
  args: {
    phoneNumber: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    // This would integrate with an SMS service
    console.log("SMS notification:", {
      to: args.phoneNumber,
      message: args.message,
      timestamp: new Date().toISOString(),
    });

    // Example integration with SMS service:
    /*
    const response = await fetch("https://api.sms-service.com/send", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.SMS_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: args.phoneNumber,
        message: args.message,
        from: "MEHRASA",
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to send SMS");
    }
    */
  },
});

export const getRequestStats = query({
  args: {},
  handler: async (ctx) => {
    const requests = await ctx.db.query("consultationRequests").collect();
    
    const stats = {
      total: requests.length,
      pending: requests.filter(r => r.status === "pending" || !r.status).length,
      contacted: requests.filter(r => r.status === "contacted").length,
      completed: requests.filter(r => r.status === "completed").length,
      thisWeek: requests.filter(r => 
        r.completedAt > Date.now() - 7 * 24 * 60 * 60 * 1000
      ).length,
      thisMonth: requests.filter(r => 
        r.completedAt > Date.now() - 30 * 24 * 60 * 60 * 1000
      ).length,
    };

    return stats;
  },
});
