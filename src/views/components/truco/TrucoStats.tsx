import { TRUCO_VARIANT_LIST } from '@app/helpers/truco-variants';
import { useGameStats } from '@app/hooks/use-game-stats';
import { MatchRecord, winRate } from '@app/stats/record';
import { trucoStats } from '@app/stats/truco';
import { StatsPanel } from '@views/components/StatsPanel';

function score(record: MatchRecord) {
  return `${record.wins}V ${record.losses}D`;
}

export function TrucoStats() {
  const { matches, byVariant, byFormat, hands } = useGameStats(trucoStats);

  if (matches.played === 0 && hands.played === 0) return null;

  const rate = winRate(matches);

  return (
    <StatsPanel
      className="mx-auto mt-8 max-w-3xl"
      title="Suas estatísticas"
      resetLabel="Zerar"
      confirmReset="Zerar todas as estatísticas do truco?"
      onReset={trucoStats.reset}
      items={[
        { label: 'Partidas', value: matches.played },
        { label: 'Vitórias', value: matches.wins },
        { label: 'Derrotas', value: matches.losses },
        { label: 'Aproveitamento', value: rate === null ? '—' : `${rate}%` },
        {
          label: 'Sequência',
          value: `${matches.streak} (melhor ${matches.bestStreak})`,
        },
        { label: 'Mãos ganhas', value: `${hands.won} de ${hands.played}` },
      ]}
      footer={
        <>
          {TRUCO_VARIANT_LIST.map(
            (variant) => `${variant.name} ${score(byVariant[variant.id])}`,
          ).join(' · ')}
          {' · '}Duplas {score(byFormat.duplas)} · Mano a mano{' '}
          {score(byFormat.manoAMano)} · Maior mão {hands.biggestWin} pts
        </>
      }
    />
  );
}
