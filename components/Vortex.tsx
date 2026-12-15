"use client";
import { useEffect, useRef } from "react";
import { vertex, fragment } from "./vortexShaders";

export default function Vortex() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    // Compile the shader only when the footer first comes near the screen.
    const canvas = ref.current!;
    let stop: (() => void) | undefined;
    const gate = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        gate.disconnect();
        stop = start(canvas);
      },
      { rootMargin: "400px 0px" },
    );
    gate.observe(canvas);
    return () => {
      gate.disconnect();
      stop?.();
    };
  }, []);
  return <canvas aria-hidden className="vortex" ref={ref} />;
}

function start(canvas: HTMLCanvasElement) {
  {
    const footer = canvas.parentElement!;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const time = uniform("u_time"),
      ratio = uniform("u_ratio"),
      pointer = uniform("u_pointer_position"),
      scroll = uniform("u_scroll_progress");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let x = 0.5,
      y = 0.5,
      targetX = 0.5,
      targetY = 0.5,
      frame = 0,
      visible = false;
    function move(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      targetX = (event.clientX - rect.left) / rect.width;
      targetY = 1 - (event.clientY - rect.top) / rect.height;
    }
    const draw = (now: number) => {
      x += (targetX - x) * 0.11;
      y += (targetY - y) * 0.11;
      gl.uniform1f(time, reduced.matches ? 0 : now * 0.55);
      gl.uniform2f(pointer, x, y);
      gl.uniform1f(
        scroll,
        reduced.matches
          ? 0
          : 1 - canvas.getBoundingClientRect().top / innerHeight,
      );
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const scale = Math.min(devicePixelRatio, 1.5, 1250 / canvas.clientWidth);
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(ratio, canvas.width / canvas.height);
      draw(performance.now());
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    const resize = new ResizeObserver(sync);
    resize.observe(canvas);
    footer.addEventListener("pointermove", move);
    footer.addEventListener("pointerdown", move);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      footer.removeEventListener("pointermove", move);
      footer.removeEventListener("pointerdown", move);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }
}
