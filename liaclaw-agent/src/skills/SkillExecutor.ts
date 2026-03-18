// ============================================================
//  LIA CLAW — SkillExecutor
//  src/skills/SkillExecutor.ts
// ============================================================

import { SkillLoader } from './SkillLoader';
import { SkillRouter } from './SkillRouter';
import { ILlmProvider, SkillMeta } from '../types';

export interface SkillExecutionResult {
    skillUsed: string | null;
    skillContent: string | null;
    availableSkills: SkillMeta[];
}

/**
 * Coordena o fluxo completo do sistema de skills:
 * SkillLoader → SkillRouter → SkillContent
 */
export class SkillExecutor {
    private readonly loader: SkillLoader;
    private readonly router: SkillRouter;

    constructor(provider: ILlmProvider) {
        this.loader = new SkillLoader();
        this.router = new SkillRouter(provider);
    }

    /**
     * Executa o pipeline de skills para o input do usuário.
     * 1. Carrega todas as skills (hot-reload)
     * 2. Roteia via LLM para identificar a skill
     * 3. Carrega o conteúdo completo da skill selecionada
     */
    public async execute(userInput: string, agencySkills?: any[]): Promise<SkillExecutionResult> {
        // Passo 1: Hot-reload das skills locais
        let availableSkills = this.loader.loadAll();

        // Passo 1.1: Adiciona skills do banco (AgencySkills)
        if (agencySkills && agencySkills.length > 0) {
            agencySkills.forEach(as => {
                const skillMeta = {
                    name: as.skill.name,
                    description: as.skill.description,
                    fullContent: as.activeVersion?.prompt, // Versão específica do banco
                    folderPath: '' // Não vem de pasta
                };
                
                // Sobrescreve local se tiver o mesmo nome
                const idx = availableSkills.findIndex(s => s.name === skillMeta.name);
                if (idx !== -1) {
                    availableSkills[idx] = skillMeta;
                } else {
                    availableSkills.push(skillMeta as any);
                }
            });
        }

        if (availableSkills.length === 0) {
            return { skillUsed: null, skillContent: null, availableSkills };
        }

        // Passo 2: Roteamento LLM
        const skillName = await this.router.route(userInput, availableSkills);

        if (!skillName) {
            return { skillUsed: null, skillContent: null, availableSkills };
        }

        // Passo 3: Carrega conteúdo completo da skill
        // Se a skill veio do banco, o conteúdo já está no meta
        const selectedSkill = availableSkills.find(s => s.name === skillName);
        let skillContent: string | null | undefined = selectedSkill?.fullContent;

        if (!skillContent) {
            skillContent = this.loader.loadFullContent(skillName);
        }

        if (!skillContent) {
            console.warn(`[⚡ Executor] Não foi possível carregar conteúdo da skill: ${skillName}`);
            return { skillUsed: null, skillContent: null, availableSkills };
        }

        console.log(
            `[⚡ Executor] Skill "${skillName}" carregada — ${skillContent.length} chars`
        );

        return { skillUsed: skillName, skillContent, availableSkills };
    }
}
