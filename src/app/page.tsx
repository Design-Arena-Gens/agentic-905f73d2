"use client";

import { useMemo, useState } from "react";

type HistoryEntry = {
  label: string;
  payload: unknown;
};

export default function Home() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [selectedTool, setSelectedTool] = useState("echo");
  const [message, setMessage] = useState("Welcome to the MCP tester!");
  const [uppercase, setUppercase] = useState(false);
  const [baseColor, setBaseColor] = useState("#3b82f6");
  const [temperature, setTemperature] = useState<"warm" | "neutral" | "cool">(
    "neutral",
  );
  const [summarySource, setSummarySource] = useState(
    "The Model Context Protocol makes it easy to expose capabilities to AI systems.",
  );
  const [pending, setPending] = useState(false);

  const toolArguments = useMemo(() => {
    switch (selectedTool) {
      case "generate-color-palette":
        return {
          baseColor,
          temperature,
        };
      case "summarize-text":
        return {
          text: summarySource,
        };
      default:
        return {
          message,
          uppercase,
        };
    }
  }, [
    baseColor,
    message,
    selectedTool,
    summarySource,
    temperature,
    uppercase,
  ]);

  async function appendHistory(label: string, payload: unknown) {
    setHistory((entries) => [{ label, payload }, ...entries.slice(0, 31)]);
  }

  async function callMcp(method: string, params?: Record<string, unknown>) {
    setPending(true);

    try {
      const response = await fetch("/api/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: crypto.randomUUID(),
          method,
          params,
        }),
      });

      const payload = await response.json();
      await appendHistory(`Response: ${method}`, payload);
    } catch (error) {
      await appendHistory("Client error", {
        message: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setPending(false);
    }
  }

  async function handleHandshake() {
    await callMcp("handshake", {
      protocolVersion: "1.0.0",
      role: "client",
      clientInfo: { name: "Web Playground", version: "0.1.0" },
    });
  }

  async function handleListTools() {
    await callMcp("tools/list");
  }

  async function handleCallTool() {
    await callMcp("tools/call", {
      toolName: selectedTool,
      arguments: toolArguments,
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 px-4 py-12 font-sans text-zinc-900 dark:bg-black dark:text-zinc-100 sm:px-6 lg:px-8">
      <header className="mx-auto w-full max-w-5xl">
        <h1 className="text-4xl font-semibold tracking-tight">
          Agentic MCP Playground
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
          Explore the Model Context Protocol server deployed with this project.
          Handshake with the server, inspect available tools, and execute them
          directly from your browser.
        </p>
      </header>

      <main className="mx-auto mt-12 grid w-full max-w-5xl gap-8 lg:grid-cols-[320px_1fr]">
        <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold">Protocol Actions</h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Each button issues a JSON-RPC 2.0 request to the MCP endpoint.
              </p>
            </div>

            <div className="grid gap-3">
              <button
                onClick={handleHandshake}
                disabled={pending}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-200 dark:text-black dark:hover:bg-white"
              >
                Perform handshake
              </button>
              <button
                onClick={handleListTools}
                disabled={pending}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium transition hover:border-zinc-300 focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-500"
              >
                List tools
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
                  Tool execution
                </h3>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Tool
                  <select
                    value={selectedTool}
                    onChange={(event) =>
                      setSelectedTool(event.target.value as typeof selectedTool)
                    }
                    className="mt-1 w-full rounded-xl border border-zinc-200 bg-transparent px-3 py-2 text-sm shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700"
                  >
                    <option value="echo">Echo</option>
                    <option value="generate-color-palette">
                      Generate color palette
                    </option>
                    <option value="summarize-text">Summarize text</option>
                  </select>
                </label>

                {selectedTool === "echo" && (
                  <div className="space-y-3 text-sm">
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Message
                      <textarea
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        className="mt-1 h-28 w-full rounded-xl border border-zinc-200 bg-transparent px-3 py-2 text-sm shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700"
                      />
                    </label>

                    <label className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      <input
                        type="checkbox"
                        checked={uppercase}
                        onChange={(event) => setUppercase(event.target.checked)}
                        className="h-4 w-4 rounded border border-zinc-300 text-zinc-900 focus:ring-zinc-400 dark:border-zinc-600"
                      />
                      Transform message to uppercase
                    </label>
                  </div>
                )}

                {selectedTool === "generate-color-palette" && (
                  <div className="space-y-3 text-sm">
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Base hex color
                      <input
                        type="text"
                        value={baseColor}
                        onChange={(event) => setBaseColor(event.target.value)}
                        className="mt-1 w-full rounded-xl border border-zinc-200 bg-transparent px-3 py-2 text-sm shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700"
                        placeholder="#3b82f6"
                      />
                    </label>

                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Temperature
                      <select
                        value={temperature}
                        onChange={(event) =>
                          setTemperature(
                            event.target.value as typeof temperature,
                          )
                        }
                        className="mt-1 w-full rounded-xl border border-zinc-200 bg-transparent px-3 py-2 text-sm shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700"
                      >
                        <option value="warm">Warm</option>
                        <option value="neutral">Neutral</option>
                        <option value="cool">Cool</option>
                      </select>
                    </label>
                  </div>
                )}

                {selectedTool === "summarize-text" && (
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Source text
                    <textarea
                      value={summarySource}
                      onChange={(event) => setSummarySource(event.target.value)}
                      className="mt-1 h-36 w-full rounded-xl border border-zinc-200 bg-transparent px-3 py-2 text-sm shadow-sm focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700"
                    />
                  </label>
                )}
              </div>

              <button
                onClick={handleCallTool}
                disabled={pending}
                className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-400 dark:hover:bg-emerald-300"
              >
                Execute tool
              </button>
            </div>
          </div>
        </section>

        <section className="flex flex-col rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Interaction log</h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Inspect raw responses from the MCP server.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:text-zinc-200"
            >
              Clear
            </button>
          </div>

          <div className="mt-6 flex-1 overflow-auto rounded-2xl border border-zinc-100 bg-zinc-50 p-4 text-sm leading-6 dark:border-zinc-800 dark:bg-zinc-900 md:max-h-[640px]">
            {history.length === 0 ? (
              <p className="text-zinc-500 dark:text-zinc-400">
                Trigger an action to see the JSON-RPC responses appear here.
              </p>
            ) : (
              <ul className="space-y-4">
                {history.map((entry, index) => (
                  <li key={index} className="space-y-1.5 rounded-lg bg-white p-4 shadow-sm dark:bg-zinc-950">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                      {entry.label}
                    </h3>
                    <pre className="overflow-x-auto whitespace-pre-wrap text-xs text-left text-zinc-800 dark:text-zinc-200">
                      {JSON.stringify(entry.payload, null, 2)}
                    </pre>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
