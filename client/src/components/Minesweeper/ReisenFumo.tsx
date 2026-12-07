import { useCallback, useEffect, useRef, useState } from "react";
import { useSettings } from "@/lib/stores/useSettings";
import { useAchievements } from "@/lib/stores/useAchievements";
import { useMinesweeper } from "@/lib/stores/useMinesweeper";
import { publicAssetUrl } from "@/lib/utils";

const PET_DIALOGUES = {
  idle: [
    "The Moon is quiet tonight.",
    "Keep your voice down, will you?",
    "Eirin would say I ought to be resting.",
    "I still have patrols to make.",
    "Don't stare at my ears.",
    "*listens to a distant signal*",
    "The Earth is awfully noisy.",
    "I wonder how the others are doing.",
    "*ears twitch*",
    "I could use a quiet night.",
  ],
  idle_respawned: [
    "You again... Try not to make me regret coming back.",
    "I remember that look. Don't even think about it.",
    "I am not going to panic this time.",
    "Eirin says I should forgive you. I'm considering it.",
    "One death was enough, thank you.",
    "You wouldn't happen to have a sensible explanation, would you?",
    "I'll keep my distance this time.",
    "*watches your hands carefully*",
  ],
  how_could_you: [
    "You really went through with it...?",
    "I was trying to warn you.",
    "I thought you had learned your lesson.",
    "Eirin is going to hear about this.",
    "I can't believe I trusted a human.",
    "That was a very unwise thing to do.",
  ],
  pet: [
    "Please, mind the ears.",
    "That is... surprisingly calming.",
    "I suppose I can allow that.",
    "*ears relax slightly*",
    "Don't get carried away.",
    "You may continue. Carefully.",
  ],
  pet_respawned: [
    "...okay, that's nice.",
    "I guess you're not all bad...",
    "Fine. This is acceptable.",
    "*slowly lowering her guard*",
    "Careful. I am still watching you.",
  ],
  hit: [
    "Hey! Watch where you put those hands.",
    "That was not an invitation.",
    "Ow—I'm not a practice target.",
    "Careful. I bite.",
    "You humans have strange manners.",
  ],
  spam: [
    "Stop clicking me. I'm warning you.",
    "I said stop!",
    "Do you want to see what these eyes can do?",
    "Keep this up and I'll make you regret it.",
    "You humans have a talent for testing patience.",
    "Last warning.",
  ],
  lunatic: [
    "So you chose to ignore my warning.",
    "Fine. Look into my eyes.",
    "Let's see if you can keep your thoughts straight.",
    "You should have listened.",
    "The waves are getting stronger.",
  ],
  thrown: [
    "Put me down!",
    "Not so fast!",
    "I am a soldier, not a projectile!",
    "Eirin is going to hear about this!",
    "Hey! Watch the ears!",
  ],
  rolling: ["This is undignified.", "*braces her ears*", "I meant to do that.", "Keep your eyes on the horizon."],
  slapped: [
    "That was not a very wise decision.",
    "Hey! I am still a soldier.",
    "*regains her composure*",
    "I will be reporting that.",
  ],
  board_touch: [
    "Was that an important tile?",
    "That was not a safe place to land.",
    "Please don't make me responsible for your board.",
    "The board was in my way.",
  ],
  board_hit: [
    "That was a mine?! I told you to be careful!",
    "I should have listened to the warning signs.",
    "Why are there explosives in this field?",
  ],
  dying: ["I... I can't hear the Moon anymore...", "Not like this...", "Eirin... I'm sorry..."],
  wandering: ["*careful little hop*", "*checks the perimeter*", "I should know this terrain.", "Stay alert."],
  jumping: ["*quick evasive hop*", "Over there!", "A rabbit can still clear the gap.", "Keep up!"],
  listening: ["Wait. Did you hear that?", "The signal is faint tonight.", "*listens for lunar waves*", "Someone is calling."],
  saluting: ["Moon Rabbit, reporting!", "*straightens to attention*", "No slouching on patrol.", "I served under the Moon, you know."],
};

const REISEN_KILLED_KEY = "reisen_was_killed";
const REISEN_LUNATIC_KEY = "reisen_lunatic_triggered";
const FUMO_SIZE = 100;
const HOLD_TO_DROP_MS = 1500;
const SPAM_THRESHOLD = 18;
const TILE_ACTIVATION_CHANCE = 1 / 35;
const DIALOGUE_COOLDOWN_MS = 700;

interface Position {
  x: number;
  y: number;
}

interface Velocity {
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
}

interface ContactBurst {
  id: number;
  x: number;
  y: number;
  mine: boolean;
}

interface FluffPiece {
  id: number;
  x: number;
  y: number;
  rotate: number;
  delay: number;
}

type IdleAction = "none" | "listening" | "saluting";

export function ReisenFumo() {
  const { reisenFumo, setReisenFumo } = useSettings();
  const { unlockAchievement } = useAchievements();
  const { scrambleNumbersForReisen } = useMinesweeper();

  const [position, setPosition] = useState<Position>({ x: 100, y: 100 });
  const [velocity, setVelocity] = useState<Velocity>({
    vx: 0,
    vy: 0,
    rotation: 0,
    rotationSpeed: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dialogue, setDialogue] = useState<string | null>(null);
  const [isAngry, setIsAngry] = useState(false);
  const [isLunatic, setIsLunatic] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [isPetting, setIsPetting] = useState(false);
  const [scale, setScale] = useState(1);
  const [isDying, setIsDying] = useState(false);
  const [isExploding, setIsExploding] = useState(false);
  const [wasKilledBefore, setWasKilledBefore] = useState(false);
  const [contactBursts, setContactBursts] = useState<ContactBurst[]>([]);
  const [fluffPieces, setFluffPieces] = useState<FluffPiece[]>([]);
  const [idleAction, setIdleAction] = useState<IdleAction>("none");

  const positionRef = useRef(position);
  const velocityRef = useRef(velocity);
  const isDraggingRef = useRef(false);
  const isDyingRef = useRef(false);
  const pointerRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    offsetX: 0,
    offsetY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    duration: 0,
    distance: 0,
    releaseVx: 0,
    releaseVy: 0,
  });
  const cursorRef = useRef<Position>({ x: 0, y: 0 });
  const elementRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const dialogueTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const petTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deathTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lunaticTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleActionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const totalClicksRef = useRef(0);
  const hasRagedBeforeRef = useRef(false);
  const contactedCellsRef = useRef(new Set<string>());
  const lastHoverRef = useRef<Position>({ x: 0, y: 0 });
  const hoverMovementRef = useRef(0);
  const nextBurstIdRef = useRef(0);
  const lastDialogueAtRef = useRef(0);

  const updatePosition = useCallback((next: Position) => {
    positionRef.current = next;
    setPosition(next);
  }, []);

  const updateVelocity = useCallback((next: Velocity | ((previous: Velocity) => Velocity)) => {
    setVelocity((previous) => {
      const value = typeof next === "function" ? next(previous) : next;
      velocityRef.current = value;
      return value;
    });
  }, []);

  useEffect(() => {
    const killed = localStorage.getItem(REISEN_KILLED_KEY) === "true";
    const raged = localStorage.getItem(REISEN_LUNATIC_KEY) === "true";
    const achievementState = useAchievements.getState();
    const hasKilledAchievement = achievementState.isAchievementUnlocked("how_could_you");
    hasRagedBeforeRef.current = raged;
    setWasKilledBefore(killed || hasKilledAchievement);
  }, []);

  useEffect(() => {
    if (!reisenFumo) return;
    // A defeated Reisen gets a fresh two-stage rage cycle when she returns:
    // first Lunatic Red Eyes, then the fatal fluff explosion.
    hasRagedBeforeRef.current = localStorage.getItem(REISEN_LUNATIC_KEY) === "true";
    setScale(1);
    setIsDying(false);
    setIsExploding(false);
    setIsAngry(false);
    setIsLunatic(false);
    setClickCount(0);
    totalClicksRef.current = 0;
    isDyingRef.current = false;
    isDraggingRef.current = false;
    contactedCellsRef.current.clear();
    updateVelocity({ vx: 0, vy: 0, rotation: 0, rotationSpeed: 0 });
  }, [reisenFumo, updateVelocity]);

  const getDialogue = useCallback(
    (type: keyof typeof PET_DIALOGUES) => {
      const respawnedType = `${type}_respawned` as keyof typeof PET_DIALOGUES;
      const hasAchievement = useAchievements.getState().isAchievementUnlocked("how_could_you");
      if ((wasKilledBefore || hasAchievement) && PET_DIALOGUES[respawnedType] && Math.random() > 0.4) {
        return PET_DIALOGUES[respawnedType];
      }
      return PET_DIALOGUES[type];
    },
    [wasKilledBefore],
  );

  const showDialogue = useCallback(
    (type: keyof typeof PET_DIALOGUES) => {
      const now = Date.now();
      const isUrgent = type === "dying" || type === "lunatic" || type === "board_hit";
      if (!isUrgent && now - lastDialogueAtRef.current < DIALOGUE_COOLDOWN_MS) return;
      lastDialogueAtRef.current = now;

      let dialogues = getDialogue(type);
      if (type === "idle" && useAchievements.getState().isAchievementUnlocked("how_could_you") && Math.random() < 0.3) {
        dialogues = PET_DIALOGUES.how_could_you;
      }
      setDialogue(dialogues[Math.floor(Math.random() * dialogues.length)]);
      if (dialogueTimerRef.current) clearTimeout(dialogueTimerRef.current);
      dialogueTimerRef.current = setTimeout(() => setDialogue(null), type === "lunatic" ? 4000 : 2600);
    },
    [getDialogue],
  );

  const playIdleAction = useCallback((action: Exclude<IdleAction, "none">) => {
    if (idleActionTimerRef.current) clearTimeout(idleActionTimerRef.current);
    setIdleAction(action);
    idleActionTimerRef.current = setTimeout(() => setIdleAction("none"), 1500);
  }, []);

  const getBoardRect = useCallback(() => {
    return document.querySelector<HTMLElement>("[data-board-grid]")?.getBoundingClientRect() ?? null;
  }, []);

  const activateTouchedTiles = useCallback(
    (x: number, y: number) => {
      if (isDyingRef.current) return;
      const fumoRect = { left: x + 12, top: y + 18, right: x + FUMO_SIZE - 12, bottom: y + FUMO_SIZE + 4 };
      const cells = document.querySelectorAll<HTMLElement>("[data-cell]");
      let touchedMine = false;
      let activatedCell = false;

      cells.forEach((cellElement) => {
        const rect = cellElement.getBoundingClientRect();
        const overlaps =
          fumoRect.right > rect.left &&
          fumoRect.left < rect.right &&
          fumoRect.bottom > rect.top &&
          fumoRect.top < rect.bottom;
        if (!overlaps) return;

        const id = cellElement.dataset.cellId;
        const row = Number(cellElement.dataset.row);
        const col = Number(cellElement.dataset.col);
        if (!id || contactedCellsRef.current.has(id) || Number.isNaN(row) || Number.isNaN(col)) return;
        contactedCellsRef.current.add(id);

        const before = useMinesweeper.getState().board[row]?.[col];
        if (!before || before.isRevealed || before.isFlagged) return;
        if (Math.random() >= TILE_ACTIVATION_CHANCE) return;
        activatedCell = true;
        touchedMine = touchedMine || before.hasMine;
        useMinesweeper.getState().handleCellClick(row, col);

        const burstId = nextBurstIdRef.current++;
        setContactBursts((current) => [...current.slice(-7), { id: burstId, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, mine: before.hasMine }]);
        setTimeout(() => setContactBursts((current) => current.filter((burst) => burst.id !== burstId)), 700);
      });

      if (touchedMine) showDialogue("board_hit");
      else if (activatedCell) showDialogue("board_touch");
    },
    [showDialogue],
  );

  const killReisen = useCallback(() => {
    if (isDyingRef.current) return;
    isDyingRef.current = true;
    isDraggingRef.current = false;
    setIsDragging(false);
    setIsDying(true);
    setIsAngry(true);
    setIsLunatic(false);
    updateVelocity({ vx: 0, vy: 0, rotation: 0, rotationSpeed: 0 });
    showDialogue("dying");
    unlockAchievement("how_could_you");
    localStorage.setItem(REISEN_KILLED_KEY, "true");
    // Death completes the current rage cycle. If she is enabled again later,
    // she should begin with Lunatic Red Eyes before she can die a second time.
    localStorage.removeItem(REISEN_LUNATIC_KEY);
    setFluffPieces(
      Array.from({ length: 18 }, (_, id) => ({
        id,
        x: (Math.random() - 0.5) * 130,
        y: (Math.random() - 0.5) * 110,
        rotate: Math.random() * 360,
        delay: Math.random() * 0.12,
      })),
    );

    const shrinkInterval = setInterval(() => {
      setScale((previous) => {
        if (previous <= 0.1) {
          clearInterval(shrinkInterval);
          setIsExploding(true);
          return 0;
        }
        return previous - 0.08;
      });
    }, 45);

    deathTimerRef.current = setTimeout(() => {
      setReisenFumo(false);
    }, 1250);
  }, [setReisenFumo, showDialogue, unlockAchievement, updateVelocity]);

  const triggerLunaticRage = useCallback(() => {
    hasRagedBeforeRef.current = true;
    localStorage.setItem(REISEN_LUNATIC_KEY, "true");
    setIsAngry(true);
    setIsLunatic(true);
    showDialogue("lunatic");
    scrambleNumbersForReisen();
    unlockAchievement("lunatic_red_eyes");
    if (lunaticTimerRef.current) clearTimeout(lunaticTimerRef.current);
    lunaticTimerRef.current = setTimeout(() => {
      setIsLunatic(false);
      setIsAngry(false);
    }, 4600);
  }, [scrambleNumbersForReisen, showDialogue, unlockAchievement]);

  const handleTap = useCallback(
    (clientX: number, clientY: number) => {
      if (isDyingRef.current) return;
      const rect = elementRef.current?.getBoundingClientRect();
      if (!rect) return;

      totalClicksRef.current += 1;
      const nextCount = clickCount + 1;
      setClickCount(nextCount);
      if (clickResetTimerRef.current) clearTimeout(clickResetTimerRef.current);
      clickResetTimerRef.current = setTimeout(() => {
        setClickCount(0);
        if (!isLunatic) setIsAngry(false);
      }, 1500);

      if (nextCount >= SPAM_THRESHOLD) {
        setClickCount(0);
        if (hasRagedBeforeRef.current) {
          killReisen();
        } else {
          triggerLunaticRage();
        }
        return;
      }

      const relativeY = (clientY - rect.top) / rect.height;
      // A click is only a click. Reisen is flung exclusively by a real
      // press-drag-release gesture in finishPointer; tapping her never adds
      // an impulse.
      if (relativeY >= 0.2 && relativeY < 0.7) showDialogue("hit");
      else showDialogue("idle");
    },
    [clickCount, isLunatic, killReisen, showDialogue, triggerLunaticRage, updateVelocity],
  );

  const petAtCursor = useCallback(
    (clientX: number, clientY: number) => {
      if (isDraggingRef.current || isDyingRef.current) return;
      const rect = elementRef.current?.getBoundingClientRect();
      if (!rect) return;

      // Petting is deliberately restricted to the head, not just the upper
      // half of the sprite. Reset the rub distance outside this hit area so
      // movement across the rest of the screen cannot build up a pet.
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      const isOverHead =
        localX >= rect.width * 0.2 &&
        localX <= rect.width * 0.8 &&
        localY >= rect.height * 0.04 &&
        localY <= rect.height * 0.43;
      if (!isOverHead) {
        hoverMovementRef.current = 0;
        lastHoverRef.current = { x: clientX, y: clientY };
        return;
      }

      const dx = clientX - lastHoverRef.current.x;
      const dy = clientY - lastHoverRef.current.y;
      hoverMovementRef.current += Math.hypot(dx, dy);
      lastHoverRef.current = { x: clientX, y: clientY };
      if (hoverMovementRef.current < 18) return;
      hoverMovementRef.current = 0;
      setIsPetting(true);
      showDialogue("pet");
      if (petTimerRef.current) clearTimeout(petTimerRef.current);
      petTimerRef.current = setTimeout(() => setIsPetting(false), 600);
    },
    [showDialogue],
  );

  const finishPointer = useCallback(
    (event: PointerEvent) => {
      const pointer = pointerRef.current;
      if (!pointer.active) return;
      pointer.active = false;
      isDraggingRef.current = false;
      setIsDragging(false);

      const now = performance.now();
      const duration = now - pointer.startTime;
      const totalDistance = Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY);
      const wasQuick = duration < HOLD_TO_DROP_MS;
      const releaseSpeed = Math.hypot(pointer.releaseVx, pointer.releaseVy);
      const shouldFling = wasQuick && totalDistance > 45 && releaseSpeed > 6;

      if (shouldFling) {
        updateVelocity((current) => ({
          ...current,
          vx: Math.max(-32, Math.min(32, pointer.releaseVx * 2.2)),
          vy: Math.max(-32, Math.min(32, pointer.releaseVy * 2.2)),
          rotationSpeed: pointer.releaseVx * 3,
        }));
        showDialogue("thrown");
      } else {
        // A long hold intentionally becomes drag-and-drop: release her gently.
        updateVelocity((current) => ({ ...current, vx: 0, vy: 0, rotationSpeed: 0 }));
        if (totalDistance < 12 && duration < 650) handleTap(event.clientX, event.clientY);
      }
    },
    [handleTap, showDialogue, updateVelocity],
  );

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (isDyingRef.current) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture?.(event.pointerId);
      const current = positionRef.current;
      const now = performance.now();
      pointerRef.current = {
        active: true,
        startX: event.clientX,
        startY: event.clientY,
        startTime: now,
        offsetX: event.clientX - current.x,
        offsetY: event.clientY - current.y,
        lastX: event.clientX,
        lastY: event.clientY,
        lastTime: now,
        duration: 0,
        distance: 0,
        releaseVx: 0,
        releaseVy: 0,
      };
      isDraggingRef.current = true;
      setIsDragging(true);
      updatePosition({ x: event.clientX - (event.clientX - current.x), y: event.clientY - (event.clientY - current.y) });
      updateVelocity((previous) => ({ ...previous, vx: 0, vy: 0, rotationSpeed: 0 }));
      cursorRef.current = { x: event.clientX, y: event.clientY };
    },
    [updatePosition, updateVelocity],
  );

  const handleGlobalPointerMove = useCallback(
    (event: PointerEvent) => {
      cursorRef.current = { x: event.clientX, y: event.clientY };
      if (!pointerRef.current.active) {
        petAtCursor(event.clientX, event.clientY);
        return;
      }

      const pointer = pointerRef.current;
      const now = performance.now();
      const dx = event.clientX - pointer.lastX;
      const dy = event.clientY - pointer.lastY;
      const dt = Math.max(8, now - pointer.lastTime);
      const distance = Math.hypot(dx, dy);
      pointer.duration = now - pointer.startTime;
      pointer.distance += distance;
      pointer.releaseVx = (dx / dt) * 16.67;
      pointer.releaseVy = (dy / dt) * 16.67;
      pointer.lastX = event.clientX;
      pointer.lastY = event.clientY;
      pointer.lastTime = now;

      updatePosition({ x: event.clientX - pointer.offsetX, y: event.clientY - pointer.offsetY });
      activateTouchedTiles(event.clientX - pointer.offsetX, event.clientY - pointer.offsetY);
    },
    [activateTouchedTiles, petAtCursor, updatePosition],
  );

  useEffect(() => {
    window.addEventListener("pointermove", handleGlobalPointerMove);
    window.addEventListener("pointerup", finishPointer);
    window.addEventListener("pointercancel", finishPointer);
    return () => {
      window.removeEventListener("pointermove", handleGlobalPointerMove);
      window.removeEventListener("pointerup", finishPointer);
      window.removeEventListener("pointercancel", finishPointer);
    };
  }, [finishPointer, handleGlobalPointerMove]);

  useEffect(() => {
    if (!reisenFumo || isDying || isLunatic) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const act = () => {
      if (cancelled || isDraggingRef.current || isDyingRef.current) return;
      const roll = Math.random();
      if (roll < 0.14) {
        playIdleAction("listening");
        showDialogue("listening");
      } else if (roll < 0.28) {
        playIdleAction("saluting");
        showDialogue("saluting");
      } else if (roll < 0.58) {
        const direction = Math.random() > 0.5 ? 1 : -1;
        updateVelocity((current) => ({ ...current, vx: direction * (7 + Math.random() * 6), rotationSpeed: direction * (12 + Math.random() * 14) }));
        showDialogue("rolling");
      } else if (roll < 0.8) {
        updateVelocity((current) => ({ ...current, vx: (Math.random() - 0.5) * 10, vy: -17 - Math.random() * 9, rotationSpeed: (Math.random() - 0.5) * 30 }));
        showDialogue("jumping");
      } else {
        const current = positionRef.current;
        const cursor = cursorRef.current;
        const dx = cursor.x - (current.x + FUMO_SIZE / 2);
        const dy = cursor.y - (current.y + FUMO_SIZE / 2);
        const distance = Math.hypot(dx, dy);
        if (distance > 45) {
          updateVelocity((previous) => ({ ...previous, vx: (dx / distance) * (10 + Math.random() * 7), vy: -15 - Math.random() * 8, rotationSpeed: (dx / distance) * 25 }));
          showDialogue("jumping");
        }
      }
      timer = setTimeout(act, 7000 + Math.random() * 6000);
    };

    timer = setTimeout(act, 7000 + Math.random() * 6000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isDying, isLunatic, playIdleAction, reisenFumo, showDialogue, updateVelocity]);

  useEffect(() => {
    if (!reisenFumo || isDying) return;
    const gravity = 0.5;
    const friction = 0.96;
    const airFriction = 0.99;
    const bounce = 0.65;

    const animate = () => {
      if (isDyingRef.current) return;
      if (isDraggingRef.current) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      const currentPosition = positionRef.current;
      const currentVelocity = velocityRef.current;
      const boardRect = getBoardRect();
      let nextVx = currentVelocity.vx;
      let nextVy = currentVelocity.vy + gravity;
      let nextRotation = currentVelocity.rotation + currentVelocity.rotationSpeed;
      let nextRotationSpeed = currentVelocity.rotationSpeed;
      let nextX = currentPosition.x + nextVx;
      let nextY = currentPosition.y + nextVy;

      const onGround = nextY >= window.innerHeight - FUMO_SIZE - 10;
      const onBoard = Boolean(
        boardRect &&
          nextX + FUMO_SIZE > boardRect.left &&
          nextX < boardRect.right &&
          nextY + FUMO_SIZE >= boardRect.top &&
          currentPosition.y + FUMO_SIZE <= boardRect.top + 10 &&
          nextVy >= 0,
      );
      if (onGround) {
        nextY = window.innerHeight - FUMO_SIZE - 10;
        nextVy = Math.abs(nextVy) > 2 ? -nextVy * bounce : 0;
      } else if (onBoard && boardRect) {
        nextY = boardRect.top - FUMO_SIZE;
        nextVy = Math.abs(nextVy) > 2 ? -nextVy * bounce : 0;
        activateTouchedTiles(nextX, nextY);
      }

      const onSurface = onGround || onBoard;
      nextVx *= onSurface ? friction : airFriction;
      if (onSurface) {
        nextRotationSpeed = nextVx * 3;
        nextRotation *= 0.98;
      } else {
        nextRotationSpeed *= 0.92;
      }

      if (nextX < 0) {
        nextX = 0;
        nextVx = -nextVx * bounce;
      } else if (nextX > window.innerWidth - FUMO_SIZE) {
        nextX = window.innerWidth - FUMO_SIZE;
        nextVx = -nextVx * bounce;
      }
      if (nextY < 0) {
        nextY = 0;
        nextVy = -nextVy * bounce;
      }

      const nextVelocity = { vx: nextVx, vy: nextVy, rotation: nextRotation, rotationSpeed: nextRotationSpeed };
      velocityRef.current = nextVelocity;
      setVelocity(nextVelocity);
      updatePosition({ x: nextX, y: nextY });
      activateTouchedTiles(nextX, nextY);
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [activateTouchedTiles, getBoardRect, isDying, reisenFumo, updatePosition]);

  useEffect(() => {
    return () => {
      if (dialogueTimerRef.current) clearTimeout(dialogueTimerRef.current);
      if (petTimerRef.current) clearTimeout(petTimerRef.current);
      if (deathTimerRef.current) clearTimeout(deathTimerRef.current);
      if (lunaticTimerRef.current) clearTimeout(lunaticTimerRef.current);
      if (clickResetTimerRef.current) clearTimeout(clickResetTimerRef.current);
      if (idleActionTimerRef.current) clearTimeout(idleActionTimerRef.current);
    };
  }, []);

  if (!reisenFumo) return null;

  return (
    <>
      <div
        ref={elementRef}
        role="button"
        tabIndex={0}
        aria-label="Reisen Fumo. Drag, pet, or click her."
        aria-grabbed={isDragging}
        className={`fixed z-[9999] select-none touch-none cursor-grab active:cursor-grabbing ${isDragging ? "fumo-dragging" : ""}`}
        style={{
          left: position.x,
          top: position.y,
          transform: `rotate(${velocity.rotation}deg) scale(${scale})`,
          transformOrigin: "center center",
          opacity: isDying ? 0.78 : 1,
        }}
        onPointerDown={handlePointerDown}
        onPointerEnter={(event) => {
          lastHoverRef.current = { x: event.clientX, y: event.clientY };
          hoverMovementRef.current = 0;
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") handleTap(position.x + FUMO_SIZE / 2, position.y + FUMO_SIZE / 2);
        }}
      >
        {dialogue && !isExploding && (
          <div
            className={`fumo-speech absolute -top-[88px] left-1/2 min-w-[170px] max-w-[250px] -translate-x-1/2 rounded-2xl px-3 py-2 text-center shadow-xl ${
              isDying || isLunatic
                ? "border border-red-300 bg-slate-950 text-red-100"
                : isPetting
                  ? "border border-pink-200 bg-pink-50 text-pink-900"
                  : "border border-violet-200 bg-white text-slate-800"
            }`}
            style={{ transform: `translateX(-50%) rotate(${-velocity.rotation}deg)` }}
          >
            <div className={`mb-0.5 flex items-center justify-center gap-1 text-[9px] font-black uppercase tracking-[0.2em] ${isDying || isLunatic ? "text-red-400" : "text-violet-500"}`}>
              <span>{isLunatic ? "LUNATIC MODE" : "REISEN"}</span>
              <span aria-hidden="true">•</span>
              <span>{isPetting ? "PET" : isDying ? "RIP" : "FUMO"}</span>
            </div>
            <div className="text-xs font-bold leading-tight">{dialogue}</div>
            <div className={`fumo-speech-tail absolute left-1/2 top-full -translate-x-1/2 border-x-[7px] border-t-[8px] border-x-transparent ${isDying || isLunatic ? "border-t-slate-950" : isPetting ? "border-t-pink-50" : "border-t-white"}`} />
          </div>
        )}

        {clickCount > 0 && !isDying && (
          <div className="absolute -bottom-5 left-1/2 w-16 -translate-x-1/2 overflow-hidden rounded-full bg-black/20 p-0.5">
            <div className={`h-1 rounded-full transition-all ${isAngry ? "bg-red-500" : "bg-pink-400"}`} style={{ width: `${Math.min(100, (clickCount / SPAM_THRESHOLD) * 100)}%` }} />
          </div>
        )}

        {!isExploding && (
          <div className="relative">
            <img
              src={publicAssetUrl("/reisen_fumo.png")}
              alt="Reisen Fumo"
               className={`w-[100px] h-auto pointer-events-none ${isPetting ? "fumo-petted" : ""} ${isLunatic ? "fumo-lunatic" : ""} ${idleAction === "listening" ? "fumo-listening" : ""} ${idleAction === "saluting" ? "fumo-saluting" : ""}`}
              style={{ filter: isDying ? "grayscale(1) brightness(0.5)" : isLunatic ? "saturate(1.35) contrast(1.1)" : isAngry ? "saturate(1.2)" : "none" }}
              draggable={false}
            />
            {isLunatic && (
              <div className="pointer-events-none absolute inset-0">
                <span className="lunatic-eye left-[28px] top-[62px]" />
                <span className="lunatic-eye left-[59px] top-[62px]" />
                <span className="absolute -inset-3 rounded-full border border-red-500/50 animate-ping" />
              </div>
            )}
          </div>
        )}

        {isExploding && (
          <div className="absolute left-1/2 top-1/2 h-2 w-2">
            {fluffPieces.map((piece) => (
              <span
                key={piece.id}
                className="fluff-piece"
                style={{
                  "--fluff-x": `${piece.x}px`,
                  "--fluff-y": `${piece.y}px`,
                  "--fluff-r": `${piece.rotate}deg`,
                  animationDelay: `${piece.delay}s`,
                } as React.CSSProperties}
              >
                ✦
              </span>
            ))}
            <span className="absolute -left-8 -top-8 text-5xl animate-ping">💥</span>
          </div>
        )}
      </div>

      {contactBursts.map((burst) => (
        <div
          key={burst.id}
          className={`pointer-events-none fixed z-[10000] -translate-x-1/2 -translate-y-1/2 text-xl font-black ${burst.mine ? "text-red-500" : "text-violet-400"}`}
          style={{ left: burst.x, top: burst.y }}
        >
          {burst.mine ? "💥" : "✦"}
        </div>
      ))}

      <style>{`
        .fumo-speech {
          animation: fumoSpeechIn .18s ease-out both;
          backdrop-filter: blur(8px);
        }
        .fumo-speech-tail { filter: drop-shadow(0 1px 0 rgba(0,0,0,.08)); }
        .fumo-dragging img { filter: brightness(1.08) saturate(1.1) drop-shadow(0 12px 10px rgba(76,29,149,.25)); }
        .fumo-petted { animation: fumoPet .3s ease-in-out infinite alternate; }
        .fumo-lunatic { animation: fumoLunatic .22s ease-in-out infinite alternate; }
        .fumo-listening { animation: fumoListen 1.5s ease-in-out both; }
        .fumo-saluting { animation: fumoSalute 1.5s ease-in-out both; }
        .lunatic-eye {
          position: absolute;
          width: 10px;
          height: 7px;
          border-radius: 50%;
          background: #ff163d;
          box-shadow: 0 0 5px 2px rgba(255,0,40,.95), 0 0 12px 4px rgba(255,0,40,.55);
          animation: lunaticEyePulse .18s ease-in-out infinite alternate;
        }
        .fluff-piece {
          position: absolute;
          left: 0;
          top: 0;
          color: #f7eafa;
          font-size: 22px;
          text-shadow: 0 0 5px rgba(255,255,255,.9);
          animation: fluffBurst .9s cubic-bezier(.15,.8,.3,1) both;
        }
        @keyframes fumoSpeechIn {
          from { opacity: 0; transform: translateX(-50%) translateY(8px) scale(.9); }
          to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
        }
        @keyframes fumoPet {
          from { transform: translateY(0) rotate(-2deg); }
          to { transform: translateY(-3px) rotate(2deg); }
        }
        @keyframes fumoLunatic {
          from { transform: translateX(-1px) rotate(-1deg); }
          to { transform: translateX(1px) rotate(1deg); }
        }
        @keyframes fumoListen {
          0%, 100% { transform: translateX(0) rotate(0); }
          25% { transform: translateX(-2px) rotate(-5deg); }
          55% { transform: translateX(2px) rotate(4deg); }
          75% { transform: translateX(-1px) rotate(-2deg); }
        }
        @keyframes fumoSalute {
          0%, 100% { transform: translateY(0) rotate(0); }
          28% { transform: translateY(-4px) rotate(3deg); }
          55% { transform: translateY(-2px) rotate(-2deg); }
          78% { transform: translateY(-1px) rotate(1deg); }
        }
        @keyframes lunaticEyePulse {
          from { opacity: .65; transform: scale(.85); }
          to { opacity: 1; transform: scale(1.15); }
        }
        @keyframes fluffBurst {
          0% { opacity: 1; transform: translate(0, 0) scale(.4) rotate(0); }
          100% { opacity: 0; transform: translate(var(--fluff-x), var(--fluff-y)) scale(1.4) rotate(var(--fluff-r)); }
        }
      `}</style>
    </>
  );
}