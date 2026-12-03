import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { sendAdminNotification, sendUserConfirmation } from "./email-service";

export const discoverySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(100, "Name is too long"),
  workEmail: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(255, "Email is too long"),
  shopName: z
    .string()
    .trim()
    .min(2, "Please enter your shop name")
    .max(150, "Shop name is too long"),
  role: z.string().trim().max(100, "Role is too long").optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .max(40, "Phone number is too long")
    .refine((value) => !value || /^[+()\d\s.-]{7,}$/.test(value), "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  mainChallenge: z
    .string()
    .trim()
    .max(120, "Please choose a shorter option")
    .optional()
    .or(z.literal("")),
  shopWebsite: z
    .string()
    .trim()
    .max(200, "Website or social profile URL is too long")
    .refine((value) => {
      if (!value) return true;
      try {
        return ["http:", "https:"].includes(new URL(value).protocol);
      } catch {
        return false;
      }
    }, "Enter a valid website or social profile URL")
    .optional()
    .or(z.literal("")),
  packageInterest: z
    .string()
    .trim()
    .max(120, "Project interest is too long")
    .optional()
    .or(z.literal("")),
  currentContactMethod: z.string().min(1, "Choose how customers contact you"),
  servicesAndArea: z
    .string()
    .trim()
    .max(1000, "Please keep this under 1000 characters")
    .optional()
    .or(z.literal("")),
  additionalContext: z
    .string()
    .trim()
    .max(2000, "Additional context is too long")
    .optional()
    .or(z.literal("")),
});

export type DiscoveryInput = z.infer<typeof discoverySchema>;
export type DiscoverySubmissionResult = { ok: true; emailDeliverySucceeded: boolean };

function buildAdditionalContext(data: DiscoveryInput): string {
  const entries = [
    data.phone ? `Phone: ${data.phone}` : undefined,
    data.mainChallenge ? `Biggest challenge: ${data.mainChallenge}` : undefined,
    data.packageInterest ? `Package interest: ${data.packageInterest}` : undefined,
    data.servicesAndArea ? `Services and service area: ${data.servicesAndArea}` : undefined,
    data.additionalContext ? `Additional context: ${data.additionalContext}` : undefined,
  ].filter(Boolean) as string[];

  return entries.join("\n\n");
}

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function loadLocalEnvironment(): void {
  // Nitro can execute a server function in a worker whose process environment
  // was created before Vite loaded `.env`. Load it again for local development;
  // deployed environments continue to use their platform-provided variables.
  if (process.env["NODE_ENV"] === "production") return;

  try {
    process.loadEnvFile();
  } catch {
    // A local `.env` file is optional for source control and CI. The required
    // variable check below provides the actionable error when it is absent.
  }
}

async function insertDiscoveryRequest(data: DiscoveryInput): Promise<void> {
  const supabaseUrl = getRequiredEnv("SUPABASE_URL");
  const serviceRoleKey = getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  let response: Response;

  try {
    response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/discovery_requests`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        full_name: data.fullName,
        work_email: data.workEmail,
        agency_name: data.shopName,
        role: data.role || null,
        agency_website: data.shopWebsite || null,
        primary_challenge: data.currentContactMethod,
        additional_context: buildAdditionalContext(data) || null,
      }),
    });
  } catch (error) {
    console.error("Supabase network error:", error);
    throw new Error("Unable to connect to the database. Please try again.");
  }

  if (!response.ok) {
    console.error("Supabase insert failed:", {
      status: response.status,
      details: await response.text().catch(() => ""),
    });
    throw new Error("We couldn't save your request. Please try again.");
  }
}

export const submitDiscoveryRequest = createServerFn({ method: "POST" })
  .validator(discoverySchema)
  .handler(async ({ data }) => {
    try {
      loadLocalEnvironment();
      getRequiredEnv("SUPABASE_URL");
      getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY");
      getRequiredEnv("RESEND_API_KEY");

      // Storage is the source of truth: no email is attempted until it succeeds.
      await insertDiscoveryRequest(data);

      const emailData = {
        fullName: data.fullName,
        workEmail: data.workEmail,
        shopName: data.shopName,
        role: data.role || undefined,
        shopWebsite: data.shopWebsite || undefined,
        packageInterest: data.packageInterest || undefined,
        primaryChallenge: data.currentContactMethod,
        additionalContext: buildAdditionalContext(data) || undefined,
        submittedAt: new Date(),
      };

      const adminEmailResult = await sendAdminNotification(emailData);
      if (!adminEmailResult.success)
        console.error("Admin email failed after saving request:", adminEmailResult.error);

      const userEmailResult = await sendUserConfirmation(emailData);
      if (!userEmailResult.success)
        console.error("Prospect confirmation failed after saving request:", userEmailResult.error);

      return {
        ok: true,
        // This anonymous status lets the client count a completed conversion
        // without ever sending lead data to Google Analytics.
        emailDeliverySucceeded: adminEmailResult.success && userEmailResult.success,
      } satisfies DiscoverySubmissionResult;
    } catch (error) {
      console.error("Discovery submission failed:", error);
      // Never expose configuration details (such as missing variable names) to visitors.
      if (error instanceof Error && !error.message.startsWith("Missing required environment"))
        throw error;
      throw new Error("We couldn't submit your request. Please try again.");
    }
  });
