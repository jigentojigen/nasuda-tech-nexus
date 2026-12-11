import net from 'node:net';

const targets = [
  { port: 3000, host: '0.0.0.0', name: 'APIサーバー' },
  { port: 5173, host: '127.0.0.1', name: '開発サーバー' },
  { port: 5173, host: '::1', name: '開発サーバー（IPv6）' },
];

function checkPort({ port, host, name }) {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once('error', (error) => {
      const unavailable =
        host === '::1' &&
        ['EADDRNOTAVAIL', 'EAFNOSUPPORT'].includes(error.code);

      resolve({
        port,
        host,
        name,
        ok: unavailable,
        skipped: unavailable,
        code: error.code,
      });
    });

    server.listen({ port, host, exclusive: true }, () => {
      server.close((error) => {
        resolve({
          port,
          host,
          name,
          ok: !error,
          code: error?.code,
        });
      });
    });
  });
}

console.log('\n[NASUDA TECH NEXUS] 起動前チェック');

let failed = false;

for (const target of targets) {
  const result = await checkPort(target);

  if (result.skipped) {
    console.log(`[SKIP] ${result.name}: 利用環境なし`);
  } else if (result.ok) {
    console.log(`[OK] ${result.name}: ${result.port}`);
  } else {
    failed = true;

    if (result.code === 'EADDRINUSE') {
      console.error(
        `[NG] ${result.name}: ポート ${result.port} は使用中です。`
      );
    } else {
      console.error(
        `[NG] ${result.name}: ポート確認失敗 (${result.code})`
      );
    }
  }
}

if (failed) {
  console.error('\n起動を中止しました。');
  console.error('既に起動しているサーバーやポートの使用状況を確認してください。');
  console.error('既存のプロセスは停止していません。');
  process.exitCode = 1;
} else {
  console.log('\n起動前チェック合格\n');
}