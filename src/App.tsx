import { useCallback, useEffect, useState } from 'react';
import type {
  ActiveView,
  CrowdId,
  DailyBatchResponse,
  GameState,
  PlayerStats,
  RoundResult,
} from '../shared/types.ts';
import { CROWD_ORDER } from './constants/crowds.ts';
import { Header } from './components/Header.tsx';
import { TitleView } from './components/TitleView.tsx';
import { GameView } from './components/GameView.tsx';
import { ResultView } from './components/ResultView.tsx';
import { CrowdInfoView, HowToPlayView, StatsView, type CrowdSummaryItem } from './components/SecondaryViews.tsx';
import { buildPattern } from './utils/format.ts';
import { playCorrectSound, playFinishSound, playMissSound, playStartSound } from './utils/sound.ts';
import {
  clearStats,
  loadSoundPreference,
  loadStats,
  saveGameResult,
  saveSoundPreference,
} from './utils/storage.ts';

function parseChallengeParams(): { crowd: CrowdId; score: number; day?: string } | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawCrowd = params.get('crowd')?.toLowerCase().trim() as CrowdId | undefined;
    const rawScore = Number(params.get('score'));
    const rawDay = params.get('day') ?? undefined;
    if (
      rawCrowd &&
      CROWD_ORDER.includes(rawCrowd) &&
      Number.isInteger(rawScore) &&
      rawScore >= 0 &&
      rawScore <= 10
    ) {
      return { crowd: rawCrowd, score: rawScore, day: rawDay };
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [challenge] = useState(() => parseChallengeParams());
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [selectedCrowd, setSelectedCrowd] = useState<CrowdId>(challenge?.crowd ?? 'afrobeats');
  const [batch, setBatch] = useState<DailyBatchResponse | null>(null);
  const [loadingBatch, setLoadingBatch] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [crowdSummaries, setCrowdSummaries] = useState<CrowdSummaryItem[]>([]);
  const [mindcaseConfigured, setMindcaseConfigured] = useState<boolean>(false);
  const [summaryDate, setSummaryDate] = useState<string>(() => new Date().toISOString().slice(0, 10));

  const [roundIndex, setRoundIndex] = useState<number>(0);
  const [pickedSide, setPickedSide] = useState<'left' | 'right' | null>(null);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreakThisGame, setBestStreakThisGame] = useState<number>(0);

  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundPreference());

  const fetchDaily = useCallback(async (crowd: CrowdId): Promise<DailyBatchResponse | null> => {
    setLoadingBatch(true);
    setFetchError(null);
    try {
      const response = await fetch(`/api/daily?crowd=${encodeURIComponent(crowd)}`);
      if (!response.ok) {
        throw new Error('Could not load daily matchups.');
      }
      const data = (await response.json()) as DailyBatchResponse;
      setBatch(data);
      setSummaryDate(data.date);
      setMindcaseConfigured(data.mindcaseConfigured);
      return data;
    } catch {
      setFetchError('Could not load today’s posts. Please try again in a moment.');
      return null;
    } finally {
      setLoadingBatch(false);
    }
  }, []);

  const fetchCrowds = useCallback(async () => {
    try {
      const response = await fetch('/api/crowds');
      if (!response.ok) return;
      const data = (await response.json()) as {
        date: string;
        mindcaseConfigured: boolean;
        crowds: CrowdSummaryItem[];
      };
      setSummaryDate(data.date);
      setMindcaseConfigured(data.mindcaseConfigured);
      if (Array.isArray(data.crowds)) {
        setCrowdSummaries(data.crowds);
      }
    } catch {
      // Non-fatal; daily endpoint still provides active crowd metadata.
    }
  }, []);

  useEffect(() => {
    fetchDaily(selectedCrowd);
  }, [selectedCrowd, fetchDaily]);

  useEffect(() => {
    fetchCrowds();
  }, [fetchCrowds]);

  const startFreshGame = useCallback(
    async (crowdToPlay: CrowdId) => {
      let activeBatch = batch;
      if (!activeBatch || activeBatch.crowd !== crowdToPlay) {
        activeBatch = await fetchDaily(crowdToPlay);
      }
      if (!activeBatch || activeBatch.matchups.length === 0) {
        return;
      }
      setSelectedCrowd(crowdToPlay);
      setRoundIndex(0);
      setPickedSide(null);
      setResults([]);
      setScore(0);
      setStreak(0);
      setBestStreakThisGame(0);
      setActiveView('home');
      setGameState('PLAYING');
      window.mindcase?.start?.();
      playStartSound(soundEnabled);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [batch, fetchDaily, soundEnabled]
  );

  const handlePick = useCallback(
    (side: 'left' | 'right') => {
      if (!batch || pickedSide !== null) return;
      const matchup = batch.matchups[roundIndex];
      if (!matchup) return;

      const winnerSide: 'left' | 'right' = matchup.left.likes >= matchup.right.likes ? 'left' : 'right';
      const isCorrect = side === winnerSide;

      setPickedSide(side);
      setResults((prev) => [
        ...prev,
        {
          round: matchup.round,
          left: matchup.left,
          right: matchup.right,
          pickedSide: side,
          winnerSide,
          isCorrect,
        },
      ]);

      if (isCorrect) {
        setScore((s) => s + 1);
        setStreak((st) => {
          const next = st + 1;
          setBestStreakThisGame((best) => Math.max(best, next));
          return next;
        });
        playCorrectSound(soundEnabled);
      } else {
        setStreak(0);
        playMissSound(soundEnabled);
      }
    },
    [batch, pickedSide, roundIndex, soundEnabled]
  );

  const handleNext = useCallback(() => {
    if (!batch) return;
    if (roundIndex + 1 < batch.matchups.length) {
      setRoundIndex((i) => i + 1);
      setPickedSide(null);
      return;
    }

    const finalScore = results.filter((r) => r.isCorrect).length;
    const totalRounds = results.length;
    const pattern = buildPattern(results);

    setStats((prev) =>
      saveGameResult(prev, {
        crowd: batch.crowd,
        date: batch.date,
        score: finalScore,
        totalRounds,
        bestStreak: bestStreakThisGame,
        pattern,
      })
    );
    playFinishSound(soundEnabled, finalScore >= Math.ceil(totalRounds * 0.7));
    window.mindcase?.finish?.();
    setGameState('GAME_OVER');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [batch, roundIndex, results, bestStreakThisGame, soundEnabled]);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveSoundPreference(next);
      return next;
    });
  };

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    if (view === 'home' && gameState === 'PLAYING') {
      // Keep active round in progress when tapping Play in header.
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrimaryHeaderAction = () => {
    startFreshGame(selectedCrowd);
  };

  const currentMatchup = batch?.matchups[roundIndex] ?? null;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header
        activeView={activeView}
        gameState={gameState}
        onNavigate={handleNavigate}
        onPrimaryAction={handlePrimaryHeaderAction}
      />

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-5 py-10 md:px-8 md:py-14">
        {fetchError && activeView === 'home' && (
          <div
            role="alert"
            className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-miss/30 bg-miss-soft px-5 py-4 text-sm text-miss"
          >
            <span>{fetchError}</span>
            <button
              type="button"
              onClick={() => fetchDaily(selectedCrowd)}
              className="font-semibold underline underline-offset-4 whitespace-nowrap"
            >
              Retry
            </button>
          </div>
        )}

        {activeView === 'home' && gameState === 'TITLE_MENU' && (
          <TitleView
            selectedCrowd={selectedCrowd}
            todayDate={batch?.date ?? summaryDate}
            poolSize={batch?.poolSize ?? (selectedCrowd === 'afrobeats' ? 50 : 24)}
            dataSource={batch?.source ?? 'sample'}
            notice={batch?.notice}
            isLoading={loadingBatch}
            stats={stats}
            challenge={challenge}
            onSelectCrowd={(crowd) => setSelectedCrowd(crowd)}
            onStart={() => startFreshGame(selectedCrowd)}
          />
        )}

        {activeView === 'home' && gameState === 'PLAYING' && batch && currentMatchup && (
          <GameView
            crowd={batch.crowd}
            matchup={currentMatchup}
            totalRounds={batch.matchups.length}
            score={score}
            streak={streak}
            results={results}
            pickedSide={pickedSide}
            soundEnabled={soundEnabled}
            onPick={handlePick}
            onNext={handleNext}
            onQuit={() => setGameState('TITLE_MENU')}
            onToggleSound={handleToggleSound}
          />
        )}

        {activeView === 'home' && gameState === 'GAME_OVER' && batch && (
          <ResultView
            crowd={batch.crowd}
            date={batch.date}
            source={batch.source}
            results={results}
            bestStreakThisGame={bestStreakThisGame}
            stats={stats}
            onPlayAgain={() => startFreshGame(batch.crowd)}
            onSwitchCrowd={(next) => startFreshGame(next)}
          />
        )}

        {activeView === 'crowd' && (
          <CrowdInfoView
            date={summaryDate}
            mindcaseConfigured={mindcaseConfigured}
            crowds={
              crowdSummaries.length > 0
                ? crowdSummaries
                : CROWD_ORDER.map((id) => ({
                    id,
                    label: id.charAt(0).toUpperCase() + id.slice(1),
                    shortDesc: 'Daily 10-round matchup deck fetched once per day UTC.',
                    queryHint: '',
                    poolSize: id === 'afrobeats' ? 50 : 24,
                    source: 'sample' as const,
                  }))
            }
            onPlayCrowd={(crowd) => startFreshGame(crowd)}
          />
        )}

        {activeView === 'rules' && (
          <HowToPlayView onStart={() => startFreshGame(selectedCrowd)} />
        )}

        {activeView === 'stats' && (
          <StatsView
            stats={stats}
            onResetStats={() => setStats(clearStats())}
            onPlay={() => startFreshGame(selectedCrowd)}
          />
        )}
      </main>

      <nav
        aria-label="Mobile navigation"
        className="sticky bottom-0 z-20 flex items-center justify-around border-t border-hairline bg-canvas/95 py-2.5 backdrop-blur-sm md:hidden"
      >
        {(
          [
            { id: 'home', label: 'Play' },
            { id: 'crowd', label: 'Crowds' },
            { id: 'rules', label: 'Rules' },
            { id: 'stats', label: 'Stats' },
          ] as { id: ActiveView; label: string }[]
        ).map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                isActive ? 'text-accent' : 'text-ink-muted'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <footer className="border-t border-hairline">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-ink-muted md:px-8">
          <p>Which One Blew Up? · One daily batch per crowd, no login required.</p>
          <a
            href="https://mindcase.co/break-the-feed"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink hover:underline"
          >
            Built for Mindcase Break the Feed
          </a>
        </div>
      </footer>
    </div>
  );
}
