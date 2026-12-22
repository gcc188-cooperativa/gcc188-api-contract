#!/usr/bin/env node
// Sobe o mock server do Scalar com o contrato empacotado, validando as requisições
// contra o esquema (equivalente ao `--errors` do Prism).
import { createMockServer } from "@scalar/mock-server";
import { serve } from "@hono/node-server";
import { fileURLToPath } from "node:url";

const document = fileURLToPath(new URL("../build/openapi.yaml", import.meta.url));
const port = Number(process.env.MOCK_PORT ?? 4010);
const hostname = process.env.MOCK_HOST ?? "127.0.0.1";

const app = await createMockServer({ document, logger: false, validateRequest: true });
serve({ fetch: app.fetch, hostname, port });
console.log(`Mock server ouvindo em http://${hostname}:${port}`);
