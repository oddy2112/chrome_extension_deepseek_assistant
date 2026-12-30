/* Minimal MV3 service worker: opens the Side Panel on toolbar-icon click,
   and remembers the most recently activated tab (any window) in session
   storage. The panel uses that ONLY as a fallback when tabs.query cannot
   identify a readable page — e.g. the panel sits in a window whose active
   tab is chrome://extensions while the article is active in another
   window (at Refresh-click time both currentWindow and lastFocusedWindow
   resolve to the panel's own window, so the article is otherwise
   invisible). No content scripts, no network calls. */
chrome.runtime.onInstalled.addListener(function () {
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    var p = chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
    if (p && p.catch) {
      p.catch(function () {
        /* Older Chrome: the explicit action handler below still opens the panel. */
      });
    }
  }
});

function rememberActiveTab(tabId) {
  if (!chrome.storage || !chrome.storage.session || !chrome.tabs || !chrome.tabs.get) return;
  chrome.tabs.get(tabId).then(function (tab) {
    if (!tab) return null;
    return chrome.storage.session.set({
      ds_activeTab: {
        tabId: tab.id,
        windowId: tab.windowId,
        url: tab.url || "",
        title: tab.title || ""
      }
    });
  }).catch(function () { /* tab closed before lookup; ignore */ });
}

if (chrome.tabs && chrome.tabs.onActivated) {
  chrome.tabs.onActivated.addListener(function (info) {
    rememberActiveTab(info.tabId);
  });
}
if (chrome.tabs && chrome.tabs.onUpdated) {
  chrome.tabs.onUpdated.addListener(function (tabId, changeInfo, tab) {
    if (changeInfo && changeInfo.url && tab && tab.active) {
      rememberActiveTab(tabId);
    }
  });
}

chrome.action.onClicked.addListener(function (tab) {
  if (tab && typeof tab.id === "number" && chrome.sidePanel && chrome.sidePanel.open) {
    chrome.sidePanel.open({ tabId: tab.id }).catch(function () {
      chrome.sidePanel.open({ windowId: tab.windowId }).catch(function () { /* ignore */ });
    });
  }
});
