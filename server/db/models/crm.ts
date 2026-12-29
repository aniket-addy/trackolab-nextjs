import mongoose, { Schema, Model } from "mongoose";

// 22. Leads
const LeadSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, default: "" },
    company: { type: String, default: "" },
    serviceInterest: { type: String, default: "" },
    productInterest: { type: String, default: "" },
    budget: { type: String, default: "" },
    message: { type: String, default: "" },
    source: {
      type: String,
      enum: [
        "Contact Form",
        "Get a Quote",
        "Book a Demo",
        "CRM Enquiry",
        "HRMS Enquiry",
        "Website Development Enquiry",
        "Google Ads Campaign",
        "Meta Ads Campaign",
        "Newsletter",
        "Other",
      ],
      default: "Contact Form",
      index: true,
    },
    status: {
      type: String,
      enum: ["New", "Contacted", "Qualified", "Proposal Sent", "Converted", "Lost"],
      default: "New",
      index: true,
    },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    assignedTo: { type: Schema.Types.ObjectId, ref: "AdminUser" },
    notes: { type: String, default: "" },
    followUpDate: { type: Date },
    preferredDate: { type: String, default: "" },
    preferredTime: { type: String, default: "" },
    utmSource: { type: String, default: "" },
    utmMedium: { type: String, default: "" },
    utmCampaign: { type: String, default: "" },
    landingPage: { type: String, default: "" },
    ipAddress: { type: String, default: "" },
  },
  { timestamps: true }
);

// 23. LeadActivities
const LeadActivitySchema = new Schema(
  {
    leadId: { type: Schema.Types.ObjectId, ref: "Lead", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "AdminUser" },
    userName: { type: String, default: "System" },
    type: {
      type: String,
      enum: ["note", "call", "email", "status_change", "follow_up", "created"],
      default: "note",
    },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

// 24. Forms
const FormSchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, default: "" },
    fields: [
      {
        name: { type: String, required: true },
        label: { type: String, required: true },
        type: {
          type: String,
          enum: ["text", "email", "phone", "dropdown", "textarea"],
          default: "text",
        },
        placeholder: { type: String, default: "" },
        required: { type: Boolean, default: false },
        options: [{ type: String }],
        order: { type: Number, default: 0 },
      },
    ],
    successMessage: {
      type: String,
      default: "Thank you! Our team will contact you shortly.",
    },
    notifyEmail: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// 25. FormSubmissions
const FormSubmissionSchema = new Schema(
  {
    formId: { type: Schema.Types.ObjectId, ref: "Form", required: true, index: true },
    formSlug: { type: String, required: true },
    data: { type: Schema.Types.Mixed, required: true },
    ipAddress: { type: String, default: "" },
    utmSource: { type: String, default: "" },
    utmMedium: { type: String, default: "" },
    utmCampaign: { type: String, default: "" },
  },
  { timestamps: true }
);

// 26. EmailSettings (encrypted password!)
const EmailSettingsSchema = new Schema(
  {
    key: { type: String, default: "default", unique: true },
    smtpHost: { type: String, default: "" },
    smtpPort: { type: Number, default: 587 },
    smtpUser: { type: String, default: "" },
    smtpPasswordEncrypted: { type: String, default: "" },
    encryption: { type: String, enum: ["TLS", "SSL", "NONE"], default: "TLS" },
    senderName: { type: String, default: "Trackolab" },
    senderEmail: { type: String, default: "no-reply@trackolab.com" },
    replyToEmail: { type: String, default: "hello@trackolab.com" },
    enabled: { type: Boolean, default: false },
    templates: [
      {
        key: { type: String, required: true },
        name: { type: String, required: true },
        subject: { type: String, required: true },
        body: { type: String, required: true },
        enabled: { type: Boolean, default: true },
      },
    ],
  },
  { timestamps: true }
);

// 27. PaymentSettings (encrypted secrets!)
const PaymentSettingsSchema = new Schema(
  {
    key: { type: String, default: "default", unique: true },
    razorpay: {
      enabled: { type: Boolean, default: false },
      mode: { type: String, enum: ["test", "live"], default: "test" },
      keyId: { type: String, default: "" },
      keySecretEncrypted: { type: String, default: "" },
      webhookSecretEncrypted: { type: String, default: "" },
      verified: { type: Boolean, default: false },
    },
    stripe: {
      enabled: { type: Boolean, default: false },
      mode: { type: String, enum: ["test", "live"], default: "test" },
      publishableKey: { type: String, default: "" },
      secretKeyEncrypted: { type: String, default: "" },
      webhookSecretEncrypted: { type: String, default: "" },
      verified: { type: Boolean, default: false },
    },
    currency: { type: String, default: "INR" },
    successUrl: { type: String, default: "/contact?payment=success" },
    failureUrl: { type: String, default: "/contact?payment=failed" },
    notifyAdminOnPayment: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// 28. Transactions
const TransactionSchema = new Schema(
  {
    transactionId: { type: String, required: true, unique: true, index: true },
    idempotencyKey: { type: String, sparse: true, unique: true },
    gateway: { type: String, enum: ["razorpay", "stripe"], required: true },
    mode: { type: String, enum: ["test", "live"], default: "test" },
    customerName: { type: String, default: "" },
    customerEmail: { type: String, default: "" },
    description: { type: String, default: "" },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["created", "pending", "succeeded", "failed", "refunded"],
      default: "created",
      index: true,
    },
    gatewayOrderId: { type: String, default: "" },
    gatewayPaymentId: { type: String, default: "" },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const Lead: Model<any> = mongoose.models.Lead || mongoose.model("Lead", LeadSchema);
export const LeadActivity: Model<any> =
  mongoose.models.LeadActivity || mongoose.model("LeadActivity", LeadActivitySchema);
export const Form: Model<any> = mongoose.models.Form || mongoose.model("Form", FormSchema);
export const FormSubmission: Model<any> =
  mongoose.models.FormSubmission || mongoose.model("FormSubmission", FormSubmissionSchema);
export const EmailSettings: Model<any> =
  mongoose.models.EmailSettings || mongoose.model("EmailSettings", EmailSettingsSchema);
export const PaymentSettings: Model<any> =
  mongoose.models.PaymentSettings || mongoose.model("PaymentSettings", PaymentSettingsSchema);
export const Transaction: Model<any> =
  mongoose.models.Transaction || mongoose.model("Transaction", TransactionSchema);
