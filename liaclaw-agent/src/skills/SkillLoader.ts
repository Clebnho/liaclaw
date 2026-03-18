// ============================================================
//  LIA CLAW — SkillLoader (Hot-Reload via FS)
//  src/skills/SkillLoader.ts
// ============================================================

import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import { SkillMeta } from '../types';

/**
 * Responsável por carregar todas as skills da pasta .agents/skills.
 * Leitura síncrona do FS — hot-reload a cada requisição.
 */
export class SkillLoader {
    private readonly skillsDir: string;

    constructor() {
        this.skillsDir = path.resolve(process.cwd(), '.agents', 'skills');
    }

    /**
     * Carrega todas as skills disponíveis.
     * Retorna array de metadados (nome + descrição) para o Router.
     */
    public loadAll(): SkillMeta[] {
        if (!fs.existsSync(this.skillsDir)) {
            console.warn(`[📚 Skills] Pasta não encontrada: ${this.skillsDir}`);
            fs.mkdirSync(this.skillsDir, { recursive: true });
            console.log(`[📚 Skills] Pasta criada: ${this.skillsDir}`);
            return [];
        }

        const entries = fs.readdirSync(this.skillsDir, { withFileTypes: true });
        const skills: SkillMeta[] = [];
        const seenNames = new Set<string>();

        for (const entry of entries) {
            if (!entry.isDirectory()) continue;

            const skillPath = path.join(this.skillsDir, entry.name, 'SKILL.md');

            // EC-02: Pula pasta sem SKILL.md
            if (!fs.existsSync(skillPath)) {
                console.warn(`[📚 Skills] SKILL.md ausente em: ${entry.name} — ignorado.`);
                continue;
            }

            const meta = this.parseSkillMeta(skillPath, entry.name);
            if (!meta) continue;

            // EC-01: Duplicata — última substitui
            if (seenNames.has(meta.name)) {
                console.warn(`[📚 Skills] Skill duplicada "${meta.name}" — sobrescrevendo.`);
            }
            seenNames.add(meta.name);
            skills.push(meta);
        }

        console.log(`[📚 Skills] Carregadas: ${skills.length} skill(s)`);
        return skills;
    }

    /**
     * Carrega o conteúdo completo de uma skill específica para injeção no AgentLoop.
     */
    public loadFullContent(skillName: string): string | null {
        // Busca a pasta correspondente
        if (!fs.existsSync(this.skillsDir)) return null;

        const entries = fs.readdirSync(this.skillsDir, { withFileTypes: true });

        for (const entry of entries) {
            if (!entry.isDirectory()) continue;

            const skillPath = path.join(this.skillsDir, entry.name, 'SKILL.md');
            if (!fs.existsSync(skillPath)) continue;

            const meta = this.parseSkillMeta(skillPath, entry.name);
            if (meta?.name === skillName) {
                return fs.readFileSync(skillPath, 'utf-8');
            }
        }

        return null;
    }

    /**
     * Faz o parse do frontmatter YAML do SKILL.md.
     */
    private parseSkillMeta(skillPath: string, folderName: string): SkillMeta | null {
        try {
            const content = fs.readFileSync(skillPath, 'utf-8');

            // EC-03: Valida presença do frontmatter
            const match = content.match(/^---\s*\n([\s\S]*?)\n---/);
            if (!match) {
                console.warn(`[📚 Skills] Frontmatter ausente em: ${folderName}/SKILL.md — ignorado.`);
                return null;
            }

            const frontmatter = yaml.load(match[1]) as Record<string, unknown>;

            if (!frontmatter?.name || typeof frontmatter.name !== 'string') {
                console.warn(`[📚 Skills] Campo "name" ausente em: ${folderName}/SKILL.md — ignorado.`);
                return null;
            }

            return {
                name: frontmatter.name as string,
                description: (frontmatter.description as string) || 'Sem descrição.',
                triggers: (frontmatter.triggers as string[]) || [],
                folderPath: path.dirname(skillPath),
            };
        } catch (error) {
            console.error(`[📚 Skills] Erro ao parsear ${folderName}/SKILL.md:`, error);
            return null;
        }
    }
}
