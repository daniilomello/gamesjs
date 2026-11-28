import { formatChips, HAND_CATEGORIES } from '@app/helpers/poker-cards';
import { useGameStats } from '@app/hooks/use-game-stats';
import { pokerStats } from '@app/stats/poker';
import { StatsPanel } from '@views/components/StatsPanel';

function signed(value: number | null) {
  if (value === null) return '—';
  if (value === 0) return '0';
  return `${value > 0 ? '+' : '−'}${formatChips(Math.abs(value))}`;
}

function balanceColor(value: number) {
  if (value > 0) return 'text-green-400';
  if (value < 0) return 'text-red-400';
  return undefined;
}

export function PokerStats() {
  const { hands, tournament, cash } = useGameStats(pokerStats);

  if (hands.played === 0 && cash.sessions === 0) return null;

  return (
    <StatsPanel
      className="mx-auto mt-8 max-w-3xl"
      title="Suas estatísticas"
      resetLabel="Zerar"
      confirmReset="Zerar todas as estatísticas do poker?"
      onReset={pokerStats.reset}
      items={[
        {
          label: 'Saldo no cash',
          value: (
            <span className={balanceColor(cash.balance)}>
              {signed(cash.balance)}
            </span>
          ),
        },
        { label: 'Sessões de cash', value: cash.sessions },
        {
          label: 'Torneios ganhos',
          value: `${tournament.wins} de ${tournament.played}`,
        },
        {
          label: 'Melhor colocação',
          value: tournament.bestPlace ? `${tournament.bestPlace}º` : '—',
        },
        { label: 'Mãos ganhas', value: `${hands.won} de ${hands.played}` },
        { label: 'Maior pote', value: formatChips(hands.biggestPot) },
      ]}
      footer={
        <>
          Melhor jogo:{' '}
          {hands.bestHand === null ? '—' : HAND_CATEGORIES[hands.bestHand]}
          {' · '}melhor sessão {signed(cash.bestSession)}
          {' · '}pior sessão {signed(cash.worstSession)}
        </>
      }
    />
  );
}
