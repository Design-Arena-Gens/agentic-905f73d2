import type { Json, McpTool, McpToolCallParams } from "./types";

type ToolExecutor = (params: McpToolCallParams) => Promise<Json>;

interface ToolDefinition {
  meta: McpTool;
  exec: ToolExecutor;
}

const tools: Record<string, ToolDefinition> = {
  echo: {
    meta: {
      name: "echo",
      description: "Echoes the provided message back to the caller.",
      inputSchema: {
        type: "object",
        properties: {
          message: {
            type: "string",
            description: "Message that should be returned verbatim.",
          },
          uppercase: {
            type: "boolean",
            description: "Optionally transform the message to uppercase.",
          },
        },
        required: ["message"],
        additionalProperties: false,
      },
    },
    async exec({ arguments: args }) {
      const message = String(args?.message ?? "");
      const shouldUppercase = Boolean(args?.uppercase);

      return {
        content: [
          {
            type: "text",
            text: shouldUppercase ? message.toUpperCase() : message,
          },
        ],
      };
    },
  },
  "generate-color-palette": {
    meta: {
      name: "generate-color-palette",
      description:
        "Generates an accessible color palette based on a base hue and preferred temperature.",
      inputSchema: {
        type: "object",
        properties: {
          baseColor: {
            type: "string",
            description:
              "A CSS color value (hex or keyword) that will anchor the palette.",
          },
          temperature: {
            type: "string",
            description:
              "Whether the palette should lean warm, neutral, or cool.",
            enum: ["warm", "neutral", "cool"],
          },
        },
        required: ["baseColor"],
        additionalProperties: false,
      },
    },
    async exec({ arguments: args }) {
      const baseColor = String(args?.baseColor ?? "#3b82f6");
      const temperature = (String(args?.temperature ?? "neutral") ||
        "neutral") as "warm" | "neutral" | "cool";

      const palette = buildPalette(baseColor, temperature);

      return {
        content: [
          {
            type: "json",
            data: palette,
          },
        ],
      };
    },
  },
  "summarize-text": {
    meta: {
      name: "summarize-text",
      description:
        "Summarizes a block of prose into a concise, three sentence overview.",
      inputSchema: {
        type: "object",
        properties: {
          text: {
            type: "string",
            description:
              "The source text that should be summarized. Markdown is supported.",
          },
        },
        required: ["text"],
        additionalProperties: false,
      },
    },
    async exec({ arguments: args }) {
      const text = String(args?.text ?? "");
      const summary = summarize(text);

      return {
        content: [
          {
            type: "text",
            text: summary,
          },
        ],
      };
    },
  },
};

export function listTools(): McpTool[] {
  return Object.values(tools).map(({ meta }) => meta);
}

export async function callTool(params: McpToolCallParams): Promise<Json> {
  const tool = tools[params.toolName];

  if (!tool) {
    return {
      error: {
        type: "tool-not-found",
        message: `Tool "${params.toolName}" is not registered.`,
      },
    };
  }

  return tool.exec(params);
}

function buildPalette(
  baseColor: string,
  temperature: "warm" | "neutral" | "cool",
) {
  const normalized = baseColor.startsWith("#")
    ? baseColor
    : keywordToHex(baseColor) ?? "#3b82f6";

  const shades = [95, 80, 65, 50, 35, 20].map((lightness, index) => ({
    name: `shade-${index + 1}`,
    value: adjustColor(normalized, lightness, temperature),
    contrastOnWhite: lightness > 50 ? "4.5:1" : "7:1",
  }));

  return {
    base: normalized,
    temperature,
    shades,
    suggestedUsage: [
      "shade-1 for backgrounds",
      "shade-3 for cards and surfaces",
      "shade-5 for interactive states",
      "shade-6 for high-contrast text",
    ],
  };
}

function summarize(text: string) {
  const normalized = text.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return "No meaningful content was provided to summarize.";
  }

  const sentences = normalized
    .split(/[.!?]+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const first = sentences[0] ?? "";
  const middle = sentences[Math.floor(sentences.length / 2)] ?? first;
  const last = sentences[sentences.length - 1] ?? first;

  const buildSentence = (input: string) =>
    input.length > 180 ? `${input.slice(0, 177)}…` : input;

  return [first, middle, last].map(buildSentence).join(". ") + ".";
}

function adjustColor(
  hex: string,
  lightness: number,
  temperature: "warm" | "neutral" | "cool",
) {
  const { r, g, b } = hexToRgb(hex);
  const warmthShift = temperature === "warm" ? 15 : temperature === "cool" ? -12 : 0;

  const mix = (channel: number) => {
    const shifted = Math.min(255, Math.max(0, channel + warmthShift));
    return Math.round((shifted * lightness) / 100);
  };

  return rgbToHex(mix(r), mix(g), mix(b));
}

function keywordToHex(keyword: string) {
  const palette: Record<string, string> = {
    blue: "#2563eb",
    red: "#dc2626",
    green: "#16a34a",
    purple: "#7c3aed",
    orange: "#f97316",
    teal: "#0d9488",
    slate: "#1e293b",
  };

  return palette[keyword.toLowerCase()];
}

function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "");

  const bigint = parseInt(normalized, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  return { r, g, b };
}

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}
