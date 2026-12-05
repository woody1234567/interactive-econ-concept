# Project Guidelines

## Local Git Commit Workflow

- 每次在此專案中完成功能變更（新功能、功能調整、Bug 修復或相關設定更新）並完成驗證後，請自動執行本地 `git commit`。
- 僅 stage 與該次變更相關的檔案，避免誤將不相關的未追蹤檔案或大型教材檔案（如 `Mankiw by chapters/`）一併提交，除非使用者明確要求。
- Commit message 請使用清楚、簡潔的描述（建議採用 Conventional Commits，例如 `feat: ...`、`fix: ...`、`refactor: ...`、`chore: ...`）。
- 僅進行本地 commit；除非使用者明確要求，否則不要執行 `git push`。
