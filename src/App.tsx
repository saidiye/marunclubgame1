import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityReportMiniGame } from './components/ActivityReportMiniGame';
import { BottomNav } from './components/BottomNav';
import { CharacterCustomizer } from './components/CharacterCustomizer';
import { ClubRoomCanvas } from './components/ClubRoomCanvas';
import { LeaderboardPanel } from './components/LeaderboardPanel';
import { LoginScreen } from './components/LoginScreen';
import { MeetingsPanel } from './components/MeetingsPanel';
import { NewsTicker } from './components/NewsTicker';
import { PhotoAlbumModal } from './components/PhotoAlbumModal';
import { PolaroidModal } from './components/PolaroidModal';
import { ResultModal } from './components/ResultModal';
import { RoomEditBar } from './components/RoomEditBar';
import { ShopView } from './components/ShopView';
import { StageSpeechMiniGame } from './components/StageSpeechMiniGame';
import { TasksPanel } from './components/TasksPanel';
import { TopHud } from './components/TopHud';
import { WeekTransitionOverlay } from './components/WeekTransitionOverlay';
import { YearEndModal } from './components/YearEndModal';
import { DEFAULT_CHARACTER_APPEARANCE } from './data/characterOptions';
import { DEFAULT_CLUB_IDENTITY, PRESIDENT_QUOTES } from './data/clubConfig';
import { CLUB_EVENT_BY_ID, PARTNER_PROPOSAL_BY_ID } from './data/eventsData';
import { MEETING_SCENARIO_BY_ID } from './data/meetingsData';
import { getItemPlacementKind, getShopItemById } from './data/shopItems';
import { getWeekInfo, isExamWeek } from './game/calendar';
import { calculateWeeklyUpkeep } from './game/economy';
import { advanceWeek, boostClubMorale, createInitialGameState } from './game/engine';
import {
  addPhotoToAlbum,
  applyActivityReportOutcome,
  applyStageSpeechOutcome,
  createEventPhotoMemory,
  createThrowbackPhotoMemory,
  isScheduledSpeechWeek,
} from './game/miniGamesLogic';
import {
  getRoomGridSize,
  getRoomTierConfig,
  RoomLevel,
  WallSlotSpec,
} from './game/roomExpansion';
import {
  moveRoomFurniture,
  moveWallFurniture,
  placeInventoryItem,
  placeWallInventoryItem,
  purchaseShopItem,
  storeRoomFurniture,
  upgradeClubRoom,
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
  ActivityReportOutcome,
  AppScreen,
  CharacterAppearance,
  FloatingTextItem,
  GameState,
  GridCoord,
  InventoryEntry,
  ItemPlacementKind,
  NavTabId,
  PhotoMemory,
  ResourceDelta,
  ShopItemId,
  StageSpeechOutcome,
  UserProfile,
} from './types/game';
import { soundFX } from './utils/sound';

type PendingAfterResultAction =
  | { type: 'report'; meetingTitle: string; week: number }
  | {
      type: 'speech_then_photo';
      contextTitle: string;
      subtitle: string;
      photo: PhotoMemory;
    }
  | { type: 'photo'; photo: PhotoMemory };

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
    wall?: 'wall-left' | 'wall-right';
    ts: number;
  } | null>(null);
  const [recentlyPurchased, setRecentlyPurchased] = useState<{
    entry: InventoryEntry;
    name: string;
  } | null>(null);

  const [tasksStatusBanner, setTasksStatusBanner] = useState<string | null>(null);
  const [weekAlert, setWeekAlert] = useState<{ title: string; detail: string } | null>(null);
  const [resultModal, setResultModal] = useState<ActionResultPayload | null>(null);
  const [pendingAfterResult, setPendingAfterResult] =
    useState<PendingAfterResultAction | null>(null);
  const [activeReport, setActiveReport] = useState<{
    meetingTitle: string;
    week: number;
  } | null>(null);
  const [activeSpeech, setActiveSpeech] = useState<{
    contextTitle: string;
    subtitle: string;
    followUpPhoto?: PhotoMemory;
  } | null>(null);
  const [activePhotoPopup, setActivePhotoPopup] = useState<PhotoMemory | null>(null);
  const [albumOpen, setAlbumOpen] = useState<boolean>(false);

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
  const weeklyUpkeep = useMemo(
    () =>
      calculateWeeklyUpkeep({
        roomLevel: game.roomLevel,
        boardMemberCount: game.boardMemberCount,
      }),
    [game.roomLevel, game.boardMemberCount]
  );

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
    setWeekAlert(null);
    setResultModal(null);
    setPendingAfterResult(null);
    setActiveReport(null);
    setActiveSpeech(null);
    setActivePhotoPopup(null);
    setAlbumOpen(false);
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

  const handleInspectSpecial = useCallback(
    (speaker: string, text: string, xPercent: number, yPercent: number) => {
      soundFX.playBubble();
      showBubble(speaker, text, xPercent, yPercent);
    },
    [showBubble]
  );

  const handleInspectPresident = useCallback(
    (xPercent: number, yPercent: number) => {
      const quote = nextQuoteFor('president', PRESIDENT_QUOTES);
      const morale = boostClubMorale(game);
      if (morale.didBoost) {
        soundFX.playBoost();
        setGame(morale.nextState);
        const floats: Array<{ text: string; color: string }> = [];
        if (morale.deltas.score) {
          floats.push({ text: `+${morale.deltas.score} Skor`, color: '#F2B705' });
        }
        if (morale.deltas.reputation) {
          floats.push({ text: `+${morale.deltas.reputation}% İtibar`, color: '#FF8A7A' });
        }
        if (morale.deltas.energy) {
          floats.push({ text: `${morale.deltas.energy} Enerji`, color: '#7DD3FC' });
        }
        spawnFloatingTexts(floats);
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

  const handleUpgradeRoom = useCallback(
    (targetLevel: RoomLevel) => {
      const result = upgradeClubRoom(game, targetLevel);
      if (!result.success) {
        soundFX.playTabLocked();
        return;
      }

      soundFX.playMeetingWin();
      setGame(result.nextState);
      const tier = getRoomTierConfig(targetLevel);
      const floats: Array<{ text: string; color: string }> = [
        { text: `Oda Seviye ${targetLevel} (${tier.gridSize}x${tier.gridSize})!`, color: '#F2B705' },
      ];
      if (result.deltas.budget) {
        floats.push({ text: `${result.deltas.budget}₺`, color: '#FF8A7A' });
      }
      floats.push({ text: `${tier.boardMemberCount} YK Üyesi Aktif`, color: '#7DD3FC' });
      spawnFloatingTexts(floats);
    },
    [game, spawnFloatingTexts]
  );

  const handlePlaceAtWallSlot = useCallback(
    (slot: WallSlotSpec) => {
      if (selectedInventoryId) {
        const res = placeWallInventoryItem(game, selectedInventoryId, slot);
        if (!res.success || !res.placedItem) {
          soundFX.playTabLocked();
          return;
        }
        soundFX.playPlacePop();
        setGame(res.nextState);
        setSelectedInventoryId(null);
        setLastPlacedEvent({
          instanceId: res.placedItem.instanceId,
          coord: slot.coord,
          wall: slot.wall,
          ts: Date.now(),
        });
        return;
      }

      if (movingInstanceId) {
        const res = moveWallFurniture(game, movingInstanceId, slot);
        if (!res.success || !res.movedItem) {
          soundFX.playTabLocked();
          return;
        }
        soundFX.playPlacePop();
        setGame(res.nextState);
        setMovingInstanceId(null);
        setLastPlacedEvent({
          instanceId: res.movedItem.instanceId,
          coord: slot.coord,
          wall: slot.wall,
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

      const eventDef = CLUB_EVENT_BY_ID[eventId];
      const photo = createEventPhotoMemory({
        week: game.week,
        eventId,
        title: eventDef?.title ?? res.resultModal?.title ?? 'Kulüp Etkinliği',
        sourceLabel: eventDef ? `${eventDef.category} Etkinliği` : 'Kulüp Etkinliği',
        existingAlbum: res.nextState.photoAlbum,
      });

      setGame(addPhotoToAlbum(res.nextState, photo));
      spawnDeltaFloats(res.deltas);

      if (res.resultModal) {
        setResultModal(res.resultModal);
        if (eventDef?.isMajor) {
          setPendingAfterResult({
            type: 'speech_then_photo',
            contextTitle: eventDef.title,
            subtitle: 'Büyük Kulüp Etkinliği · Sahne Hitabı',
            photo,
          });
        } else {
          setPendingAfterResult({ type: 'photo', photo });
        }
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
      if (action === 'reject') {
        setGame(res.nextState);
        soundFX.playClick();
        if (res.note) setTasksStatusBanner(res.note);
      } else {
        const propDef = PARTNER_PROPOSAL_BY_ID[proposalId];
        const photo = createEventPhotoMemory({
          week: game.week,
          eventId: proposalId,
          title: propDef?.title ?? 'Ortak Kulüp Etkinliği',
          sourceLabel: propDef?.partnerClub ?? 'Ortak Kulüp Buluşması',
          existingAlbum: res.nextState.photoAlbum,
        });
        setGame(addPhotoToAlbum(res.nextState, photo));
        soundFX.playMeetingWin();
        spawnDeltaFloats(res.deltas);
        if (res.resultModal) {
          setResultModal(res.resultModal);
          setPendingAfterResult({ type: 'photo', photo });
        }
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
      const scenario = MEETING_SCENARIO_BY_ID[game.weeklyBoard.meetingScenarioId];
      setGame(res.nextState);
      spawnDeltaFloats(res.deltas);
      if (res.resultModal) {
        setResultModal(res.resultModal);
        setPendingAfterResult({
          type: 'report',
          meetingTitle: scenario?.title ?? 'Yönetim Kurulu Toplantısı',
          week: game.week,
        });
      }
    },
    [game, spawnDeltaFloats]
  );

  const handleCloseResultModal = useCallback(() => {
    setResultModal(null);
    const nextAction = pendingAfterResult;
    setPendingAfterResult(null);
    if (!nextAction) return;

    if (nextAction.type === 'report') {
      setActiveReport({
        meetingTitle: nextAction.meetingTitle,
        week: nextAction.week,
      });
    } else if (nextAction.type === 'speech_then_photo') {
      setActiveSpeech({
        contextTitle: nextAction.contextTitle,
        subtitle: nextAction.subtitle,
        followUpPhoto: nextAction.photo,
      });
    } else if (nextAction.type === 'photo') {
      setActivePhotoPopup(nextAction.photo);
    }
  }, [pendingAfterResult]);

  const handleCompleteReport = useCallback(
    (outcome: ActivityReportOutcome) => {
      setActiveReport(null);
      setGame((prev) => applyActivityReportOutcome(prev, outcome));
      spawnDeltaFloats(outcome.deltas);
    },
    [spawnDeltaFloats]
  );

  const handleCompleteSpeech = useCallback(
    (outcome: StageSpeechOutcome) => {
      const nextPhoto = activeSpeech?.followUpPhoto ?? null;
      setActiveSpeech(null);
      setGame((prev) => applyStageSpeechOutcome(prev, outcome));
      spawnDeltaFloats(outcome.deltas);
      if (nextPhoto) {
        setActivePhotoPopup(nextPhoto);
      }
    },
    [activeSpeech, spawnDeltaFloats]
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
    setPendingAfterResult(null);
    setActiveReport(null);
    setActiveSpeech(null);
    setActivePhotoPopup(null);

    const result = advanceWeek(game);
    setGame(result.nextState);
    setLastDeltas(result.appliedDeltas);
    setSpeechBubble(null);

    if (result.wasInactive && result.inactivityWarning) {
      const detailParts: string[] = [`Boş hafta cezası: -${result.inactivityPenalty}% İtibar`];
      if (result.missedUrgentCount > 0) {
        detailParts.push(
          `${result.missedUrgentCount} acil görev yapılmadı: -${result.urgentRepPenalty}% İtibar`
        );
      }
      if (result.unpaidUpkeepPenalty > 0) {
        detailParts.push(`Sabit gider ödenemedi: -${result.unpaidUpkeepPenalty}% İtibar`);
      }
      detailParts.push(`Haftalık oda & ikram gideri: -${result.upkeepCost}₺`);
      setWeekAlert({
        title: 'Kulüp bu hafta hiç faaliyet göstermedi!',
        detail: detailParts.join(' · '),
      });
    } else {
      setWeekAlert(null);
    }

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

    if (result.wasInactive || result.missedUrgentCount > 0) {
      soundFX.playMeetingFail();
    } else if (isExamWeek(result.nextState.week)) {
      soundFX.playExamBell();
    } else {
      soundFX.playWeekAdvance();
    }

    const nextWeekNum = result.nextState.week;
    const hostedEventsCount = result.nextState.stats.eventsHosted;
    const currentAlbumSnapshot = result.nextState.photoAlbum ?? [];

    setIsTransitioning(true);
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);

      if (isScheduledSpeechWeek(nextWeekNum)) {
        setActiveSpeech({
          contextTitle: 'Genel Kulüp Üye Buluşması',
          subtitle: `Hafta ${nextWeekNum} · Kulüp Üyelerine Hitap`,
        });
      } else if (hostedEventsCount > 0 && Math.random() < 0.35) {
        const throwback = createThrowbackPhotoMemory(nextWeekNum, currentAlbumSnapshot);
        setGame((prev) => addPhotoToAlbum(prev, throwback));
        setActivePhotoPopup(throwback);
      }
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
  const selectedInventoryEntry = selectedInventoryId
    ? game.inventory.find((e) => e.instanceId === selectedInventoryId) ?? null
    : null;
  const activePlacementKind: ItemPlacementKind | null = selectedInventoryEntry
    ? getItemPlacementKind(selectedInventoryEntry.itemId)
    : movingItem
      ? movingItem.placement === 'floor'
        ? 'floor'
        : 'wall'
      : null;
  const roomGridSize = getRoomGridSize(game.roomLevel);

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
        roomGridSize={roomGridSize}
        photoCount={game.photoAlbum?.length ?? 0}
        soundEnabled={soundEnabled}
        showGrid={showGrid}
        onOpenAlbum={() => {
          soundFX.playClick();
          setAlbumOpen(true);
        }}
        onToggleSound={handleToggleSound}
        onToggleGrid={handleToggleGrid}
        onLogout={handleLogout}
      />

      <main className="flex-1 min-h-0 relative flex flex-col">
        {weekAlert && activeView === 'room' && (
          <div
            role="alert"
            data-testid="inactivity-warning-banner"
            className="shrink-0 bg-[#7A1F18] border-b-2 border-[#140D0B] px-3 py-2 z-30"
          >
            <div className="max-w-5xl mx-auto flex items-center justify-between gap-2.5 flex-wrap">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#FFE8A3] leading-snug">
                  {weekAlert.title}
                </p>
                <p className="text-[11px] sm:text-xs text-[#FFE8E4] leading-snug">
                  {weekAlert.detail}
                </p>
              </div>
              <button
                type="button"
                data-testid="dismiss-inactivity-btn"
                onClick={() => setWeekAlert(null)}
                className="pixel-btn bg-[#F2B705] text-[#1A110F] px-2.5 py-1 text-xs font-bold cursor-pointer shrink-0"
              >
                Anladım
              </button>
            </div>
          </div>
        )}
        {activeView === 'shop' ? (
          <ShopView
            game={game}
            floatingTexts={floatingTexts}
            recentlyPurchased={recentlyPurchased}
            onBuyItem={handleBuyItem}
            onUpgradeRoom={handleUpgradeRoom}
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
            roomLevel={game.roomLevel}
            furniture={game.furniture}
            inventoryCount={game.inventory.length}
            appearance={currentAppearance}
            season={weekInfo.season}
            showGrid={showGrid}
            editMode={editMode}
            selectedInventoryId={selectedInventoryId}
            movingInstanceId={movingInstanceId}
            activePlacementKind={activePlacementKind}
            lastPlacedEvent={lastPlacedEvent}
            speechBubble={speechBubble}
            floatingTexts={floatingTexts}
            onEnterEditMode={() => {
              soundFX.playClick();
              setSpeechBubble(null);
              setEditMode(true);
            }}
            onInspectFurniture={handleInspectFurniture}
            onInspectSpecial={handleInspectSpecial}
            onInspectPresident={handleInspectPresident}
            onPlaceAtTile={handlePlaceAtTile}
            onPlaceAtWallSlot={handlePlaceAtWallSlot}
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
            movingItemPlacement={
              movingItem ? (movingItem.placement === 'floor' ? 'floor' : 'wall') : null
            }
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
          <NewsTicker
            week={game.week}
            event={game.lastEvent}
            lastDeltas={lastDeltas}
            weeklyUpkeep={weeklyUpkeep.totalUpkeep}
          />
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

      <ResultModal
        result={resultModal}
        ctaLabel={
          pendingAfterResult?.type === 'report'
            ? 'Faaliyet Raporunu Hazırla'
            : pendingAfterResult?.type === 'speech_then_photo'
              ? 'Sahne Konuşmasına Çık'
              : pendingAfterResult?.type === 'photo'
                ? 'Hatıra Fotoğrafını Gör'
                : 'Devam Et'
        }
        onClose={handleCloseResultModal}
      />

      {activeReport && (
        <ActivityReportMiniGame
          meetingTitle={activeReport.meetingTitle}
          week={activeReport.week}
          presidentName={currentPresidentName}
          furniture={game.furniture}
          roomLevel={game.roomLevel}
          onComplete={handleCompleteReport}
        />
      )}

      {activeSpeech && (
        <StageSpeechMiniGame
          contextTitle={activeSpeech.contextTitle}
          subtitle={activeSpeech.subtitle}
          presidentName={currentPresidentName}
          appearance={currentAppearance}
          furniture={game.furniture}
          roomLevel={game.roomLevel}
          onComplete={handleCompleteSpeech}
        />
      )}

      <PolaroidModal
        photo={activePhotoPopup}
        appearance={currentAppearance}
        onClose={() => setActivePhotoPopup(null)}
      />

      <PhotoAlbumModal
        open={albumOpen}
        photos={game.photoAlbum ?? []}
        appearance={currentAppearance}
        onClose={() => setAlbumOpen(false)}
      />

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
