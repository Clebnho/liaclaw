import { getAgenciesWithResources, getAllResources } from './actions'
import AgencyManagement from './AgencyManagement'

export default async function AdminAgenciesPage() {
    const agencies = await getAgenciesWithResources()
    const resources = await getAllResources()

    return (
        <div className="container mx-auto py-10">
            <AgencyManagement agencies={agencies} resources={resources} />
        </div>
    )
}
