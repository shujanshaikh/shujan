import { useEffect, useId, useRef } from "react"
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

import { metalClickSound } from "@/lib/metal-click"
import { useSound } from "@/hooks/use-sound"

/**
 * SS monogram with a cursor-tracking spotlight gradient and tactile press.
 * Built on @ncdai/spotlight-logo — artwork swapped for Shujan Shaikh initials.
 */
export function SpotlightLogo() {
  const id = useId()
  const ids = {
    left: `ss-left-${id}`,
    right: `ss-right-${id}`,
    hatch: `ss-hatch-${id}`,
    spotlight: `ss-spotlight-${id}`,
    glow: `ss-glow-${id}`,
  }

  const ref = useRef<SVGSVGElement>(null)
  const [play] = useSound(metalClickSound, { volume: 0.38 })

  const shouldReduceMotion = useReducedMotion()
  const isInView = useInView(ref, { margin: "80px" })

  const mouseX = useMotionValue(0.5)
  const mouseY = useMotionValue(0.5)

  const cx = useSpring(useTransform(mouseX, [0, 1], [0, 556]), {
    stiffness: 290,
    damping: 30,
    mass: 0.1,
  })

  const cy = useSpring(useTransform(mouseY, [0, 1], [0, 360]), {
    stiffness: 290,
    damping: 30,
    mass: 0.1,
  })

  useEffect(() => {
    if (shouldReduceMotion || !isInView) return
    if (window.matchMedia("(hover: none)").matches) return

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX / window.innerWidth)
      mouseY.set(e.clientY / window.innerHeight)
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [shouldReduceMotion, isInView, mouseX, mouseY])

  return (
    <motion.svg
      ref={ref}
      className="h-auto w-full touch-manipulation select-none"
      viewBox="0 0 556 360"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="SS monogram"
      initial="rest"
      whileTap="pressed"
      onTap={() => play()}
    >
      <title>SS</title>
      <defs>
        <path
          id={ids.left}
          d="M18 34H256V98H96V132H256V310H18V246H178V198H18Z"
        />
        <path
          id={ids.right}
          d="M300 34H538V98H378V132H538V310H300V246H460V198H300Z"
        />
        <pattern
          id={ids.hatch}
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(24)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="9"
            stroke="var(--foreground)"
            strokeOpacity="0.14"
            strokeWidth="2"
          />
        </pattern>
        <motion.radialGradient
          id={ids.spotlight}
          cx={cx}
          cy={cy}
          r="190"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="var(--primary)" />
          <stop offset="0.42" stopColor="var(--primary)" stopOpacity="0.78" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
        </motion.radialGradient>
        <motion.radialGradient
          id={ids.glow}
          cx={cx}
          cy={cy}
          r="220"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="var(--primary)" stopOpacity="0.22" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
        </motion.radialGradient>
      </defs>

      {/* Soft construction mesh */}
      <g fill="none" stroke="var(--foreground)" strokeOpacity="0.1">
        <path d="M18 18H538M18 342H538M8 70H548M8 290H548" />
        <path d="M70 8V352M278 8V352M486 8V352" strokeDasharray="2 10" />
        <circle cx="278" cy="180" r="148" />
        <circle cx="278" cy="180" r="126" strokeDasharray="4 12" />
        <circle cx="278" cy="180" r="100" strokeOpacity="0.06" />
      </g>

      {/* Depth shadow */}
      <g
        transform="translate(0 14)"
        fill="color-mix(in srgb, var(--foreground) 10%, var(--background))"
        stroke="var(--foreground)"
        strokeOpacity="0.16"
        strokeWidth="10"
        strokeLinejoin="round"
      >
        <use href={`#${ids.left}`} />
        <use href={`#${ids.right}`} />
      </g>

      {/* Pressable face */}
      <motion.g
        variants={{
          rest: { y: 0, scale: 1 },
          pressed: { y: 12, scale: 0.985 },
        }}
        transition={{ type: "spring", stiffness: 250, damping: 17, mass: 0.48 }}
        style={{ transformOrigin: "278px 180px" }}
      >
        <g
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeOpacity="0.18"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <use href={`#${ids.left}`} />
          <use href={`#${ids.right}`} />
        </g>
        <g fill={`url(#${ids.hatch})`}>
          <use href={`#${ids.left}`} />
          <use href={`#${ids.right}`} />
        </g>
        <g
          fill={`url(#${ids.glow})`}
          stroke={`url(#${ids.spotlight})`}
          strokeWidth="5"
          strokeLinejoin="round"
        >
          <use href={`#${ids.left}`} />
          <use href={`#${ids.right}`} />
        </g>
      </motion.g>

      {/* Corner registration marks */}
      <g fill="var(--primary)">
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="535" y="339" width="7" height="7" rx="1.5" />
      </g>
    </motion.svg>
  )
}
