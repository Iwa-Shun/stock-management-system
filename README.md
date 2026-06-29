# 在庫管理システム

### AIエージェント × 仕様駆動開発（SDD）× TDD の学習記録

## 概要

本リポジトリは、在庫管理システム（MVP）を題材に、AIエージェントを活用した
仕様駆動開発（SDD）およびテスト駆動開発（TDD）を実践・検証した学習記録です。

Spec Kitを中心に、Gemini Canvas や Playwright MCP なども組み合わせ、
要件整理・設計・実装・レビュー・動作確認まで一連の開発フローをAIで支援しながら進めました。

## 主な学習テーマ

- Spec Kit による仕様駆動開発の実践
- TDD を取り入れた高品質な実装サイクルの確立
- AIエージェント（Codex）を活用した実装効率化
- MCP（Playwright）によるUI/動作確認の自動化支援
- コンテキストエンジニアリング（AGENTS.mdの整備と育成）

## 技術スタック

| 項目           | 内容                                                                           |
| -------------- | ------------------------------------------------------------------------------ |
| フロントエンド | Next.js 14, React 18, TypeScript, Tailwind CSS                                 |
| 状態管理       | React Context, useReducer                                                      |
| テスト         | Vitest, Testing Library                                                        |
| パッケージ管理 | pnpm                                                                           |
| 開発手法       | Specification Driven Development（Spec Kit）<br>Test Driven Development（TDD） |
| AI / ツール    | ChatGPT Codex(GPT-5.5 High), Spec Kit, Gemini Canvas, Playwright MCP           |

## 主な機能

- 商品登録
- 商品検索・編集・削除
- 入庫
- 出庫
- 在庫一覧
- 在庫履歴
- ダッシュボード
