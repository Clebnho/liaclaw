// ============================================================
//  LIA CLAW — DateTimeTool
//  src/tools/DateTimeTool.ts
// ============================================================

import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';

/**
 * Ferramenta para obter data e hora atuais.
 */
export class DateTimeTool extends BaseTool {
    public readonly name = 'data_hora_atual';
    public readonly description =
        'Retorna a data e hora atual do sistema. Use quando o usuário perguntar que horas são ou qual é a data.';
    public readonly parametersSchema = {
        formato: {
            type: 'string',
            description: 'Formato desejado: "completo", "data", "hora" (padrão: completo)',
            required: false,
        },
    };

    public async execute(args: Record<string, unknown>, _context?: any): Promise<ToolResult> {
        const formato = (args.formato as string) || 'completo';
        const now = new Date();

        const opcoes: Intl.DateTimeFormatOptions = {
            timeZone: 'America/Sao_Paulo',
            hour12: false,
        };

        let resultado: string;
        switch (formato) {
            case 'data':
                resultado = now.toLocaleDateString('pt-BR', { ...opcoes, day: '2-digit', month: '2-digit', year: 'numeric' });
                break;
            case 'hora':
                resultado = now.toLocaleTimeString('pt-BR', { ...opcoes, hour: '2-digit', minute: '2-digit', second: '2-digit' });
                break;
            default:
                resultado = now.toLocaleString('pt-BR', {
                    ...opcoes,
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                });
        }

        return { output: `🕐 ${resultado} (Horário de Brasília)` };
    }
}
