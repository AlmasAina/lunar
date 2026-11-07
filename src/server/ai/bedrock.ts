import "server-only";
import { BedrockRuntimeClient, ConverseCommand, type Message } from "@aws-sdk/client-bedrock-runtime";

let client: BedrockRuntimeClient | null = null;

function getClient() {
  if (!client) {
    const creds =
      process.env.APP_AWS_ACCESS_KEY_ID && process.env.APP_AWS_SECRET_ACCESS_KEY
        ? { accessKeyId: process.env.APP_AWS_ACCESS_KEY_ID, secretAccessKey: process.env.APP_AWS_SECRET_ACCESS_KEY }
        : undefined;
    client = new BedrockRuntimeClient({ region: process.env.BEDROCK_REGION || process.env.APP_AWS_REGION || "us-east-1", credentials: creds });
  }
  return client;
}

export async function bedrockConverse(opts: {
  modelId: string;
  system: string;
  messages: { role: "user" | "assistant"; content: string }[];
  temperature: number;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<string> {
  const messages: Message[] = opts.messages.map((m) => ({ role: m.role, content: [{ text: m.content }] }));
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), opts.timeoutMs ?? 20000);
  try {
    const res = await getClient().send(
      new ConverseCommand({
        modelId: opts.modelId,
        system: [{ text: opts.system }],
        messages,
        inferenceConfig: { temperature: opts.temperature, maxTokens: opts.maxTokens ?? 600 },
      }),
      { abortSignal: abort.signal },
    );
    const text = res.output?.message?.content?.map((c) => ("text" in c ? c.text : "")).join("").trim();
    if (!text) throw new Error("Empty model response");
    return text;
  } finally {
    clearTimeout(timer);
  }
}
