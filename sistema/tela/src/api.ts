import { createTRPCReact } from "@trpc/react-query";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import type { Rotas } from "../../servidor/rotas";

export const api = createTRPCReact<Rotas>();

export const criarClienteDaApi = () =>
  api.createClient({ links: [httpBatchLink({ url: "/api/trpc", transformer: superjson })] });
