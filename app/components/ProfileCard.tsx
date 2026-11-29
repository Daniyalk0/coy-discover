import { Heart, MapPin, X } from "lucide-react";
import Image from "next/image";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
  type Variants,
} from "framer-motion";

export type DiscoverProfile = {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string;
  interests: string[];
};

type ProfileCardProps = {
  profile: DiscoverProfile;
  isProcessing: boolean;
  onSwipe: (action: SwipeAction) => void;
};

export type SwipeAction = "LIKE" | "PASS";

const SWIPE_THRESHOLD = 100;
const SWIPE_FLICK_DISTANCE = 40;
const SWIPE_FLICK_VELOCITY = 650;
const cardVariants = {
  initial: { opacity: 0, y: 18, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 280, damping: 26 },
  },
  exit: (direction: 1 | -1) => ({
    opacity: 0,
    x: direction * 520,
    rotate: direction * 12,
    transition: { duration: 0.24, ease: [0.4, 0, 1, 1] },
  }),
} satisfies Variants;

export default function ProfileCard({
  profile,
  isProcessing,
  onSwipe,
}: ProfileCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-9, 0, 9]);
  const imageX = useTransform(x, [-220, 220], [14, -14]);
  const imageScale = useTransform(x, [-220, 0, 220], [1.08, 1.035, 1.08]);
  const likeOpacity = useTransform(x, [12, 88], [0, 1]);
  const passOpacity = useTransform(x, [-88, -12], [1, 0]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (isProcessing) return;

    if (
      info.offset.x >= SWIPE_THRESHOLD ||
      (info.offset.x >= SWIPE_FLICK_DISTANCE &&
        info.velocity.x >= SWIPE_FLICK_VELOCITY)
    ) {
      onSwipe("LIKE");
      return;
    }

    if (
      info.offset.x <= -SWIPE_THRESHOLD ||
      (info.offset.x <= -SWIPE_FLICK_DISTANCE &&
        info.velocity.x <= -SWIPE_FLICK_VELOCITY)
    ) {
      onSwipe("PASS");
      return;
    }

    void animate(x, 0, { type: "spring", stiffness: 400, damping: 30 });
  };

  return (
    <motion.article
      variants={cardVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      drag={isProcessing ? false : "x"}
      dragDirectionLock
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      dragMomentum={false}
      whileDrag={{ scale: 1.015 }}
      onDragEnd={handleDragEnd}
      style={{ x, rotate, touchAction: "pan-y" }}
      className="w-full max-w-sm shrink-0 overflow-hidden rounded-md border-2 border-charcoal bg-white shadow-hard"
    >
      <div className="relative aspect-[3/2] w-full overflow-hidden border-b-2 border-charcoal bg-input-surface md:aspect-[16/10]">
        <motion.div
          className="absolute inset-0"
          style={{ x: imageX, scale: imageScale }}
        >
          <Image
            src={profile.photo}
            alt={`${profile.name}, age ${profile.age}`}
            fill
            unoptimized
            draggable={false}
            sizes="(max-width: 384px) 100vw, 384px"
            className="object-cover"
          />
        </motion.div>

        <motion.div
          style={{ opacity: likeOpacity }}
          className="pointer-events-none absolute right-4 top-4 rotate-6 rounded-md border-2 border-charcoal bg-accent px-4 py-2 text-lg font-black tracking-[0.12em] text-charcoal shadow-hard"
          aria-hidden="true"
        >
          LIKE
        </motion.div>
        <motion.div
          style={{ opacity: passOpacity }}
          className="pointer-events-none absolute left-4 top-4 -rotate-6 rounded-md border-2 border-charcoal bg-white px-4 py-2 text-lg font-black tracking-[0.12em] text-charcoal shadow-hard"
          aria-hidden="true"
        >
          PASS
        </motion.div>
      </div>

      <div className="px-4 py-[18px] sm:p-5 md:p-4">
        <div className="flex items-baseline gap-2">
          <h2 className="min-w-0 truncate text-2xl font-bold leading-tight tracking-tight text-charcoal">
            {profile.name}
          </h2>
          <span className="shrink-0 text-xl font-bold text-accent">
            {profile.age}
          </span>
        </div>

        <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-charcoal/70">
          <MapPin size={15} strokeWidth={2.25} aria-hidden="true" />
          {profile.city}
        </p>

        <p className="mt-3 line-clamp-2 text-sm leading-5 text-charcoal sm:text-base sm:leading-6 md:mt-2 md:text-sm md:leading-5">
          {profile.bio}
        </p>

        {profile.interests.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5 md:mt-2" aria-label="Interests">
            {profile.interests.slice(0, 3).map((interest) => (
              <li
                key={interest}
                className="rounded-sm border-2 border-charcoal bg-input-surface px-2 py-0.5 text-xs font-semibold text-charcoal"
              >
                {interest}
              </li>
            ))}
            {profile.interests.length > 3 && (
              <li className="rounded-sm border-2 border-charcoal bg-input-surface px-2 py-0.5 text-xs font-semibold text-charcoal">
                +{profile.interests.length - 3}
              </li>
            )}
          </ul>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3 md:mt-3">
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => onSwipe("PASS")}
            className="hard-shadow-control flex min-h-11 items-center justify-center gap-2 border-2 border-charcoal bg-white px-3 text-sm font-bold text-charcoal md:hover:bg-input-surface disabled:cursor-not-allowed disabled:opacity-60"
            aria-label={`Pass on ${profile.name}`}
          >
            <X size={18} strokeWidth={2.5} aria-hidden="true" />
            PASS
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => onSwipe("LIKE")}
            className="hard-shadow-control flex min-h-11 items-center justify-center gap-2 border-2 border-charcoal bg-accent px-3 text-sm font-bold text-charcoal md:hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            aria-label={`Like ${profile.name}`}
          >
            <Heart size={18} strokeWidth={2.5} aria-hidden="true" />
            LIKE
          </button>
        </div>
      </div>
    </motion.article>
  );
}
