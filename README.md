# reischedule

保育園の登園スケジュールをGoogle Calendarに同期するシステム。

## 仕組み

1. 保育園の予定表写真をClaude Codeにアップロード
2. Claude Codeが写真を読み取り、スケジュールデータ（JSON）を作成
3. ICS（iCalendar）ファイルを自動生成
4. GitHub Pagesで配信 → Google Calendarに同期

## 初期セットアップ

### 1. GitHub Pagesの有効化

1. GitHubリポジトリの Settings → Pages を開く
2. Source を「GitHub Actions」に設定

### 2. GAS-ICS-Sync のセットアップ（15分間隔で同期）

Google CalendarのICS購読は更新に12〜24時間かかるため、
[GAS-ICS-Sync](https://github.com/derekantrican/GAS-ICS-Sync) を使って
15分間隔で同期します。

1. [Google Apps Script](https://script.google.com/) を開く
2. [GAS-ICS-Syncのスクリプト](https://script.google.com/d/1BOk8MDLbLaHh6SwG1M1tsgNXjkcC-79LE0QoipRuTDxbO3fMVvqoROQD/edit) を開き、左上ⓘ（プロジェクト概要）→ 右上のコピーアイコンでコピー
3. コピーしたスクリプトの `Code.gs` を開き、以下を設定：
   ```js
   var sourceCalendars = [
     ["https://ikapulpo.github.io/reischedule/calendar.ics", "保育園スケジュール（怜）"]
   ];
   var howFrequent = 15; // 15分間隔で同期
   ```
4. サービスの追加: 左メニューの「サービス」横の「+」をクリックし、「Google Calendar API」を追加
5. 「実行」→ 関数「install」を選択して実行（初回はGoogleアカウントの認証が必要）
6. 夫婦それぞれのGoogleアカウントで上記手順を実施

### 同期の停止

Google Apps Scriptで「実行」→ 関数「uninstall」を実行。

## 毎月の更新手順

Claude Codeに予定表の写真をアップロードして「カレンダーを更新して」と伝えるだけ。

## ファイル構成

| ファイル | 説明 |
|---|---|
| `schedules/*.json` | 月別スケジュールデータ |
| `generate-ics.js` | JSON → ICS変換スクリプト |
| `docs/calendar.ics` | 生成されたカレンダーファイル |
| `.github/workflows/deploy-pages.yml` | GitHub Pages自動デプロイ |
