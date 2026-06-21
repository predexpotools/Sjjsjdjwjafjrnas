/**
 * @jest-environment jsdom
 */

const app = require("../js/app");

// jsdom does not implement scrollIntoView
Element.prototype.scrollIntoView = jest.fn();

function buildDOM() {
  document.body.innerHTML = `
    <div id="NotificationContainer" class="notification-container"></div>
    <div id="logoutPopup" class="popup-overlay" style="display: none;"></div>
    <div id="settingsPopup" class="popup-overlay" style="display: none;"></div>
    <input type="text" id="searchInput" value="" />
    <button id="searchBtn"><i class="fas fa-search"></i> Search</button>
    <div id="dataResults" class="data-results" style="display: none;">
      <div id="breachContainer" class="breach-container"></div>
    </div>
    <div class="hamburger"><span></span><span></span><span></span></div>
    <nav class="nav-menu"></nav>
    <span id="referralCount">0</span>
    <span id="activationDate"></span>
    <span id="expiryDate"></span>
    <input type="text" id="redeemToken" value="" />
    <input type="text" id="referralLink" value="https://osintkit.com/ref/8492" />
    <div id="currentToken">OSINT_abc123def456</div>
    <div id="ApiKey">https://osintkit.com/api/123</div>
    <img id="profileImage" style="display: none;" />
    <div id="profilePlaceholder"></div>
    <div class="user-avatar"></div>
    <input type="text" id="displayName" value="" />
    <div class="card"></div>
    <div class="card"></div>
    <div class="tool-card"></div>
  `;
}

beforeEach(() => {
  buildDOM();
  app.resetState();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// showNotification
// ---------------------------------------------------------------------------
describe("showNotification", () => {
  test("queues a success notification and processes it", () => {
    app.showNotification("Test message");
    const container = document.getElementById("NotificationContainer");
    expect(container.children.length).toBe(1);
    expect(container.children[0].classList.contains("success")).toBe(true);
    expect(container.children[0].innerHTML).toContain("Test message");
    expect(container.children[0].innerHTML).toContain("fa-check-circle");
  });

  test("queues an error notification", () => {
    app.showNotification("Error occurred", true);
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].classList.contains("error")).toBe(true);
    expect(container.children[0].innerHTML).toContain("fa-exclamation-circle");
  });

  test("uses check-circle icon for non-error notifications", () => {
    app.showNotification("All good");
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("fa-check-circle");
  });
});

// ---------------------------------------------------------------------------
// processNotificationQueue
// ---------------------------------------------------------------------------
describe("processNotificationQueue", () => {
  test("does nothing when queue is empty", () => {
    app.processNotificationQueue();
    const container = document.getElementById("NotificationContainer");
    expect(container.children.length).toBe(0);
  });

  test("adds show class after short delay", () => {
    app.showNotification("Delayed show");
    const container = document.getElementById("NotificationContainer");
    const notification = container.children[0];
    expect(notification.classList.contains("show")).toBe(false);
    jest.advanceTimersByTime(15);
    expect(notification.classList.contains("show")).toBe(true);
  });

  test("auto-hides notification after 3 seconds", () => {
    app.showNotification("Auto hide");
    const container = document.getElementById("NotificationContainer");
    jest.advanceTimersByTime(3010);
    const notification = container.children[0];
    expect(notification.classList.contains("hide")).toBe(true);
  });

  test("removes notification from DOM after hide animation", () => {
    app.showNotification("Remove me");
    jest.advanceTimersByTime(3310);
    const container = document.getElementById("NotificationContainer");
    expect(container.children.length).toBe(0);
  });

  test("processes next notification after previous is dismissed", () => {
    app.showNotification("First");
    app.showNotification("Second");
    const container = document.getElementById("NotificationContainer");
    expect(container.children.length).toBe(1);
    expect(container.children[0].innerHTML).toContain("First");

    jest.advanceTimersByTime(3310);
    expect(container.children.length).toBe(1);
    expect(container.children[0].innerHTML).toContain("Second");
  });

  test("clicking notification dismisses it early", () => {
    app.showNotification("Click me");
    const container = document.getElementById("NotificationContainer");
    const notification = container.children[0];
    notification.click();
    jest.advanceTimersByTime(310);
    expect(container.children.length).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// openLogoutPopup / closePopup
// ---------------------------------------------------------------------------
describe("openLogoutPopup", () => {
  test("displays the logout popup", () => {
    const popup = document.getElementById("logoutPopup");
    expect(popup.style.display).toBe("none");
    app.openLogoutPopup();
    expect(popup.style.display).toBe("flex");
  });
});

describe("closePopup", () => {
  test("hides the specified popup", () => {
    app.openLogoutPopup();
    app.closePopup("logoutPopup");
    expect(document.getElementById("logoutPopup").style.display).toBe("none");
  });

  test("hides the settings popup", () => {
    document.getElementById("settingsPopup").style.display = "flex";
    app.closePopup("settingsPopup");
    expect(document.getElementById("settingsPopup").style.display).toBe("none");
  });
});

// ---------------------------------------------------------------------------
// confirmLogout
// ---------------------------------------------------------------------------
describe("confirmLogout", () => {
  test("shows a logging out notification", () => {
    // jsdom doesn't support navigation, but we can verify the notification
    app.confirmLogout();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("Logging out");
  });

  test("schedules redirect to homepage.html", () => {
    // jsdom does not support real navigation; mock location.href setter
    const hrefSetter = jest.fn();
    delete window.location;
    window.location = { href: "" };
    Object.defineProperty(window.location, "href", {
      set: hrefSetter,
      get: () => "",
    });
    app.confirmLogout();
    jest.advanceTimersByTime(1100);
    expect(hrefSetter).toHaveBeenCalledWith("homepage.html");
  });
});

// ---------------------------------------------------------------------------
// performSearch
// ---------------------------------------------------------------------------
describe("performSearch", () => {
  test("shows error notification when search input is empty", () => {
    document.getElementById("searchInput").value = "";
    app.performSearch();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("Please enter a search term");
    expect(container.children[0].classList.contains("error")).toBe(true);
  });

  test("shows error for whitespace-only input", () => {
    document.getElementById("searchInput").value = "   ";
    app.performSearch();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].classList.contains("error")).toBe(true);
  });

  test("disables search button and shows loading state", () => {
    document.getElementById("searchInput").value = "test query";
    app.performSearch();
    const btn = document.getElementById("searchBtn");
    expect(btn.disabled).toBe(true);
    expect(btn.innerHTML).toContain("Retrieving Data");
  });

  test("re-enables button and displays results after timeout", () => {
    document.getElementById("searchInput").value = "test query";
    app.performSearch();
    jest.advanceTimersByTime(3100);
    const btn = document.getElementById("searchBtn");
    expect(btn.disabled).toBe(false);
    expect(btn.innerHTML).toContain("Search");
    expect(document.getElementById("dataResults").style.display).toBe("block");
  });
});

// ---------------------------------------------------------------------------
// displaySearchResults
// ---------------------------------------------------------------------------
describe("displaySearchResults", () => {
  test("creates breach cards for each sample data entry", () => {
    app.displaySearchResults();
    const container = document.getElementById("breachContainer");
    expect(container.children.length).toBe(app.sampleData.length);
  });

  test("populates allBreachData state", () => {
    app.displaySearchResults();
    const state = app.getState();
    expect(state.allBreachData.length).toBe(3);
    expect(state.allBreachData[0].database).toBe("Jack");
  });

  test("each card contains breach-title and json-data", () => {
    app.displaySearchResults();
    const container = document.getElementById("breachContainer");
    const firstCard = container.children[0];
    expect(firstCard.querySelector(".breach-title").textContent).toBe("Jack");
    expect(firstCard.querySelector(".json-data")).not.toBeNull();
  });

  test("makes results section visible", () => {
    app.displaySearchResults();
    expect(document.getElementById("dataResults").style.display).toBe("block");
  });

  test("sets animation delay on each card", () => {
    app.displaySearchResults();
    const container = document.getElementById("breachContainer");
    expect(container.children[1].style.animationDelay).toBe("0.2s");
    expect(container.children[2].style.animationDelay).toBe("0.4s");
  });
});

// ---------------------------------------------------------------------------
// copyAllData
// ---------------------------------------------------------------------------
describe("copyAllData", () => {
  test("shows error when no data is available", () => {
    app.copyAllData();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("No data to copy");
    expect(container.children[0].classList.contains("error")).toBe(true);
  });

  test("uses fallback execCommand when clipboard API unavailable", () => {
    app.displaySearchResults();
    document.execCommand = jest.fn().mockReturnValue(true);
    navigator.clipboard = undefined;
    app.copyAllData();
    expect(document.execCommand).toHaveBeenCalledWith("copy");
  });

  test("shows error notification when execCommand fails", () => {
    app.displaySearchResults();
    navigator.clipboard = undefined;
    document.execCommand = jest.fn().mockImplementation(() => {
      throw new Error("copy failed");
    });
    app.copyAllData();
    const container = document.getElementById("NotificationContainer");
    // The first notification is from processNotificationQueue
    const notifications = Array.from(container.children);
    const lastNotification = notifications[notifications.length - 1];
    expect(lastNotification.classList.contains("error")).toBe(true);
  });

  test("uses clipboard API when available", async () => {
    app.displaySearchResults();
    const writeTextMock = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextMock },
      writable: true,
      configurable: true,
    });
    Object.defineProperty(window, "isSecureContext", {
      value: true,
      writable: true,
      configurable: true,
    });
    app.copyAllData();
    expect(writeTextMock).toHaveBeenCalled();
    const passedData = JSON.parse(writeTextMock.mock.calls[0][0]);
    expect(passedData.length).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// exportAllData
// ---------------------------------------------------------------------------
describe("exportAllData", () => {
  test("shows error when no data to export", () => {
    app.exportAllData();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("No data to export");
  });

  test("creates download link and triggers click", () => {
    app.displaySearchResults();
    const clickMock = jest.fn();
    const origCreate = document.createElement.bind(document);
    jest.spyOn(document, "createElement").mockImplementation((tag) => {
      if (tag === "a") {
        return { click: clickMock, href: "", download: "" };
      }
      return origCreate(tag);
    });
    global.URL.createObjectURL = jest.fn().mockReturnValue("blob:mock");
    app.exportAllData();
    expect(clickMock).toHaveBeenCalled();
  });

  test("shows success notification after export", () => {
    app.displaySearchResults();
    global.URL.createObjectURL = jest.fn().mockReturnValue("blob:mock");
    const origCreate = document.createElement.bind(document);
    jest.spyOn(document, "createElement").mockImplementation((tag) => {
      if (tag === "a") {
        return { click: jest.fn(), href: "", download: "" };
      }
      return origCreate(tag);
    });
    app.exportAllData();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("exported successfully");
  });
});

// ---------------------------------------------------------------------------
// toggleMenu
// ---------------------------------------------------------------------------
describe("toggleMenu", () => {
  test("toggles active class on hamburger and nav-menu", () => {
    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-menu");
    expect(hamburger.classList.contains("active")).toBe(false);
    expect(navMenu.classList.contains("active")).toBe(false);

    app.toggleMenu();
    expect(hamburger.classList.contains("active")).toBe(true);
    expect(navMenu.classList.contains("active")).toBe(true);

    app.toggleMenu();
    expect(hamburger.classList.contains("active")).toBe(false);
    expect(navMenu.classList.contains("active")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// openSettingsPopup
// ---------------------------------------------------------------------------
describe("openSettingsPopup", () => {
  test("displays the settings popup", () => {
    app.openSettingsPopup();
    expect(document.getElementById("settingsPopup").style.display).toBe("flex");
  });

  test("sets referral count to a number between 10 and 29", () => {
    app.openSettingsPopup();
    const count = parseInt(document.getElementById("referralCount").textContent);
    expect(count).toBeGreaterThanOrEqual(10);
    expect(count).toBeLessThanOrEqual(29);
  });

  test("sets activation and expiry dates", () => {
    app.openSettingsPopup();
    const activation = document.getElementById("activationDate").textContent;
    const expiry = document.getElementById("expiryDate").textContent;
    expect(activation).not.toBe("");
    expect(expiry).not.toBe("");
    // Expiry should be parseable as a date
    expect(isNaN(Date.parse(expiry))).toBe(false);
  });

  test("expiry is exactly one year after activation", () => {
    app.openSettingsPopup();
    const activation = new Date(document.getElementById("activationDate").textContent);
    const expiry = new Date(document.getElementById("expiryDate").textContent);
    expect(expiry.getFullYear() - activation.getFullYear()).toBe(1);
    expect(expiry.getMonth()).toBe(activation.getMonth());
  });
});

// ---------------------------------------------------------------------------
// redeemToken
// ---------------------------------------------------------------------------
describe("redeemToken", () => {
  test("shows success notification with valid token", () => {
    document.getElementById("redeemToken").value = "VALID-TOKEN-123";
    app.redeemToken();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("redemption successful");
  });

  test("closes settings popup on success", () => {
    document.getElementById("settingsPopup").style.display = "flex";
    document.getElementById("redeemToken").value = "VALID-TOKEN-123";
    app.redeemToken();
    expect(document.getElementById("settingsPopup").style.display).toBe("none");
  });

  test("shows error notification with empty token", () => {
    document.getElementById("redeemToken").value = "";
    app.redeemToken();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("valid token");
    expect(container.children[0].classList.contains("error")).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// copyReferralLink
// ---------------------------------------------------------------------------
describe("copyReferralLink", () => {
  test("calls execCommand copy", () => {
    document.execCommand = jest.fn();
    app.copyReferralLink();
    expect(document.execCommand).toHaveBeenCalledWith("copy");
  });

  test("shows success notification", () => {
    document.execCommand = jest.fn();
    app.copyReferralLink();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("Copied to clipboard");
  });
});

// ---------------------------------------------------------------------------
// copyCurrentToken
// ---------------------------------------------------------------------------
describe("copyCurrentToken", () => {
  test("copies auth key and shows notification", () => {
    document.execCommand = jest.fn();
    window.getSelection = jest.fn().mockReturnValue({
      removeAllRanges: jest.fn(),
      addRange: jest.fn(),
    });
    document.createRange = jest.fn().mockReturnValue({
      selectNode: jest.fn(),
    });
    app.copyCurrentToken();
    expect(document.execCommand).toHaveBeenCalledWith("copy");
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("Auth Key copied");
  });
});

// ---------------------------------------------------------------------------
// copyCurrentApiKey
// ---------------------------------------------------------------------------
describe("copyCurrentApiKey", () => {
  test("copies API key and shows notification", () => {
    document.execCommand = jest.fn();
    window.getSelection = jest.fn().mockReturnValue({
      removeAllRanges: jest.fn(),
      addRange: jest.fn(),
    });
    document.createRange = jest.fn().mockReturnValue({
      selectNode: jest.fn(),
    });
    app.copyCurrentApiKey();
    expect(document.execCommand).toHaveBeenCalledWith("copy");
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("API Key copied");
  });
});

// ---------------------------------------------------------------------------
// refreshAuthToken
// ---------------------------------------------------------------------------
describe("refreshAuthToken", () => {
  test("shows generating notification immediately", () => {
    app.refreshAuthToken();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("Generating new auth key");
  });

  test("updates token element after delay", () => {
    app.refreshAuthToken();
    jest.advanceTimersByTime(1100);
    const token = document.getElementById("currentToken").textContent;
    expect(token.startsWith("OSINT_")).toBe(true);
    expect(token).not.toBe("OSINT_abc123def456");
  });
});

// ---------------------------------------------------------------------------
// refreshApiKey
// ---------------------------------------------------------------------------
describe("refreshApiKey", () => {
  test("shows generating notification immediately", () => {
    app.refreshApiKey();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("Generating new API key");
  });

  test("updates API key element after delay", () => {
    app.refreshApiKey();
    jest.advanceTimersByTime(1100);
    const apiKey = document.getElementById("ApiKey").textContent;
    expect(apiKey.startsWith("https://osintkit.com/api/")).toBe(true);
    expect(apiKey).not.toBe("https://osintkit.com/api/123");
  });
});

// ---------------------------------------------------------------------------
// handleProfilePicUpload
// ---------------------------------------------------------------------------
describe("handleProfilePicUpload", () => {
  test("does nothing when no file is selected", () => {
    const event = { target: { files: [] } };
    app.handleProfilePicUpload(event);
    expect(document.getElementById("profileImage").style.display).toBe("none");
  });

  test("reads file and updates profile image on load", () => {
    const fakeDataURL = "data:image/png;base64,abc123";
    const mockReader = {
      readAsDataURL: jest.fn(),
      onload: null,
    };
    jest.spyOn(window, "FileReader").mockImplementation(() => mockReader);

    const file = new Blob(["test"], { type: "image/png" });
    const event = { target: { files: [file] } };

    app.handleProfilePicUpload(event);
    expect(mockReader.readAsDataURL).toHaveBeenCalledWith(file);

    // Simulate load event
    mockReader.onload({ target: { result: fakeDataURL } });

    const profileImage = document.getElementById("profileImage");
    expect(profileImage.src).toContain(fakeDataURL);
    expect(profileImage.style.display).toBe("block");
    expect(document.getElementById("profilePlaceholder").style.display).toBe("none");

    const avatar = document.querySelector(".user-avatar");
    expect(avatar.style.backgroundImage).toContain(fakeDataURL);
    expect(avatar.style.backgroundSize).toBe("cover");
    expect(avatar.textContent).toBe("");
  });
});

// ---------------------------------------------------------------------------
// updateDisplayName
// ---------------------------------------------------------------------------
describe("updateDisplayName", () => {
  test("shows success with valid name", () => {
    document.getElementById("displayName").value = "JohnDoe";
    app.updateDisplayName();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("Display name updated");
  });

  test("shows error with empty name", () => {
    document.getElementById("displayName").value = "";
    app.updateDisplayName();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].innerHTML).toContain("valid display name");
    expect(container.children[0].classList.contains("error")).toBe(true);
  });

  test("shows error with whitespace-only name", () => {
    document.getElementById("displayName").value = "   ";
    app.updateDisplayName();
    const container = document.getElementById("NotificationContainer");
    expect(container.children[0].classList.contains("error")).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// initAnimations
// ---------------------------------------------------------------------------
describe("initAnimations", () => {
  test("sets animation delays on cards", () => {
    app.initAnimations();
    const cards = document.querySelectorAll(".card, .tool-card");
    expect(cards[0].style.animationDelay).toBe("0s");
    expect(cards[1].style.animationDelay).toBe("0.1s");
    expect(cards[2].style.animationDelay).toBe("0.2s");
  });

  test("only initializes once", () => {
    app.initAnimations();
    // Change a card's delay to verify it isn't overwritten
    const cards = document.querySelectorAll(".card, .tool-card");
    cards[0].style.animationDelay = "999s";
    app.initAnimations();
    expect(cards[0].style.animationDelay).toBe("999s");
  });
});

// ---------------------------------------------------------------------------
// resetState / getState
// ---------------------------------------------------------------------------
describe("resetState and getState", () => {
  test("resets all module state", () => {
    app.showNotification("test");
    app.displaySearchResults();
    app.resetState();
    const state = app.getState();
    expect(state.allBreachData).toEqual([]);
    expect(state.notificationQueue).toEqual([]);
    expect(state.isNotificationShowing).toBe(false);
    expect(state.animationsInitialized).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// sampleData
// ---------------------------------------------------------------------------
describe("sampleData", () => {
  test("contains exactly 3 entries", () => {
    expect(app.sampleData.length).toBe(3);
  });

  test("each entry has database and data_types fields", () => {
    app.sampleData.forEach((entry) => {
      expect(entry).toHaveProperty("database");
      expect(entry).toHaveProperty("data_types");
      expect(Array.isArray(entry.data_types)).toBe(true);
    });
  });

  test("databases are Jack, Twitter, Food Place", () => {
    const names = app.sampleData.map((e) => e.database);
    expect(names).toEqual(["Jack", "Twitter", "Food Place"]);
  });
});
