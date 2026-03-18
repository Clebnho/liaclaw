import { prisma } from './src/lib/prisma';

async function main() {
    const channels = await prisma.channel.findMany();
    console.log(JSON.stringify(channels, null, 2));
}

main().catch(console.error);
