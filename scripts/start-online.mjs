#!/usr/bin/env node
/**
 * ノート PC でサーバーを起動し、Cloudflare Tunnel でインターネット公開する。
 * 参加者はモバイル回線から QR で参加可能（同一 Wi‑Fi 不要）。
 *
 * 用法:
 *   npm run online       … 本番ビルド + start + トンネル
 *   npm run online:dev   … 開発サーバー + トンネル
 */

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import http from "node:http";

const DEV = process.argv.includes("--dev");
const PORT = process.env.PORT || "3000";
const ROOT = process.cwd();
const DATA_DIR = join(ROOT, ".data");
const URL_FILE = join(DATA_DIR, "public-url.txt");

let nextProc;
let tunnelProc;
let publicUrl = "";

function log(msg) {
  console.log(msg);
}

function writePublicUrl(url) {
  if (!url || url === publicUrl) return;
  publicUrl = url;
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(URL_FILE, url, "utf8");
  log("");
  log("══════════════════════════════════════════════════════════");
  log("  参加者用 URL（QR に使用されます）");
  log(`  ${url}`);
  log("  司会・モニターはこの PC で http://localhost:" + PORT + " のままで OK");
  log("══════════════════════════════════════════════════════════");
  log("");
}

function waitForPort(port, timeoutMs = 180_000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const tryOnce = () => {
      const req = http.get(`http://127.0.0.1:${port}`, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`ポート ${port} でサーバーが起動しませんでした`));
        } else {
          setTimeout(tryOnce, 600);
        }
      });
      req.setTimeout(2000, () => {
        req.destroy();
      });
    };
    tryOnce();
  });
}

function run(cmd, args, opts = {}) {
  return spawn(cmd, args, {
    stdio: "inherit",
    shell: true,
    env: {
      ...process.env,
      PORT,
      QUIZ_STORE_PERSIST: "1",
      ...opts.env,
    },
    ...opts,
  });
}

function parseTunnelUrl(text) {
  const m = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
  return m ? m[0] : null;
}

function startTunnel() {
  tunnelProc = spawn(
    "npx",
    ["--yes", "cloudflared@latest", "tunnel", "--url", `http://127.0.0.1:${PORT}`],
    { stdio: ["ignore", "pipe", "pipe"], shell: true }
  );

  const onData = (chunk) => {
    const text = chunk.toString();
    process.stderr.write(text);
    const url = parseTunnelUrl(text);
    if (url) writePublicUrl(url);
  };

  tunnelProc.stdout.on("data", onData);
  tunnelProc.stderr.on("data", onData);
  tunnelProc.on("exit", (code) => {
    if (code !== 0 && code !== null) {
      log(`cloudflared が終了しました (code ${code})`);
    }
  });
}

function shutdown() {
  log("\n終了しています…");
  if (tunnelProc) tunnelProc.kill("SIGTERM");
  if (nextProc) nextProc.kill("SIGTERM");
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

async function main() {
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(URL_FILE, "", "utf8");

  if (!DEV && !existsSync(join(ROOT, ".next", "BUILD_ID"))) {
    log("初回: next build を実行します…");
    const build = run("npm", ["run", "build"]);
    await new Promise((resolve, reject) => {
      build.on("exit", (code) =>
        code === 0 ? resolve() : reject(new Error("build failed"))
      );
    });
  }

  const nextCmd = DEV ? "dev" : "start";
  log(
    DEV
      ? `開発サーバーを起動します (port ${PORT})…`
      : `本番サーバーを起動します (port ${PORT})…`
  );

  nextProc = run("npm", ["run", nextCmd], {
    env: {
      ...(DEV ? { NEXT_PUBLIC_ALLOWED_DEV_ORIGINS: "" } : {}),
    },
  });

  await waitForPort(PORT);
  log("トンネルを起動しています（cloudflared）…");
  startTunnel();
}

main().catch((err) => {
  console.error(err);
  shutdown();
});
