const APP_URL = chrome.runtime.getURL('app.html');

async function openSidePanelForActiveTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.windowId !== undefined) {
      await chrome.sidePanel.open({ windowId: tab.windowId });
    }
  } catch (error) {
    console.warn('Unable to open side panel', error);
  }
}

function setPanelBehavior() {
  try {
    const result = chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false });
    if (result && typeof result.catch === 'function') result.catch(() => {});
  } catch (_error) {
    // Older Chrome builds may not support setPanelBehavior.
  }
}

chrome.runtime.onInstalled.addListener(setPanelBehavior);
chrome.runtime.onStartup.addListener(setPanelBehavior);

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: APP_URL });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.type === 'openSidePanel') {
    openSidePanelForActiveTab().finally(() => sendResponse({ ok: true }));
    return true;
  }
  if (message && message.type === 'openApp') {
    chrome.tabs.create({ url: APP_URL });
    sendResponse({ ok: true });
    return false;
  }
  return false;
});

chrome.commands.onCommand.addListener((command) => {
  if (command === 'open-side-panel') {
    openSidePanelForActiveTab();
  }
});
