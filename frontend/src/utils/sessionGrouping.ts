import type { Attack } from "@/types/sentinelscope";

export interface GroupedSession {
    sourceId: string;
    attacks: Attack[];
}

export function groupAttacksIntoSessions(attacks: Attack[]): GroupedSession[] {
    const grouped = attacks.reduce((acc, attack) => {
        const sourceId = attack.sourceIpAnon || "Unknown";
        if (!acc[sourceId]) acc[sourceId] = [];
        acc[sourceId].push(attack);
        return acc;
    }, {} as Record<string, Attack[]>);

    return Object.entries(grouped).map(([sourceId, group]) => {
        return {
            sourceId,
            attacks: group.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
        };
    });
}
