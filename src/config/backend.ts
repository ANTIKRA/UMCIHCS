export const apiOrigin = (process.env.NEXT_PUBLIC_API_ORIGIN || "https://umcihcs-api.antikra.com").replace(/\/$/, "");
export const onlinePaymentsEnabled = process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";
