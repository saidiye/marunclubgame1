import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CharacterCustomizer } from './components/CharacterCustomizer';
import { ClubRoomCanvas } from './components/ClubRoomCanvas';
import { LeaderboardPanel } from './components/LeaderboardPanel';
import { LoginScreen } from './components/LoginScreen';
import { MeetingsPanel } from './components/MeetingsPanel';
import { NewsTicker } from './components/NewsTicker';
import { ResultModal } from './components/ResultModal';
import { RoomEditBar } from './components/RoomEditBar';
import { ShopView } from './components/ShopView';
import { TasksPanel } from './components/TasksPanel';
import { TopHud } from './components/TopHud';
import { WeekTransitionOverlay } from './components/WeekTransitionOverlay';
import { YearEndModal } from './components/YearEndModal';
import { DEFAULT_CHARACTER_APPEARANCE } from './data/characterOptions';
import { DEFAULT_CLUB_IDENTITY, PRESIDENT_QUOTES } from './data/clubConfig';
import { getShopItemById } from './data/shopItems';
import { getWeekInfo, isExamWeek } from './game/calendar';
import { advanceWeek, boostClubMorale, createInitialGameState } from './game/engine';
import {
  moveRoomFurniture,
  placeInventoryItem,
  purchaseShopItem,
  storeRoomFurniture,
} from './game/shopLogic';
import {
  completeSecretariatTask,
  getPendingBadges,
  hostClubEvent,
  resolveMeetingDecision,
  respondToProposal,
} from './game/stage4Logic';
import { AuthOutcome, storageService } from './services/storageService';
import {
  ActionResultPayload,
  ActiveSpeechBubble,
  AppScreen,
  CharacterAppearance,
  FloatingTextItem,
  GameState,
  GridCoord,
  InventoryEntry,
  NavTabId,
  ResourceDelta,
  ShopItemId,
  UserProfile,
} from './types/game';
import { soundFX } from './utils/sound';

interface PendingRegistration {
  usernameKey: string;
  displayName: string;
  pin: string;
}

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>(() => (shouldAutostart() ? 'room' : 'login'));
  const [pendingUser, setPendingUser] = useState<PendingRegistration | null>(null);
  const [activeProfile, setActiveProfile] = useState<UserProfile | null>(() => {
    if (!shouldAutostart()) return null;
    const now = new Date().toISOString();
    return {
      usernameKey: 'demo',
      displayName: 'Demo',
      pin: '0000',
      appearance: { ...DEFAULT_CHARACTER_APPEARANCE },
      gameState: createInitialGameState(),
      createdAt: now,
      updatedAt: now,
    };
  });

  const [game, setGame] = useState<GameState>(() =>
    activeProfile ? activeProfile.gameState : createInitialGameState()
  );
  const [activeView, setActiveView] = useState<NavTabId>('room');
  const [editMode, setEditMode] = useState<boolean>(false);
  const [selectedInventoryId, setSelectedInventoryId] = useState<string | null>(null);
  const [movingInstanceId, setMovingInstanceId] = useState<string | null>(null);
  const [lastPlacedEvent, setLastPlacedEvent] = useState<{
    instanceId: string;
    coord: GridCoord;
    ts: number;
  } | null>(null);
  const [recentlyPurchased, setRecentlyPurchased] = useState<{
    entry: InventoryEntry;
    name: string;
  } | null>(null);

  const [tasksStatusBanner, setTasksStatusBanner] = useState<string | null>(null);
  const [resultModal, setResultModal] = useState<ActionResultPayload | null>(null);

  const [lastDeltas, setLastDeltas] = useState<ResourceDelta>({});
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => soundFX.isEnabled());
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [speechBubble, setSpeechBubble] = useState<ActiveSpeechBubble | null>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingTextItem[]>([]);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);

  const quoteIndexRef = useRef<Record<string, number>>({});
  const bubbleTimerRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const cloudSyncTimerRef = useRef<number | null>(null);
  const floatIdRef = useRef(0);

  const weekInfo = useMemo(() => getWeekInfo(game.week), [game.week]);
  const pendingBadges = useMemo(() => getPendingBadges(game), [game]);

  // Mirror state machine to document.body.dataset.state
  useEffect(() => {
    if (screen === 'login') {
      document.body.dataset.state = 'title';
    } else if (screen === 'customize') {
      document.body.dataset.state = 'customizing';
    } else {
      document.body.dataset.state = game.phase === 'year_end' ? 'gameover' : 'playing';
    }
  }, [screen, game.phase]);

  // Auto-persist locally & silently sync to Firestore `players` after every meaningful club action
  useEffect(() => {
    if (screen === 'room' && activeProfile && activeProfile.usernameKey !== 'demo') {
      storageService.updateGameState(activeProfile.usernameKey, game);
      if (cloudSyncTimerRef.current) {
        window.clearTimeout(cloudSyncTimerRef.current);
      }
      const snapshotProfile: UserProfile = {
        ...activeProfile,
        gameState: game,
        updatedAt: new Date().toISOString(),
      };
      cloudSyncTimerRef.current = window.setTimeout(() => {
        void storageService.syncProfileToCloud(snapshotProfile);
      }, 350);
    }
  }, [screen, activeProfile, game]);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      if (cloudSyncTimerRef.current) window.clearTimeout(cloudSyncTimerRef.current);
    };
  }, []);

  const spawnFloatingTexts = useCallback((items: Array<{ text: string; color: string }>) => {
    if (items.length === 0) return;
    const created: FloatingTextItem[] = items.map((item, idx) => {
      floatIdRef.current += 1;
      const spreadX = 36 + ((idx * 18) % 36);
      const spreadY = 44 - idx * 6;
      return {
        id: `ft_${floatIdRef.current}`,
        text: item.text,
        color: item.color,
        xPercent: spreadX,
        yPercent: spreadY,
      };
    });

    setFloatingTexts((prev) => [...prev, ...created]);
    const ids = new Set(created.map((c) => c.id));
    window.setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 1600);
  }, []);

  const showBubble = useCallback(
    (speaker: string, text: string, xPercent: number, yPercent: number) => {
      if (bubbleTimerRef.current) {
        window.clearTimeout(bubbleTimerRef.current);
      }
      setSpeechBubble({
        id: `bubble_${Date.now()}`,
        speaker,
        text,
        xPercent,
        yPercent,
      });
      bubbleTimerRef.current = window.setTimeout(() => {
        setSpeechBubble(null);
      }, 4800);
    },
    []
  );

  const nextQuoteFor = useCallback((key: string, quotes: string[]): string => {
    const idx = quoteIndexRef.current[key] ?? 0;
    quoteIndexRef.current[key] = (idx + 1) % quotes.length;
    return quotes[idx];
  }, []);

  const resetRoomUIState = useCallback(() => {
    setActiveView('room');
    setEditMode(false);
    setSelectedInventoryId(null);
    setMovingInstanceId(null);
    setRecentlyPurchased(null);
    setTasksStatusBanner(null);
    setResultModal(null);
    setLastDeltas({});
    setSpeechBubble(null);
    setFloatingTexts([]);
  }, []);

  const handleAuthResolved = useCallback(
    (outcome: Extract<AuthOutcome, { status: 'existing' | 'new' }>) => {
      if (outcome.status === 'existing') {
        setActiveProfile(outcome.profile);
        setGame(outcome.profile.gameState);
        resetRoomUIState();
        setScreen('room');
        return;
      }

      setPendingUser({
        usernameKey: outcome.usernameKey,
        displayName: outcome.displayName,
        pin: outcome.pin,
      });
      setScreen('customize');
    },
    [resetRoomUIState]
  );

  const handleCustomizationComplete = useCallback(
    (appearance: CharacterAppearance) => {
      if (!pendingUser) return;
      const created = storageService.createAndSaveProfile(
        pendingUser.displayName,
        pendingUser.pin,
        appearance
      );
      setActiveProfile(created);
      setGame(created.gameState);
      setPendingUser(null);
      resetRoomUIState();
      setScreen('room');
    },
    [pendingUser, resetRoomUIState]
  );

  const handleLogout = useCallback(() => {
    soundFX.playClick();
    if (activeProfile && activeProfile.usernameKey !== 'demo') {
      storageService.updateGameState(activeProfile.usernameKey, game);
      void storageService.syncProfileToCloud({
        ...activeProfile,
        gameState: game,
        updatedAt: new Date().toISOString(),
      });
    }
    resetRoomUIState();
    setActiveProfile(null);
    setPendingUser(null);
    setScreen('login');
  }, [activeProfile, game, resetRoomUIState]);

  const handleInspectFurniture = useCallback(
    (instanceId: string, xPercent: number, yPercent: number) => {
      const item = game.furniture.find((f) => f.instanceId === instanceId);
      if (!item) return;
      soundFX.playBubble();
      const quote = nextQuoteFor(item.id, item.quotes);
      showBubble(item.name, quote, xPercent, yPercent);
    },
    [game.furniture, nextQuoteFor, showBubble]
  );

  const handleInspectPresident = useCallback(
    (xPercent: number, yPercent: number) => {
      const quote = nextQuoteFor('president', PRESIDENT_QUOTES);
      const morale = boostClubMorale(game);
      if (morale.didBoost) {
        soundFX.playBoost();
        setGame(morale.nextState);
        spawnFloatingTexts([
          { text: `+${morale.deltas.score} Skor`, color: '#F2B705' },
          { text: `+${morale.deltas.reputation}% İtibar`, color: '#FF8A7A' },
          { text: `${morale.deltas.energy} Enerji`, color: '#7DD3FC' },
        ]);
      } else {
        soundFX.playBubble();
      }
      const presidentLabel = activeProfile
        ? `Başkan ${activeProfile.displayName}`
        : DEFAULT_CLUB_IDENTITY.presidentTitle;
      showBubble(
        presidentLabel,
        morale.didBoost ? quote : 'Enerji bitti! Yeni haftaya geçip taze çay demleyelim.',
        xPercent,
        yPercent
      );
    },
    [activeProfile, game, nextQuoteFor, showBubble, spawnFloatingTexts]
  );

  // --- STAGE 3 SHOP & ROOM DECORATION HANDLERS ---
  const handleBuyItem = useCallback(
    (itemId: ShopItemId) => {
      const result = purchaseShopItem(game, itemId);
      if (!result.success || !result.createdEntry) {
        soundFX.playTabLocked();
        return;
      }

      soundFX.playPurchase();
      setGame(result.nextState);

      const def = getShopItemById(itemId);
      if (def) {
        setRecentlyPurchased({ entry: result.createdEntry, name: def.name });
      }

      const floats: Array<{ text: string; color: string }> = [];
      if (result.deltas.budget) {
        floats.push({ text: `${result.deltas.budget}₺`, color: '#FF8A7A' });
      }
      if (result.deltas.score) {
        floats.push({ text: `+${result.deltas.score} Skor`, color: '#F2B705' });
      }
      if (result.deltas.reputation) {
        floats.push({ text: `+${result.deltas.reputation}% İtibar`, color: '#7DD3FC' });
      }
      spawnFloatingTexts(floats);
    },
    [game, spawnFloatingTexts]
  );

  const handlePlaceFromInventory = useCallback((instanceId: string) => {
    soundFX.playClick();
    setRecentlyPurchased(null);
    setActiveView('room');
    setEditMode(true);
    setMovingInstanceId(null);
    setSelectedInventoryId(instanceId);
    setSpeechBubble(null);
  }, []);

  const handlePlaceAtTile = useCallback(
    (coord: GridCoord) => {
      if (selectedInventoryId) {
        const res = placeInventoryItem(game, selectedInventoryId, coord);
        if (!res.success || !res.placedItem) {
          soundFX.playTabLocked();
          return;
        }
        soundFX.playPlacePop();
        setGame(res.nextState);
        setSelectedInventoryId(null);
        setLastPlacedEvent({
          instanceId: res.placedItem.instanceId,
          coord,
          ts: Date.now(),
        });
        return;
      }

      if (movingInstanceId) {
        const res = moveRoomFurniture(game, movingInstanceId, coord);
        if (!res.success || !res.movedItem) {
          soundFX.playTabLocked();
          return;
        }
        soundFX.playPlacePop();
        setGame(res.nextState);
        setMovingInstanceId(null);
        setLastPlacedEvent({
          instanceId: res.movedItem.instanceId,
          coord,
          ts: Date.now(),
        });
      }
    },
    [game, selectedInventoryId, movingInstanceId]
  );

  const handleStoreFurniture = useCallback(
    (instanceId: string) => {
      const res = storeRoomFurniture(game, instanceId);
      if (!res.success) return;
      soundFX.playClick();
      setGame(res.nextState);
      if (movingInstanceId === instanceId) {
        setMovingInstanceId(null);
      }
    },
    [game, movingInstanceId]
  );

  // --- STAGE 4: TASKS, EVENTS, PROPOSALS & MEETINGS HANDLERS ---
  const spawnDeltaFloats = useCallback(
    (deltas: ResourceDelta) => {
      const floats: Array<{ text: string; color: string }> = [];
      if (deltas.score) {
        floats.push({
          text: `${deltas.score > 0 ? '+' : ''}${deltas.score} Skor`,
          color: deltas.score > 0 ? '#F2B705' : '#FF8A7A',
        });
      }
      if (deltas.budget) {
        floats.push({
          text: `${deltas.budget > 0 ? '+' : ''}${deltas.budget}₺`,
          color: deltas.budget > 0 ? '#6FD17D' : '#FF8A7A',
        });
      }
      if (deltas.reputation) {
        floats.push({
          text: `${deltas.reputation > 0 ? '+' : ''}${deltas.reputation}% İtibar`,
          color: deltas.reputation > 0 ? '#7DD3FC' : '#FF8A7A',
        });
      }
      if (deltas.energy) {
        floats.push({
          text: `${deltas.energy > 0 ? '+' : ''}${deltas.energy} Enerji`,
          color: deltas.energy > 0 ? '#38BDF8' : '#93C5FD',
        });
      }
      spawnFloatingTexts(floats);
    },
    [spawnFloatingTexts]
  );

  const handleCompleteTask = useCallback(
    (taskId: string) => {
      const res = completeSecretariatTask(game, taskId);
      if (!res.success) {
        soundFX.playTabLocked();
        return;
      }
      soundFX.playTaskComplete();
      setGame(res.nextState);
      if (res.note) setTasksStatusBanner(res.note);
      spawnDeltaFloats(res.deltas);
    },
    [game, spawnDeltaFloats]
  );

  const handleHostEvent = useCallback(
    (eventId: string) => {
      const res = hostClubEvent(game, eventId);
      if (!res.success) {
        soundFX.playTabLocked();
        return;
      }
      if (res.resultModal?.badgeTone === 'red') {
        soundFX.playMeetingFail();
      } else {
        soundFX.playMeetingWin();
      }
      setGame(res.nextState);
      spawnDeltaFloats(res.deltas);
      if (res.resultModal) {
        setResultModal(res.resultModal);
      }
    },
    [game, spawnDeltaFloats]
  );

  const handleRespondProposal = useCallback(
    (proposalId: string, action: 'accept' | 'reject') => {
      const res = respondToProposal(game, proposalId, action);
      if (!res.success) {
        soundFX.playTabLocked();
        return;
      }
      setGame(res.nextState);
      if (action === 'reject') {
        soundFX.playClick();
        if (res.note) setTasksStatusBanner(res.note);
      } else {
        soundFX.playMeetingWin();
        spawnDeltaFloats(res.deltas);
        if (res.resultModal) setResultModal(res.resultModal);
      }
    },
    [game, spawnDeltaFloats]
  );

  const handleResolveMeeting = useCallback(
    (optionId: string) => {
      const res = resolveMeetingDecision(game, optionId);
      if (!res.success) {
        soundFX.playTabLocked();
        return;
      }
      if (res.positive) {
        soundFX.playMeetingWin();
      } else {
        soundFX.playMeetingFail();
      }
      setGame(res.nextState);
      spawnDeltaFloats(res.deltas);
      if (res.resultModal) {
        setResultModal(res.resultModal);
      }
    },
    [game, spawnDeltaFloats]
  );

  const handleAdvanceWeek = useCallback(() => {
    if (isTransitioning || game.phase === 'year_end') return;

    // Return to Room view when advancing the week so player sees the weekly transition & room!
    setActiveView('room');
    setEditMode(false);
    setSelectedInventoryId(null);
    setMovingInstanceId(null);
    setTasksStatusBanner(null);
    setResultModal(null);

    const result = advanceWeek(game);
    setGame(result.nextState);
    setLastDeltas(result.appliedDeltas);
    setSpeechBubble(null);

    const floats: Array<{ text: string; color: string }> = [];
    if (result.appliedDeltas.score) {
      floats.push({
        text: `${result.appliedDeltas.score > 0 ? '+' : ''}${result.appliedDeltas.score} Skor`,
        color: result.appliedDeltas.score > 0 ? '#F2B705' : '#FF8A7A',
      });
    }
    if (result.appliedDeltas.budget) {
      floats.push({
        text: `${result.appliedDeltas.budget > 0 ? '+' : ''}${result.appliedDeltas.budget}₺`,
        color: result.appliedDeltas.budget > 0 ? '#6FD17D' : '#FF8A7A',
      });
    }
    if (result.appliedDeltas.reputation) {
      floats.push({
        text: `${result.appliedDeltas.reputation > 0 ? '+' : ''}${result.appliedDeltas.reputation}% İtibar`,
        color: result.appliedDeltas.reputation > 0 ? '#7DD3FC' : '#FF8A7A',
      });
    }
    if (result.energyRefilled > 0) {
      floats.push({
        text: `+${result.energyRefilled} Enerji`,
        color: '#38BDF8',
      });
    }
    spawnFloatingTexts(floats);

    if (result.nextState.phase === 'year_end') {
      soundFX.playYearComplete();
      return;
    }

    if (isExamWeek(result.nextState.week)) {
      soundFX.playExamBell();
    } else {
      soundFX.playWeekAdvance();
    }

    setIsTransitioning(true);
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 680);
  }, [game, isTransitioning, spawnFloatingTexts]);

  const handleSelectTab = useCallback((tab: NavTabId) => {
    soundFX.playClick();
    if (tab !== 'room') {
      setEditMode(false);
      setSelectedInventoryId(null);
      setMovingInstanceId(null);
    }
    setActiveView(tab);
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = soundFX.toggle();
    setSoundEnabled(next);
  }, []);

  const handleToggleGrid = useCallback(() => {
    soundFX.playClick();
    setShowGrid((prev) => !prev);
  }, []);

  const handleRestartYear = useCallback(() => {
    soundFX.playWeekAdvance();
    const fresh = createInitialGameState();
    setGame(fresh);
    resetRoomUIState();
  }, [resetRoomUIState]);

  if (screen === 'login') {
    return (
      <LoginScreen
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onAuthResolved={handleAuthResolved}
      />
    );
  }

  if (screen === 'customize' && pendingUser) {
    return (
      <CharacterCustomizer
        displayName={pendingUser.displayName}
        onBack={() => {
          setPendingUser(null);
          setScreen('login');
        }}
        onComplete={handleCustomizationComplete}
      />
    );
  }

  const currentAppearance = activeProfile?.appearance ?? DEFAULT_CHARACTER_APPEARANCE;
  const currentPresidentName = activeProfile?.displayName ?? DEFAULT_CLUB_IDENTITY.presidentName;
  const movingItem = movingInstanceId
    ? game.furniture.find((f) => f.instanceId === movingInstanceId) ?? null
    : null;

  const liveCurrentProfile: UserProfile = {
    usernameKey: activeProfile?.usernameKey ?? 'demo',
    displayName: currentPresidentName,
    pin: activeProfile?.pin ?? '0000',
    appearance: currentAppearance,
    gameState: game,
    createdAt: activeProfile?.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col overflow-hidden bg-[#231917] text-[#FBF4E4]">
      <TopHud
        identity={DEFAULT_CLUB_IDENTITY}
        presidentName={currentPresidentName}
        appearance={currentAppearance}
        weekInfo={weekInfo}
        resources={game.resources}
        soundEnabled={soundEnabled}
        showGrid={showGrid}
        onToggleSound={handleToggleSound}
        onToggleGrid={handleToggleGrid}
        onLogout={handleLogout}
      />

      <main className="flex-1 min-h-0 relative flex flex-col">
        {activeView === 'shop' ? (
          <ShopView
            game={game}
            floatingTexts={floatingTexts}
            recentlyPurchased={recentlyPurchased}
            onBuyItem={handleBuyItem}
            onPlaceFromInventory={handlePlaceFromInventory}
            onDismissRecent={() => setRecentlyPurchased(null)}
          />
        ) : activeView === 'tasks' ? (
          <TasksPanel
            game={game}
            floatingTexts={floatingTexts}
            statusBanner={tasksStatusBanner}
            onDismissBanner={() => setTasksStatusBanner(null)}
            onCompleteTask={handleCompleteTask}
            onHostEvent={handleHostEvent}
            onRespondProposal={handleRespondProposal}
          />
        ) : activeView === 'meeting' ? (
          <MeetingsPanel
            game={game}
            floatingTexts={floatingTexts}
            onResolveMeeting={handleResolveMeeting}
          />
        ) : activeView === 'leaderboard' ? (
          <LeaderboardPanel currentProfile={liveCurrentProfile} />
        ) : (
          <ClubRoomCanvas
            furniture={game.furniture}
            inventoryCount={game.inventory.length}
            appearance={currentAppearance}
            season={weekInfo.season}
            showGrid={showGrid}
            editMode={editMode}
            selectedInventoryId={selectedInventoryId}
            movingInstanceId={movingInstanceId}
            lastPlacedEvent={lastPlacedEvent}
            speechBubble={speechBubble}
            floatingTexts={floatingTexts}
            onEnterEditMode={() => {
              soundFX.playClick();
              setSpeechBubble(null);
              setEditMode(true);
            }}
            onInspectFurniture={handleInspectFurniture}
            onInspectPresident={handleInspectPresident}
            onPlaceAtTile={handlePlaceAtTile}
            onSelectMovingItem={(instanceId) => {
              soundFX.playClick();
              setSelectedInventoryId(null);
              setMovingInstanceId(instanceId);
            }}
            onStoreFurniture={handleStoreFurniture}
            onDismissBubble={() => setSpeechBubble(null)}
          />
        )}
      </main>

      {activeView === 'room' &&
        (editMode ? (
          <RoomEditBar
            inventory={game.inventory}
            selectedInventoryId={selectedInventoryId}
            movingItemName={movingItem?.name ?? null}
            onSelectInventoryItem={(id) => {
              setMovingInstanceId(null);
              setSelectedInventoryId(id);
            }}
            onCancelMove={() => setMovingInstanceId(null)}
            onOpenShop={() => {
              soundFX.playClick();
              setEditMode(false);
              setSelectedInventoryId(null);
              setMovingInstanceId(null);
              setActiveView('shop');
            }}
            onFinishEdit={() => {
              soundFX.playClick();
              setEditMode(false);
              setSelectedInventoryId(null);
              setMovingInstanceId(null);
            }}
          />
        ) : (
          <NewsTicker week={game.week} event={game.lastEvent} lastDeltas={lastDeltas} />
        ))}

      <BottomNav
        activeTab={activeView}
        week={game.week}
        inventoryCount={game.inventory.length}
        tasksBadge={pendingBadges.tasksBadge}
        meetingBadge={pendingBadges.meetingBadge}
        isTransitioning={isTransitioning}
        onSelectTab={handleSelectTab}
        onAdvanceWeek={handleAdvanceWeek}
      />

      <WeekTransitionOverlay visible={isTransitioning} weekInfo={weekInfo} />

      <ResultModal result={resultModal} onClose={() => setResultModal(null)} />

      <YearEndModal
        identity={{
          ...DEFAULT_CLUB_IDENTITY,
          presidentName: currentPresidentName,
        }}
        summary={game.yearSummary}
        onRestart={handleRestartYear}
      />
    </div>
  );
}
