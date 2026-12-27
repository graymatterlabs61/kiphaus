"use client"

import { useEffect, useRef } from "react"
import type { MotionValue } from "motion/react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`

// Domain-warped noise. The bank rises from the bottom edge as `S` grows, over
// a resting layer that never fully leaves.
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 R;
uniform float T, S, N;
out vec4 O;
// Integer hash: a float one rounds differently in neighbouring cells on some
// GPUs, which draws hard edges through the fog.
float hash(vec2 p) {
  uvec2 q = uvec2(ivec2(p)) * uvec2(1597334673u, 3812015801u);
  return float((q.x ^ q.y) * 1597334673u) / 4294967295.;
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = .5, s = 0.;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  p = mat2(.8, .6, -.6, .8) * p + 5.3;
  for (int i = 0; i < 5; i++) { s += a * noise(p); p = m * p; a *= .5; }
  return s;
}
void main() {
  vec2 uv = gl_FragCoord.xy / R;
  uv.y = 1. - uv.y;
  vec2 p = vec2(uv.x * R.x / R.y, uv.y);
  float t = T * .05;
  vec2 w = vec2(fbm(p * 1.3 + vec2(t, -t * .6)), fbm(p * 1.3 + vec2(-t * .8, t) + 7.));
  float d = fbm(p * 1.9 + w * 1.7 + vec2(t * 1.6, -t * 1.1));
  float low = smoothstep(.74, 1.02, uv.y + (d - .5) * .34);
  float wisps = smoothstep(.5, .78, d) * smoothstep(.3, .55, uv.y) * .16;
  float front = 1.06 - S * 1.02;
  float bank = smoothstep(front - .02, front + .3, uv.y + (d - .5) * .55);
  float haze = S * (.35 + .55 * d);
  float a = clamp(max(low + wisps, max(bank * .97, haze)), 0., 1.);
  vec3 day = mix(vec3(.965, .845, .775), vec3(1., .965, .935), smoothstep(.2, .72, d));
  vec3 night = mix(vec3(.11, .086, .094), vec3(.33, .25, .285), smoothstep(.25, .8, d));
  O = vec4(mix(day, night, N) * a, a);
}`

/**
 * Live fog over whatever sits behind it. `cover` runs from 1 (buried) to 0
 * (clear), as a number or a scroll-linked MotionValue. The eased value is also
 * written to the parent as `--fog`, so siblings can move with it. In a rounded
 * scene, clip the picture 1px inside the edge, or it shows as a line there.
 */
export function Fog({
  cover,
  className,
}: {
  cover: number | MotionValue<number>
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const coverRef = useRef(cover)
  const night = useRef(0)
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    coverRef.current = cover
  }, [cover])

  useEffect(() => {
    // A token, not the theme name: the landing page stays light in dark mode.
    if (ref.current)
      night.current = Number(
        getComputedStyle(ref.current).getPropertyValue("--night")
      )
  }, [resolvedTheme])

  useEffect(() => {
    const canvas = ref.current!
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    const target = () =>
      typeof coverRef.current === "number"
        ? coverRef.current
        : coverRef.current.get()

    const gl = canvas.getContext("webgl2", { antialias: false })
    let uniform: (name: string) => WebGLUniformLocation | null = () => null
    if (gl) {
      const program = gl.createProgram()
      for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, FRAGMENT],
      ] as const) {
        const shader = gl.createShader(type)!
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        gl.attachShader(program, shader)
      }
      gl.linkProgram(program)
      gl.useProgram(program)
      uniform = (name) => gl.getUniformLocation(program, name)
    } else {
      // No WebGL: a flat veil that still follows `cover`.
      canvas.style.background = "var(--background)"
      canvas.style.opacity = "calc(var(--fog) * .8)"
    }
    const [R, T, S, N] = ["R", "T", "S", "N"].map(uniform)

    let raf = 0
    let eased = target()
    let drawn = ""
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      eased = still.matches ? target() : eased + (target() - eased) * 0.07
      canvas.parentElement!.style.setProperty("--fog", eased.toFixed(4))
      if (!gl) return

      // Fog is soft, so a small buffer scaled up by CSS looks the same.
      const width = Math.round(Math.min(canvas.clientWidth, 960))
      const height = Math.round(
        (width * canvas.clientHeight) / Math.max(canvas.clientWidth, 1)
      )
      const time = still.matches ? 40 : now / 1000
      const key = `${width} ${height} ${time} ${eased} ${night.current}`
      if (key === drawn) return
      drawn = key
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      gl.uniform2f(R, width, height)
      gl.uniform1f(T, time)
      gl.uniform1f(S, eased)
      gl.uniform1f(N, night.current)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting) raf = requestAnimationFrame(frame)
    })
    observer.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none absolute size-full", className)}
    />
  )
}
