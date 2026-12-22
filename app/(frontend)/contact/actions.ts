"use server";

import { createInquiry } from "@/lib/cms";

export type InquiryState = {
  errors?: Partial<Record<"email" | "message" | "name", string>>;
  status: "error" | "idle" | "success";
  message?: string;
  values?: Record<string, string>;
};

const inquiryTypes = ["Request quotation", "Submit tender requirement", "Ask about products", "Ask about services"];

function field(formData: FormData, name: string, maxLength: number) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function submitInquiry(_previous: InquiryState, formData: FormData): Promise<InquiryState> {
  // Hidden honeypot field: real visitors leave it empty, simple bots fill it in.
  if (field(formData, "website", 200)) {
    return { status: "success", message: "Thank you. Your inquiry has been received." };
  }

  const name = field(formData, "name", 120);
  const email = field(formData, "email", 200);
  const message = field(formData, "message", 5000);
  const inquiryType = field(formData, "inquiryType", 80);

  const errors: InquiryState["errors"] = {};
  if (!name) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Please enter a valid email address.";
  if (message.length < 10) errors.message = "Please describe your request in a few words.";

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      errors,
      message: "Please check the highlighted fields.",
      values: { name, email, message, inquiryType, organization: field(formData, "organization", 200), phone: field(formData, "phone", 50) }
    };
  }

  try {
    await createInquiry({
      name,
      email,
      message,
      organization: field(formData, "organization", 200),
      phone: field(formData, "phone", 50),
      inquiryType: inquiryTypes.includes(inquiryType) ? inquiryType : inquiryTypes[0]
    });
  } catch (error) {
    console.error("Failed to save inquiry", error);
    return { status: "error", message: "Sorry, we could not send your inquiry. Please call or email us directly." };
  }

  return { status: "success", message: "Thank you. Your inquiry has been received and our team will contact you shortly." };
}
