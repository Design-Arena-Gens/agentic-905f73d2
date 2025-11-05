export type JsonPrimitive = string | number | boolean | null;

export interface JsonObject {
  [key: string]: Json;
}

export type Json = JsonPrimitive | Json[] | JsonObject;

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Json;
}

export interface JsonRpcSuccess {
  jsonrpc: "2.0";
  id: string | number | null;
  result: Json;
}

export interface JsonRpcErrorObject {
  code: number;
  message: string;
  data?: Json;
}

export interface JsonRpcError {
  jsonrpc: "2.0";
  id: string | number | null;
  error: JsonRpcErrorObject;
}

export type JsonRpcResponse = JsonRpcSuccess | JsonRpcError;

export type McpTool = JsonObject & {
  name: string;
  description: string;
  inputSchema: JsonObject & {
    type: "object";
    properties: Record<
      string,
      JsonObject & {
        type: string;
        description?: string;
        enum?: string[];
      }
    >;
    required?: string[];
    additionalProperties?: boolean;
  };
}

export interface McpToolCallParams {
  toolName: string;
  arguments?: Record<string, Json>;
}

export interface McpHandshakeParams {
  protocolVersion?: string;
  role?: string;
  clientInfo?: {
    name: string;
    version: string;
  };
}
