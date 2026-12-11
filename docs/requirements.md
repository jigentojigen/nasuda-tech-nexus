# TechShare 考査要件定義メモ — NASUDA TECH NEXUS

## 基本機能（6つ）
1. 記事一覧：カードで一覧を表示して詳細へ移動する。
2. 記事詳細：Markdown本文を整形して表示する。
3. 記事作成：ログイン後にリアルタイムプレビューを使って投稿する。
4. 記事編集：本人の記事の既存内容を編集して作成日を保持する。
5. 記事削除：本人の記事を確認ダイアログの後に削除する。
6. 記事検索：タイトルと本文を対象に大文字・小文字を区別せず絞り込む。0件時は「記事が見つかりません」と表示する。

## 基本データ項目（5つ）
| 項目 | 型 | 用途 |
|---|---|---|
| id | string | 一意の記事ID |
| title | string | タイトル |
| content | string | Markdown本文 |
| author | string | 投稿者の識別名 |
| createdAt | string | 作成日時（ISO 8601・更新時保持） |

## APIエンドポイント（5本）
| Method | Path | 用途 |
|---|---|---|
| GET | /articles | 一覧取得 |
| GET | /articles/:id | 詳細取得 |
| POST | /articles | 記事作成 |
| PATCH | /articles/:id | 記事更新 |
| DELETE | /articles/:id | 記事削除 |

## 独自追加要件
- 社員6人の共通データと画像、初期記事12件。
- 追加データ：updatedAt（string/null）、category（string/null）、initialLikeCount（number・非負整数）、likedBy（string[]）。
- 検索対象に所属部署を追加。英数字の全角半角、複数語AND、検索条件と表示順の復元。
- 並べ替え4種類、任意カテゴリ、評価の追加・取り消し（既存PATCH使用）、自動下書き、Markdown入力補助、表示モード、レスポンシブ対応。
- AuthContext による模擬ログイン（Tech Taro）、本人操作制御、未ログイン作成画面のリダイレクト。
- 下書きはlocalStorageに保存する。ログイン状態はメモリ内でのみ保持する。再読み込みでログアウトする。
- Vercel / Render / Public GitHub、環境変数でAPI接続先を指定。
- 模擬認証と公開APIは本番業務のセキュリティを保証しない。個人情報・機密情報は登録しない。
