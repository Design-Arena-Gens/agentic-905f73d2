import { callTool, listTools } from "./tools";
import type {
  Json,
  JsonRpcRequest,
  JsonRpcResponse,
  McpHandshakeParams,
  McpToolCallParams,
} from "./types";

const SERVER_INFO = {
  name: "Agentic Palette MCP Server",
  version: "1.0.0",
};

const SUPPORTED_PROTOCOL_VERSION = "1.0.0";

type JsonRpcId = string | number | null;

export async function handleJsonRpcRequest(
  request: JsonRpcRequest,
): Promise<JsonRpcResponse | undefined> {
  const id: JsonRpcId = request.id ?? null;
  const { method, params } = request;

  if (!isJsonRpcRequest(request)) {
    return buildErrorResponse(id, -32600, "Invalid JSON-RPC request.");
  }

  try {
    switch (method) {
      case "handshake": {
        return handleHandshake(id, params);
      }
      case "tools/list": {
        return handleListTools(id);
      }
      case "tools/call": {
        return await handleCallTool(id, params);
      }
      default: {
        return buildErrorResponse(
          id,
          -32601,
          `Method "${method}" is not supported by this MCP server.`,
        );
      }
    }
  } catch (error) {
    return buildErrorResponse(
      id,
      -32603,
      error instanceof Error ? error.message : "Internal error.",
    );
  }
}

function handleHandshake(id: JsonRpcId, params?: Json) {
  const handshake = (params ?? {}) as McpHandshakeParams;
  const requestedProtocol = handshake.protocolVersion ?? SUPPORTED_PROTOCOL_VERSION;

  if (requestedProtocol !== SUPPORTED_PROTOCOL_VERSION) {
    return buildErrorResponse(
      id,
      1001,
      `Unsupported protocol version "${requestedProtocol}". Expected ${SUPPORTED_PROTOCOL_VERSION}.`,
      {
        supportedVersions: [SUPPORTED_PROTOCOL_VERSION],
      },
    );
  }

  return buildSuccessResponse(id, {
    protocolVersion: SUPPORTED_PROTOCOL_VERSION,
    role: "server",
    capabilities: {
      tools: {
        list: true,
        call: true,
      },
    },
    serverInfo: SERVER_INFO,
    session: {
      id: cryptoRandomId(),
    },
  });
}

function handleListTools(id: JsonRpcId) {
  const tools = listTools();

  return buildSuccessResponse(id, {
    tools,
  });
}

async function handleCallTool(id: JsonRpcId, params?: Json) {
  if (Array.isArray(params) || params === null) {
    return buildErrorResponse(
      id,
      -32602,
      "Tool parameters must be provided as an object.",
    );
  }

  const rawParams = params ?? {};

  if (typeof rawParams !== "object") {
    return buildErrorResponse(
      id,
      -32602,
      "Tool parameters must be provided as an object.",
    );
  }

  const toolParams = (rawParams as unknown) as McpToolCallParams;

  if (!toolParams.toolName) {
    return buildErrorResponse(
      id,
      -32602,
      "Missing required parameter \"toolName\".",
    );
  }

  const result = await callTool(toolParams);

  if ("error" in (result as Record<string, unknown>)) {
    const error = (result as Record<string, unknown>).error as Record<
      string,
      unknown
    >;

    return buildErrorResponse(
      id,
      2001,
      typeof error.message === "string"
        ? error.message
        : `Tool "${toolParams.toolName}" failed with an unknown error.`,
      error as Json,
    );
  }

  return buildSuccessResponse(id, result);
}

function buildSuccessResponse(id: JsonRpcId, result: Json): JsonRpcResponse {
  return {
    jsonrpc: "2.0",
    id,
    result,
  };
}

function buildErrorResponse(
  id: JsonRpcId,
  code: number,
  message: string,
  data?: Json,
): JsonRpcResponse {
  return {
    jsonrpc: "2.0",
    id,
    error: {
      code,
      message,
      ...(data ? { data } : {}),
    },
  };
}

function isJsonRpcRequest(candidate: JsonRpcRequest): boolean {
  return candidate?.jsonrpc === "2.0" && typeof candidate?.method === "string";
}

function cryptoRandomId() {
  return Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 16).toString(16),
  ).join("");
}
