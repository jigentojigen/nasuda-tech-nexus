import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

const root = fileURLToPath(new URL('../', import.meta.url));

const dbPath = path.join(root, 'db.json');
const seedPath = path.join(root, 'data', 'seed.json');
const backupDir = path.join(root, 'data', 'backups');
const preflightPath = path.join(root, 'scripts', 'preflight.mjs');

const uniqueId = `${Date.now()}-${randomUUID()}`;
const tempPath = path.join(root, 'data', `reset-${uniqueId}.tmp`);

function validateSeed(buffer) {
  const data = JSON.parse(buffer.toString('utf8'));

  if (!Array.isArray(data.articles) || data.articles.length !== 12) {
    throw new Error('初期データの記事件数が正しくありません。');
  }

  const ids = new Set();

  for (const article of data.articles) {
    if (!article || typeof article !== 'object') {
      throw new Error('不正な記事データがあります。');
    }

    for (const key of ['id', 'title', 'content', 'author', 'createdAt']) {
      if (
        typeof article[key] !== 'string' ||
        !article[key].trim()
      ) {
        throw new Error(`必須項目が不正です: ${key}`);
      }
    }

    if (ids.has(article.id)) {
      throw new Error(`記事IDが重複しています: ${article.id}`);
    }

    ids.add(article.id);
  }
}

function checkServersStopped() {
  const result = spawnSync(
    process.execPath,
    [preflightPath],
    {
      cwd: root,
      stdio: 'inherit',
    }
  );

  if (result.error || result.status !== 0) {
    throw new Error(
      'サーバーを停止してから復元してください。'
    );
  }
}

async function main() {
  console.log('\n[NASUDA TECH NEXUS] 初期データ復元\n');

  checkServersStopped();

  const seed = await fs.readFile(seedPath);
  validateSeed(seed);

  await fs.access(dbPath);

  console.log('初期データ: 12記事');
  console.log('現在の記事データはバックアップされます。');
  console.log('復元すると記事の追加・編集・削除内容が初期化されます。');

  const rl = createInterface({
    input: stdin,
    output: stdout,
  });

  let answer;

  try {
    answer = await rl.question(
      '\n復元しますか？ (Y/N): '
    );
  } finally {
    rl.close();
  }

  if (answer.trim().toUpperCase() !== 'Y') {
    console.log('\n復元をキャンセルしました。');
    return;
  }

  checkServersStopped();

  const current = await fs.readFile(dbPath);

  await fs.mkdir(backupDir, { recursive: true });

  const backupPath = path.join(
    backupDir,
    `db-${uniqueId}.json`
  );

  await fs.writeFile(backupPath, current, { flag: 'wx' });

  const backup = await fs.readFile(backupPath);

  if (!backup.equals(current)) {
    throw new Error('バックアップの一致確認に失敗しました。');
  }

  try {
    await fs.writeFile(tempPath, seed, { flag: 'wx' });

    const prepared = await fs.readFile(tempPath);

    if (!prepared.equals(seed)) {
      throw new Error('復元用データの一致確認に失敗しました。');
    }

    checkServersStopped();

    const latest = await fs.readFile(dbPath);

    if (!latest.equals(current)) {
      throw new Error('復元準備中に記事データが変更されました。');
    }

    await fs.rename(tempPath, dbPath);

    const restored = await fs.readFile(dbPath);

    if (!restored.equals(seed)) {
      throw new Error(
        `復元後の一致確認に失敗しました。バックアップ: ${backupPath}`
      );
    }

    console.log('\n[OK] バックアップ完了');
    console.log(`[OK] 保存先: ${backupPath}`);
    console.log('[OK] 初期データ12記事の復元完了');
    console.log('[OK] 復元後のデータ一致確認完了');
  } finally {
    await fs.rm(tempPath, { force: true });
  }
}

main().catch((error) => {
  console.error(`\n[ERROR] ${error.message}`);
  process.exitCode = 1;
});