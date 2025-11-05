## Agentic MCP Playground

This project exposes a production-ready Model Context Protocol (MCP) server behind a Next.js 16 API route, along with a browser-based playground for validating protocol interactions. The server implements JSON-RPC 2.0 endpoints for the MCP handshake, tool discovery, and tool execution.

### Features

- JSON-RPC 2.0 endpoint at `/api/mcp` with support for `handshake`, `tools/list`, and `tools/call`
- Three built-in tools: `echo`, `generate-color-palette`, and `summarize-text`
- Rich client playground for crafting requests, running tools, and inspecting live responses
- Type-safe server utilities and ergonomic React UI built with Tailwind CSS 4

## Local Development

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to interact with the playground UI. All controls issue real requests against the MCP server so you can validate behaviour before deploying.

## Production Build

```bash
npm run lint
npm run build
```

The build output is optimized for deployment to Vercel.

## MCP Endpoint

Issue JSON-RPC POST requests to `/api/mcp`. Example handshake payload:

```json
{
  "jsonrpc": "2.0",
  "id": "client-handshake",
  "method": "handshake",
  "params": {
    "protocolVersion": "1.0.0",
    "role": "client",
    "clientInfo": { "name": "Demo Client", "version": "0.1.0" }
  }
}
```

To discover tools, call `tools/list`. To execute a tool, call `tools/call` with the tool name and arguments:

```json
{
  "jsonrpc": "2.0",
  "id": "palette-call",
  "method": "tools/call",
  "params": {
    "toolName": "generate-color-palette",
    "arguments": {
      "baseColor": "#0ea5e9",
      "temperature": "cool"
    }
  }
}
```

## License

MIT © 2025 Agentic MCP Playground
