// ============================================================
//  LIA CLAW — SkillRouter (LLM-based router)
//  src/skills/SkillRouter.ts
// ============================================================

import { SkillMeta, ILlmProvider } from '../types';

/**
 * Usa um LLM "barato" para decidir qual skill usar (ou null).
 * Implementa o "Passo Zero" antes do AgentLoop principal.
 */
export class SkillRouter {
    constructor(private readonly provider: ILlmProvider) { }

    /**
     * Dado o input do usuário e as skills disponíveis, retorna o nome da skill
     * mais adequada, ou null para resposta casual.
     */
    public async route(
        userInput: string,
        availableSkills: SkillMeta[]
    ): Promise<string | null> {
        if (availableSkills.length === 0) {
            return null;
        }

        const skillList = availableSkills
            .map((s) => `- "${s.name}": ${s.description}`)
            .join('\n');

        const systemPrompt = `Você é um roteador de habilidades para o assistente LIA CLAW.
Sua ÚNICA função é analisar a intenção do usuário e devolver um JSON específico.

Skills disponíveis:
${skillList}

RESPOSTA OBRIGATÓRIA: Responda SOMENTE com o seguinte JSON, sem texto adicional:
{"skillName": "nome_da_skill"}

Se a mensagem do usuário não corresponder a nenhuma skill, responda:
{"skillName": null}

NÃO adicione explicações. APENAS o JSON.`;

        try {
            const response = await this.provider.chat(
                [{ role: 'user', content: userInput }],
                systemPrompt
            );

            // Tenta parsear a resposta JSON
            const text = response.content.trim();

            // Remove possíveis blocos ```json ... ```
            const clean = text.replace(/```json?\s*/gi, '').replace(/```/g, '').trim();

            const parsed = JSON.parse(clean) as { skillName: string | null };

            if (parsed.skillName === null || parsed.skillName === 'null') {
                console.log('[🔀 Router] Nenhuma skill identificada — modo casual.');
                return null;
            }

            // Valida que a skill existe
            const exists = availableSkills.some((s) => s.name === parsed.skillName);
            if (!exists) {
                console.warn(`[🔀 Router] Skill "${parsed.skillName}" não encontrada. Modo casual.`);
                return null;
            }

            console.log(`[🔀 Router] Skill selecionada: ${parsed.skillName}`);
            return parsed.skillName;
        } catch (error) {
            // RF-02: Falha no parse = fallback casual
            console.warn('[🔀 Router] Falha ao parsear resposta do router — modo casual.');
            return null;
        }
    }
}
