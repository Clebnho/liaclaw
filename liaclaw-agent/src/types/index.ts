// ============================================================
//  LIA CLAW — Tipos e Interfaces Centrais
//  src/types/index.ts
// ============================================================

export interface Message {
    role: 'user' | 'assistant' | 'system' | 'tool';
    content: string;
    toolCallId?: string;
    toolName?: string;
}

export interface Conversation {
    id: string;
    userId: string;
    provider: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface ToolCall {
    name: string;
    args: Record<string, unknown>;
}

export interface ToolResult {
    output: string;
    error?: string;
}

export interface LlmUsage {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
}

export interface LlmResponse {
    content: string;
    toolCall?: ToolCall;
    isFinished: boolean;
    usage?: LlmUsage;
}

export interface ILlmProvider {
    name: string;
    chat(messages: Message[], systemPrompt: string): Promise<LlmResponse>;
    getEmbedding?(text: string): Promise<number[]>;
    transcribe?(audioBuffer: Buffer, fileName: string): Promise<string>;
}

export interface SkillMeta {
    name: string;
    description: string;
    triggers?: string[];
    fullContent?: string;
    folderPath: string;
}

export interface AgentLoopOptions {
    systemPrompt: string;
    messages: Message[];
    skillContent?: string;
    maxIterations?: number;
    timeoutMs?: number;
    context?: { agentId?: string; agencyId?: string; agentDescription?: string };
    onProgress?: (status: string) => Promise<void>;
}

export interface AgentLoopResult {
    finalResponse: string;
    iterations: number;
    usage?: LlmUsage;
}
