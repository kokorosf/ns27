import { agentStatus } from "@/lib/agents";

// Creem Marketplace "check" call (deploy/marketplace.md): 200 with the key's wallet for a live agent key, else 401.
export const GET = agentStatus;
