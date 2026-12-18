// Compose measured browser captures into a fixed-size video. Metadata and the
// preview are rendered together, so resizing cannot crop or desync the readout.
import assert from "node:assert/strict";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  existsSync,
} from "node:fs";
import { dirname, join, parse, relative } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "playwright";

const canvas = { width: 1920, height: 1200 };
const fps = 10;
const boundaries = [768, 1024, 1280, 1441, 1920];
const pixels = (n) => Math.round(n * 10) / 10;

function encoderPath() {
  if (process.env.S2A_FFMPEG_PATH) return process.env.S2A_FFMPEG_PATH;
  // Use the encoder installed with Playwright, without importing private APIs.
  for (
    let folder = dirname(chromium.executablePath());
    folder !== parse(folder).root;
    folder = dirname(folder)
  ) {
    const versions = readdirSync(folder)
      .filter((n) => /^ffmpeg-\d+$/.test(n))
      .sort((a, b) => Number(b.slice(7)) - Number(a.slice(7)));
    for (const version of versions) {
      const binary =
        process.platform === "darwin"
          ? "ffmpeg-mac"
          : process.platform === "win32"
            ? "ffmpeg-win64.exe"
            : "ffmpeg-linux";
      const candidate = join(folder, version, binary);
      if (existsSync(candidate)) return candidate;
    }
  }
  throw new Error("Install Playwright's ffmpeg or set S2A_FFMPEG_PATH.");
}

function describeBoundary(before, after) {
  const changes = [];
  if (before.block.height !== after.block.height)
    changes.push(
      `Height ${pixels(before.block.height)} → ${pixels(after.block.height)} px`,
    );
  if (
    before.blockPadding[0] !== after.blockPadding[0] ||
    before.blockPadding[2] !== after.blockPadding[2]
  )
    changes.push(
      `top / bottom padding ${parseFloat(before.blockPadding[0])} / ${parseFloat(before.blockPadding[2])} → ${parseFloat(after.blockPadding[0])} / ${parseFloat(after.blockPadding[2])} px`,
    );
  if (before.navDirection !== after.navDirection)
    changes.push(
      `links ${before.navDirection === "column" ? "stacked" : "in a row"} → ${after.navDirection === "column" ? "stacked" : "in a row"}`,
    );
  if (before.headingSize !== after.headingSize)
    changes.push(
      `heading ${parseFloat(before.headingSize)} → ${parseFloat(after.headingSize)} px`,
    );
  if (before.heading.x !== after.heading.x)
    changes.push(
      `content edge ${pixels(before.heading.x)} → ${pixels(after.heading.x)} px`,
    );
  if (!changes.length)
    return "No change in this hero’s height, padding, link direction, or heading size.";
  return changes.join("; ") + ".";
}

export async function captureResponsiveRecording({
  browser,
  page,
  measure,
  out,
  revision,
  fontCss,
}) {
  const folder = join(out, "recording");
  mkdirSync(folder, { recursive: true });
  const widths = [
    ...new Set([
      ...Array.from({ length: 45 }, (_, i) =>
        Math.round(375 + ((2560 - 375) * i) / 44),
      ),
      ...boundaries.flatMap((w) => [w - 1, w]),
    ]),
  ].sort((a, b) => a - b);
  const samples = [];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1200 });
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    );
    const measurement = await measure();
    assert.equal(measurement.viewport, width);
    assert.ok(measurement.photoLoaded, `Unloaded image at ${width}px`);
    const bounds = await page.evaluate(() => {
      const section = document.querySelector(".section");
      const box = section.getBoundingClientRect();
      const descendants = [
        ...section.querySelectorAll(".content, .jump-links, h2"),
      ].map((n) => n.getBoundingClientRect());
      return {
        x: Math.max(0, box.x),
        y: Math.max(0, box.y),
        width: Math.ceil(
          Math.max(box.width, document.documentElement.scrollWidth),
        ),
        height: Math.ceil(
          Math.max(box.bottom, ...descendants.map((r) => r.bottom)) - box.y,
        ),
      };
    });
    const source = join(folder, `source-${width}.png`);
    await page.screenshot({
      path: source,
      clip: bounds,
      animations: "disabled",
    });
    samples.push({ width, measurement, bounds, source });
  }
  const tokenCss = [
    "tokens.primitives.css",
    "tokens.semantic.css",
    "tokens.semantic.light.css",
  ]
    .map((file) =>
      readFileSync(join("dist/packages/tokens/css/dev", file), "utf8"),
    )
    .join("\n");
  const css = readFileSync(
    "packages/validators/reports/responsive-recording.css",
    "utf8",
  );
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><base href="${new URL(page.url()).origin}/"><style>${tokenCss}\n${fontCss}\n${css}</style><title>Rich Content responsive measurements</title>
  <body><header><h1>Rich Content / Jump Links</h1><span class="muted">Local Milo fixture · ${revision.slice(0, 7)}</span></header>
  <div class="metrics">
    <div class="metric"><div class="label">Browser width · CSS pixels</div><div class="value"><strong id="width"></strong><span>px</span></div></div>
    <div class="metric"><div class="label">Block height</div><div class="value"><strong id="height"></strong><span>px</span></div></div>
    <div class="metric"><div class="label">Padding · top / bottom</div><div class="value"><strong id="padding"></strong><span>px</span></div></div>
    <div class="metric"><div class="label">Content left edge</div><div class="value"><strong id="edge"></strong><span>px</span></div></div>
    <div class="metric"><div class="label">Jump links</div><div class="value"><strong id="links"></strong></div></div>
  </div><div class="event"><strong id="event-title"></strong><span id="event-detail"></span></div>
  <div class="stage"><img id="preview" alt="Entire Rich Content block at the measured browser width"></div>
  <footer><span id="scale"></span><span id="band"></span></footer></body></html>`;
  const displayContext = await browser.newContext({
    viewport: canvas,
    deviceScaleFactor: 1,
    locale: "en-US",
  });
  const display = await displayContext.newPage();
  const displayErrors = [];
  display.on("pageerror", (error) => displayErrors.push(error.message));
  const frames = [];
  try {
    await display.setContent(html, { waitUntil: "networkidle" });
    await display.evaluate(() => document.fonts.ready);
    const stage = await display.locator(".stage").evaluate((n) => {
      const s = getComputedStyle(n);
      return {
        width:
          n.clientWidth -
          parseFloat(s.paddingLeft) -
          parseFloat(s.paddingRight) -
          4,
        height:
          n.clientHeight -
          parseFloat(s.paddingTop) -
          parseFloat(s.paddingBottom) -
          4,
      };
    });
    const scale =
      Math.floor(
        100 *
          Math.min(
            stage.width / Math.max(...samples.map((s) => s.bounds.width)),
            stage.height / Math.max(...samples.map((s) => s.bounds.height)),
            1,
          ),
      ) / 100;
    assert.ok(scale > 0, "No room for the preview");
    for (const sample of samples) {
      const { width, measurement: m } = sample;
      const current = boundaries.filter((b) => b <= width).at(-1);
      const beforeBoundary = boundaries.find((b) => b - 1 === width);
      let title = "Mobile base · no width query";
      let detail =
        "The width above is the actual browser viewport. The entire block stays in view.";
      if (beforeBoundary) {
        title = `${width} px · one pixel before ${beforeBoundary} px`;
        detail =
          "Pause here to compare with the next frame. The preview scale stays unchanged.";
      } else if (current) {
        title = `${current} px · ${[768, 1280, 1441].includes(current) ? "Will’s standard boundary" : "Milo’s additional breakpoint"}${width === current ? " · crossed now" : " · most recent crossing"}`;
        detail = describeBoundary(
          samples.find((s) => s.width === current - 1).measurement,
          samples.find((s) => s.width === current).measurement,
        );
      }
      if (width === 2560) {
        title = "2560 px · end of the responsive sweep";
        detail =
          "Full block visible at the widest captured viewport. The last height change occurred at 1920 px.";
      }
      const data = {
        image: `data:image/png;base64,${readFileSync(sample.source).toString("base64")}`,
        width,
        height: pixels(m.block.height),
        padding: `${parseFloat(m.blockPadding[0])} / ${parseFloat(m.blockPadding[2])}`,
        edge: pixels(m.heading.x),
        links: m.navDirection === "column" ? "Stacked" : "Row",
        title,
        detail,
        imageWidth: sample.bounds.width * scale,
        imageHeight: sample.bounds.height * scale,
        scale: `Preview at ${Math.round(scale * 100)}% · same scale throughout · full block visible`,
        band: `Will’s band: ${width < 768 ? "SM" : width < 1280 ? "MD" : width < 1441 ? "LG" : "XL"} · 768 / 1280 / 1441 px`,
      };
      const validation = await display.evaluate(async (data) => {
        const decoded = new Image();
        decoded.src = data.image;
        await decoded.decode();
        const preview = document.querySelector("#preview");
        preview.src = decoded.src;
        preview.style.width = `${data.imageWidth}px`;
        preview.style.height = `${data.imageHeight}px`;
        for (const key of [
          "width",
          "height",
          "padding",
          "edge",
          "links",
          "scale",
          "band",
        ])
          document.getElementById(key).textContent = data[key];
        document.getElementById("event-title").textContent = data.title;
        document.getElementById("event-detail").textContent = data.detail;
        await new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        );
        const rect = (n) => {
          const r = n.getBoundingClientRect();
          return {
            x: r.x,
            y: r.y,
            right: r.right,
            bottom: r.bottom,
            width: r.width,
            height: r.height,
          };
        };
        const readout = rect(document.querySelector(".metrics")),
          image = rect(preview),
          stage = rect(document.querySelector(".stage"));
        return {
          widthText: document.querySelector("#width").textContent,
          readout,
          image,
          stage,
          sourceImage: {
            width: preview.naturalWidth,
            height: preview.naturalHeight,
          },
          clippedText: [
            ...document.querySelectorAll(".metric, .event, footer"),
          ].some(
            (n) =>
              n.scrollWidth > n.clientWidth || n.scrollHeight > n.clientHeight,
          ),
          canvasOverflow:
            document.documentElement.scrollWidth > innerWidth ||
            document.documentElement.scrollHeight > innerHeight,
        };
      }, data);
      assert.equal(validation.widthText, String(width));
      assert.ok(
        !validation.clippedText && !validation.canvasOverflow,
        `Overlay clipped at ${width}px`,
      );
      assert.ok(
        validation.readout.x >= 0 &&
          validation.readout.right <= canvas.width &&
          validation.readout.y >= 0 &&
          validation.readout.bottom <= canvas.height,
        `Readout off-canvas at ${width}px`,
      );
      assert.ok(
        validation.image.x >= validation.stage.x &&
          validation.image.right <= validation.stage.right &&
          validation.image.y >= validation.stage.y &&
          validation.image.bottom <= validation.stage.bottom,
        `Preview clipped at ${width}px`,
      );
      assert.ok(
        validation.readout.bottom < validation.image.y,
        "Readout overlaps the block",
      );
      const frame = join(folder, `labelled-${width}.png`);
      await display.screenshot({ path: frame });
      const encodingFrame = join(folder, `labelled-${width}.jpg`);
      // Playwright's minimal ffmpeg decodes MJPEG, not PNG.
      await display.screenshot({
        path: encodingFrame,
        type: "jpeg",
        quality: 100,
      });
      const duration =
        width === 375 || width === 2560
          ? 3
          : boundaries.includes(width)
            ? 4
            : beforeBoundary
              ? 2
              : 0.2;
      frames.push({
        width,
        duration,
        image: relative(out, frame),
        encodingImage: relative(out, encodingFrame),
        source: relative(out, sample.source),
        measurement: m,
        title,
        detail,
        validation,
      });
    }
    assert.deepEqual(displayErrors, []);
    const path = join(out, "responsive-labelled.webm");
    const encoder = spawn(
      encoderPath(),
      [
        "-y",
        "-loglevel",
        "error",
        "-f",
        "image2pipe",
        "-framerate",
        String(fps),
        "-vcodec",
        "mjpeg",
        "-i",
        "pipe:0",
        "-an",
        "-c:v",
        "libvpx",
        "-deadline",
        "realtime",
        "-cpu-used",
        "4",
        "-crf",
        "8",
        "-b:v",
        "2500k",
        "-pix_fmt",
        "yuv420p",
        path,
      ],
      { stdio: ["pipe", "ignore", "pipe"] },
    );
    let encoderError = "";
    encoder.stderr.on("data", (chunk) => {
      encoderError += chunk;
    });
    const completion = new Promise((resolve, reject) => {
      encoder.on("error", reject);
      encoder.on("close", (code) =>
        code === 0
          ? resolve()
          : reject(
              new Error(`Recording encoder exited ${code}: ${encoderError}`),
            ),
      );
    });
    completion.catch(() => {});
    encoder.stdin.on("error", () => {});
    try {
      for (const frame of frames) {
        const jpeg = readFileSync(join(out, frame.encodingImage));
        for (let i = 0; i < Math.round(frame.duration * fps); i++)
          if (!encoder.stdin.write(jpeg)) await once(encoder.stdin, "drain");
      }
      encoder.stdin.end();
      await completion;
    } catch (error) {
      encoder.stdin.destroy();
      await completion; // Prefer the encoder's diagnostic over a generic EPIPE.
      throw error;
    }
    const manifest = {
      schema: "s2a-responsive-recording/2",
      revision,
      canvas,
      fps,
      scale,
      method:
        "Measured browser captures rendered into a fixed canvas; no interpolation. The readout and full block are present in every encoded frame.",
      duration: frames.reduce((sum, f) => sum + f.duration, 0),
      video: relative(out, path),
      frames,
    };
    writeFileSync(
      join(out, "recording-manifest.json"),
      JSON.stringify(manifest, null, 2),
    );
    writeFileSync(
      join(out, "responsive-poster.png"),
      readFileSync(join(out, frames[0].image)),
    );
    return {
      path,
      manifest: "recording-manifest.json",
      samples: frames.length,
      duration: manifest.duration,
      scale,
      canvas,
    };
  } finally {
    await displayContext.close();
  }
}
