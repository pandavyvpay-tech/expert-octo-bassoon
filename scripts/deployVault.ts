import { toNano, Address } from '@ton/core';
import { Vault } from '../wrappers/Vault'; // появится автоматически после `npx blueprint build`
import { NetworkProvider } from '@ton/blueprint';

// ── Владелец (owner) Vault ──────────────────────────────────────────
//
// Вариант А (по умолчанию, самый простой): оставьте null.
// Тогда владельцем автоматически станет ТОТ КОШЕЛЁК, которым вы
// подпишете эту транзакцию деплоя (тот, что подключите по TonConnect
// прямо во время выполнения `npx blueprint run deploy`). Ничего
// копировать вручную не нужно.
//
// Вариант Б: если хотите, чтобы владельцем был ДРУГОЙ адрес (не тот,
// с которого деплоите) — впишите его сюда в кавычках, например:
// const OWNER_OVERRIDE: string | null = 'EQAbc123...';
//
const OWNER_OVERRIDE: string | null = null;
// ─────────────────────────────────────────────────────────────────

export async function run(provider: NetworkProvider) {
    const ownerAddress = OWNER_OVERRIDE
        ? Address.parse(OWNER_OVERRIDE)
        : provider.sender().address!;

    const vault = provider.open(await Vault.fromInit(ownerAddress));

    await vault.send(
        provider.sender(),
        { value: toNano('0.05') },
        { $$type: 'Deploy', queryId: 0n },
    );

    await provider.waitForDeploy(vault.address);

    console.log('✅ Vault задеплоен по адресу:', vault.address.toString());
    console.log('👑 Владелец (owner):', ownerAddress.toString());
    console.log('Сохраните адрес Vault — он понадобится в панели управления.');
}
