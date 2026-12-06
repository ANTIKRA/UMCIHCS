export const resourceCategories = ["Cooperative", "Membership", "Our direction"] as const;
export type ResourceCategory = (typeof resourceCategories)[number];
export type Resource = { id: string; title: string; category: ResourceCategory; url: string; description?: string; fileType?: string };
export const resources: Resource[] = [];
