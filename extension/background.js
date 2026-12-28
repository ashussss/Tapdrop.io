// Opens the side panel and passes right-click requests to it.
// The panel does the work, because this worker can be stopped by Chrome at any time.

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: 'image', title: 'Make a TapDrop link for this image', contexts: ['image'] });
    chrome.contextMenus.create({ id: 'screenshot', title: 'Screenshot this page to a TapDrop link', contexts: ['page', 'action'] });
  });
});

// Not setPanelBehavior({ openPanelOnActionClick }): a handled click also grants activeTab,
// which is what lets the panel take a screenshot of this tab.
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab) return;
  chrome.sidePanel.open({ windowId: tab.windowId }); // must run before any await
  chrome.storage.session.set({
    job: { id: crypto.randomUUID(), type: info.menuItemId, url: info.srcUrl || null, windowId: tab.windowId }
  });
});
