import { VARIANT_LIST, VARIANT_NAMES } from '@app/helpers/solitaire-cards';
import { useGameStats } from '@app/hooks/use-game-stats';
import { winRate } from '@app/stats/record';
import { solitaireStats } from '@app/stats/solitaire';
import { formatTime } from '@app/utils/formatTime';
import { StatsPanel } from '@views/components/StatsPanel';

function bestOf(values: (number | null)[], pick: 'min' | 'max') {
  const known = values.filter((value): value is number => value !== null);
  if (known.length === 0) return null;
  return pick === 'min' ? Math.min(...known) : Math.max(...known);
}

export function SolitaireStats() {
  const { games, byVariant } = useGameStats(solitaireStats);

  if (games.played === 0) return null;

  const variants = VARIANT_LIST.map((id) => byVariant[id]);
  const rate = winRate(games);
  const bestTime = bestOf(
    variants.map((variant) => variant.bestTime),
    'min',
  );
  const bestScore = bestOf(
    variants.map((variant) => variant.bestScore),
    'max',
  );
  const played = VARIANT_LIST.filter((id) => byVariant[id].played > 0);

  return (
    <StatsPanel
      className="mx-auto mt-8 max-w-3xl"
      title="Suas estatísticas"
      resetLabel="Zerar"
      confirmReset="Zerar todas as estatísticas da paciência?"
      onReset={solitaireStats.reset}
      items={[
        { label: 'Partidas', value: games.played },
        { label: 'Vitórias', value: games.wins },
        { label: 'Aproveitamento', value: rate === null ? '—' : `${rate}%` },
        {
          label: 'Sequência',
          value: `${games.streak} (melhor ${games.bestStreak})`,
        },
        {
          label: 'Melhor tempo',
          value: bestTime === null ? '—' : formatTime(bestTime),
        },
        { label: 'Melhor placar', value: bestScore ?? '—' },
      ]}
      footer={played
        .map((id) => {
          const variant = byVariant[id];
          const time =
            variant.bestTime === null
              ? ''
              : `, melhor ${formatTime(variant.bestTime)}`;
          return `${VARIANT_NAMES[id]}: ${variant.wins}V ${variant.losses}D${time}`;
        })
        .join(' · ')}
    />
  );
}
