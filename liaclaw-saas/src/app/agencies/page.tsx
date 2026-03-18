import Link from 'next/link';
import { getAgenciesWithResources } from '../admin/agencies/actions';
import AgencyList from './AgencyList';
import { Plus } from 'lucide-react';

export default async function AgenciesPage() {
    const agencies = await getAgenciesWithResources();

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-4xl font-black tracking-tighter mb-2">
                        Gestão de <span className="gradient-text">Agências</span>
                    </h2>
                    <p className="text-muted-foreground font-medium">Controle total do ecossistema: limites, créditos e permissões globais.</p>
                </div>
            </div>

            <AgencyList initialAgencies={agencies} />
        </div>
    );
}

