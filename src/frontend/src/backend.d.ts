import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfile {
    name: string;
    email?: string;
    shippingAddress?: string;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface StoreStatus {
    lastGelatoSyncSuccessful: boolean;
    lastGelatoSync?: bigint;
}
export interface Print {
    id: string;
    title: string;
    description: string;
    sizes: Array<PrintSize>;
    imageUrl: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface PrintSize {
    widthCm: number;
    heightCm: number;
    name: string;
    priceCents: bigint;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface CatalogSyncResponse {
    status: string;
    productCount: bigint;
    syncTime: bigint;
}
export interface GelatoProduct {
    id: string;
    name: string;
    description?: string;
    price: number;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bootstrapAdmin(adminToken: string, userProvidedToken: string): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createUserProfile(profile: UserProfile): Promise<void>;
    deleteProduct(productId: string): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getGelatoCatalog(): Promise<{
        lastSyncSuccessful: boolean;
        products: Array<GelatoProduct>;
        lastSyncTime?: bigint;
    }>;
    getProducts(): Promise<Array<Print>>;
    getStoreStatus(): Promise<StoreStatus>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserProfileByCaller(): Promise<UserProfile | null>;
    getUserProfileByPrincipal(requestedPrincipal: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    syncGelatoCatalog(): Promise<CatalogSyncResponse>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateProduct(product: Print): Promise<void>;
    updateUserProfile(profile: UserProfile): Promise<void>;
}
