import { contentCheckoutProxy } from "@/lib/server/content-checkout";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = contentCheckoutProxy.status;
