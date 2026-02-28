# reischedule - 保育園スケジュール → Google Calendar同期

## プロジェクト概要

保育園の登園予定表の写真をClaude Codeにアップロードすると、
GitHub Pages経由でGoogle Calendarに同期される仕組み。

## 毎月の運用フロー（Claude Code向け指示）

ユーザーが保育園の予定表写真をアップロードしたら：

1. 写真を読み取り、各日の登園時間を抽出する
2. `schedules/YYYY-MM.json` を作成または更新する（フォーマットは既存ファイルを参照）
3. `node generate-ics.js` を実行してICSファイルを再生成する
4. 変更をコミットしてmainブランチにプッシュする

## スケジュールJSONフォーマット

```json
{
  "year": 2026,
  "month": 4,
  "childName": "怜",
  "facility": "アスク新宿南町保育園",
  "class": "1歳クラス",
  "days": [
    { "day": 1, "start": "09:00", "end": "10:00" },
    { "day": 4, "closed": true, "note": "入園式" }
  ]
}
```

- 登園日: `start`（登園時間）と `end`（お迎え時間）を `HH:MM` 形式で記載
- 休日/お休み: `"closed": true` を設定。理由がある場合は `note` に記載
- 斜線が引かれた日 = お休み（`closed: true`）

## コマンド

- `node generate-ics.js` - schedules/ 内の全JSONからICSファイルを生成

## アーキテクチャ

```
schedules/*.json → generate-ics.js → docs/calendar.ics → GitHub Pages → Google Calendar
```
