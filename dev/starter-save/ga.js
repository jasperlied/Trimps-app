() => { setPageSetting('geneAssistTimer', 30, 1); setPageSetting('geneAssistTimerHard', 8, 1); saveSettings(); return [getPageSetting('geneAssist'), getPageSetting('geneAssistTimer')] }
