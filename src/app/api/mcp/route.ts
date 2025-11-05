import { NextRequest, NextResponse } from "next/server";

import type { JsonRpcRequest } from "@/lib/mcp/types";
import { handleJsonRpcRequest } from "@/lib/mcp/handler";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = await parseBody(request);

  if (!body) {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32700,
          message: "Invalid JSON received by the server.",
        },
      },
      { status: 400 },
    );
  }

  if (Array.isArray(body)) {
    if (body.length === 0) {
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id: null,
          error: {
            code: -32600,
            message: "Invalid Request.",
          },
        },
        { status: 400 },
      );
    }

    const results = await Promise.all(
      body.map((entry) => handleJsonRpcRequest(entry as JsonRpcRequest)),
    );

    return NextResponse.json(results.filter(Boolean));
  }

  const response = await handleJsonRpcRequest(body as JsonRpcRequest);

  return response
    ? NextResponse.json(response)
    : NextResponse.json(null, { status: 204 });
}

async function parseBody(request: NextRequest) {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}
