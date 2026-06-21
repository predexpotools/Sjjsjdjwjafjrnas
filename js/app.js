let animationsInitialized = false;
let allBreachData = [];
let notificationQueue = [];
let isNotificationShowing = false;

const sampleData = [
  {
    database: "Jack",
    data_types: ["email", "password_hash", "username", "personal_info"],
  },
  {
    database: "Twitter",
    data_types: ["email", "username", "profile_data", "location"],
  },
  {
    database: "Food Place",
    data_types: ["email", "payment_info", "addresses", "phone"],
  },
];

function showNotification(message, isError) {
  if (isError === undefined) isError = false;
  var notificationId = Date.now();
  var icon = isError ? "fa-exclamation-circle" : "fa-check-circle";
  notificationQueue.push({
    id: notificationId,
    message: '<i class="fas ' + icon + '"></i> ' + message,
    isError: isError,
  });

  processNotificationQueue();
}

function processNotificationQueue() {
  if (isNotificationShowing || notificationQueue.length === 0) return;

  isNotificationShowing = true;
  var notificationData = notificationQueue.shift();
  var notificationContainer = document.getElementById("NotificationContainer");

  var notification = document.createElement("div");
  notification.className =
    "notification " + (notificationData.isError ? "error" : "success");
  notification.innerHTML = notificationData.message;
  notification.dataset.id = notificationData.id;

  notification.addEventListener("click", function () {
    clearTimeout(notification.dataset.timeoutId);
    notification.classList.remove("show");
    notification.classList.add("hide");

    setTimeout(function () {
      notification.remove();
      isNotificationShowing = false;
      processNotificationQueue();
    }, 300);
  });

  notificationContainer.appendChild(notification);

  setTimeout(function () {
    notification.classList.add("show");
  }, 10);

  var timeoutId = setTimeout(function () {
    notification.classList.remove("show");
    notification.classList.add("hide");

    setTimeout(function () {
      notification.remove();
      isNotificationShowing = false;
      processNotificationQueue();
    }, 300);
  }, 3000);

  notification.dataset.timeoutId = timeoutId;
}

function openLogoutPopup() {
  document.getElementById("logoutPopup").style.display = "flex";
}

function confirmLogout() {
  showNotification('<i class="fas fa-sign-out-alt"></i> Logging out...');
  setTimeout(function () {
    window.location.href = "homepage.html";
  }, 1000);
}

function performSearch() {
  var searchBtn = document.getElementById("searchBtn");
  var searchInput = document.getElementById("searchInput").value;

  if (!searchInput.trim()) {
    showNotification(
      '<i class="fas fa-exclamation-circle"></i> Please enter a search term',
      true
    );
    return;
  }

  searchBtn.disabled = true;
  searchBtn.innerHTML = '<span class="loading-spinner"></span> Retrieving Data...';

  setTimeout(function () {
    displaySearchResults();
    searchBtn.disabled = false;
    searchBtn.innerHTML = '<i class="fas fa-search"></i> Search';
  }, 3000);
}

function displaySearchResults() {
  var dataResults = document.getElementById("dataResults");
  var breachContainer = document.getElementById("breachContainer");

  breachContainer.innerHTML = "";
  allBreachData = [];

  sampleData.forEach(function (data, index) {
    allBreachData.push(data);

    var resultCard = document.createElement("div");
    resultCard.className = "breach-card";
    resultCard.style.animationDelay = index * 0.2 + "s";

    resultCard.innerHTML =
      '<div class="breach-title">' +
      data.database +
      "</div>" +
      '<div class="json-data">' +
      JSON.stringify(data, null, 2) +
      "</div>";

    breachContainer.appendChild(resultCard);
  });

  dataResults.style.display = "block";
  dataResults.scrollIntoView({ behavior: "smooth" });
}

function copyAllData() {
  if (allBreachData.length === 0) {
    showNotification(
      '<i class="fas fa-exclamation-circle"></i> No data to copy',
      true
    );
    return;
  }

  var allDataText = JSON.stringify(allBreachData, null, 2);

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(allDataText).then(function () {
      showNotification(
        '<i class="fas fa-check-circle"></i> All data copied to clipboard!'
      );
    });
  } else {
    var textArea = document.createElement("textarea");
    textArea.value = allDataText;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      document.execCommand("copy");
      showNotification(
        '<i class="fas fa-check-circle"></i> All data copied to clipboard!'
      );
    } catch (err) {
      showNotification(
        '<i class="fas fa-exclamation-circle"></i> Failed to copy data to clipboard!',
        true
      );
    }

    document.body.removeChild(textArea);
  }
}

function exportAllData() {
  if (allBreachData.length === 0) {
    showNotification(
      '<i class="fas fa-exclamation-circle"></i> No data to export',
      true
    );
    return;
  }

  var dataStr = JSON.stringify(allBreachData, null, 2);
  var dataBlob = new Blob([dataStr], { type: "application/json" });

  var link = document.createElement("a");
  link.href = URL.createObjectURL(dataBlob);
  link.download = "breach_data_export.json";
  link.click();

  showNotification(
    '<i class="fas fa-check-circle"></i> Data exported successfully!'
  );
}

function toggleMenu() {
  var hamburger = document.querySelector(".hamburger");
  var navMenu = document.querySelector(".nav-menu");

  hamburger.classList.toggle("active");
  navMenu.classList.toggle("active");
}

function openSettingsPopup() {
  document.getElementById("settingsPopup").style.display = "flex";
  var count = Math.floor(Math.random() * 20) + 10;
  document.getElementById("referralCount").textContent = count;

  var activationDate = new Date();
  activationDate.setMonth(
    activationDate.getMonth() - Math.floor(Math.random() * 12)
  );
  activationDate.setDate(Math.floor(Math.random() * 28) + 1);
  document.getElementById("activationDate").textContent =
    activationDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  var expiryDate = new Date(activationDate);
  expiryDate.setFullYear(expiryDate.getFullYear() + 1);
  document.getElementById("expiryDate").textContent =
    expiryDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
}

function closePopup(popupId) {
  document.getElementById(popupId).style.display = "none";
}

function redeemToken() {
  var token = document.getElementById("redeemToken").value;
  if (token) {
    showNotification(
      '<i class="fas fa-check-circle"></i> Token redemption successful! Your subscription has been updated.'
    );
    closePopup("settingsPopup");
  } else {
    showNotification(
      '<i class="fas fa-exclamation-circle"></i> Please enter a valid token.',
      true
    );
  }
}

function copyReferralLink() {
  var referralLink = document.getElementById("referralLink");
  referralLink.select();
  document.execCommand("copy");
  showNotification(
    '<i class="fas fa-check-circle"></i> Copied to clipboard!'
  );
}

function copyCurrentToken() {
  var tokenElement = document.getElementById("currentToken");
  var range = document.createRange();
  range.selectNode(tokenElement);
  window.getSelection().removeAllRanges();
  window.getSelection().addRange(range);
  document.execCommand("copy");
  window.getSelection().removeAllRanges();
  showNotification(
    '<i class="fas fa-check-circle"></i> Auth Key copied to clipboard!'
  );
}

function copyCurrentApiKey() {
  var tokenElement = document.getElementById("ApiKey");
  var range = document.createRange();
  range.selectNode(tokenElement);
  window.getSelection().removeAllRanges();
  window.getSelection().addRange(range);
  document.execCommand("copy");
  window.getSelection().removeAllRanges();
  showNotification(
    '<i class="fas fa-check-circle"></i> API Key copied to clipboard!'
  );
}

function refreshAuthToken() {
  showNotification(
    '<i class="fas fa-sync-alt"></i> Generating new auth key...'
  );
  setTimeout(function () {
    var newToken =
      "OSINT_" +
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);
    document.getElementById("currentToken").textContent = newToken;
    showNotification(
      '<i class="fas fa-check-circle"></i> New auth key generated!'
    );
  }, 1000);
}

function refreshApiKey() {
  showNotification(
    '<i class="fas fa-sync-alt"></i> Generating new API key...'
  );
  setTimeout(function () {
    var newApiKey =
      "https://osintkit.com/api/" +
      Math.random().toString(36).substring(2, 10);
    document.getElementById("ApiKey").textContent = newApiKey;
    showNotification(
      '<i class="fas fa-check-circle"></i> New API key generated!'
    );
  }, 1000);
}

function handleProfilePicUpload(event) {
  var file = event.target.files[0];
  if (file) {
    var reader = new FileReader();
    reader.onload = function (e) {
      var profileImage = document.getElementById("profileImage");
      var profilePlaceholder = document.getElementById("profilePlaceholder");

      profileImage.src = e.target.result;
      profileImage.style.display = "block";
      profilePlaceholder.style.display = "none";

      var headerAvatar = document.querySelector(".user-avatar");
      headerAvatar.style.backgroundImage = "url(" + e.target.result + ")";
      headerAvatar.style.backgroundSize = "cover";
      headerAvatar.textContent = "";
    };
    reader.readAsDataURL(file);
  }
}

function updateDisplayName() {
  var displayName = document.getElementById("displayName").value;
  if (displayName.trim()) {
    showNotification(
      '<i class="fas fa-check-circle"></i> Display name updated!'
    );
  } else {
    showNotification(
      '<i class="fas fa-exclamation-circle"></i> Please enter a valid display name',
      true
    );
  }
}

function initAnimations() {
  if (!animationsInitialized) {
    var cards = document.querySelectorAll(".card, .tool-card");
    cards.forEach(function (card, index) {
      card.style.animationDelay = index * 0.1 + "s";
    });
    animationsInitialized = true;
  }
}

function resetState() {
  animationsInitialized = false;
  allBreachData = [];
  notificationQueue = [];
  isNotificationShowing = false;
}

function getState() {
  return {
    animationsInitialized: animationsInitialized,
    allBreachData: allBreachData,
    notificationQueue: notificationQueue,
    isNotificationShowing: isNotificationShowing,
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    showNotification: showNotification,
    processNotificationQueue: processNotificationQueue,
    openLogoutPopup: openLogoutPopup,
    confirmLogout: confirmLogout,
    performSearch: performSearch,
    displaySearchResults: displaySearchResults,
    copyAllData: copyAllData,
    exportAllData: exportAllData,
    toggleMenu: toggleMenu,
    openSettingsPopup: openSettingsPopup,
    closePopup: closePopup,
    redeemToken: redeemToken,
    copyReferralLink: copyReferralLink,
    copyCurrentToken: copyCurrentToken,
    copyCurrentApiKey: copyCurrentApiKey,
    refreshAuthToken: refreshAuthToken,
    refreshApiKey: refreshApiKey,
    handleProfilePicUpload: handleProfilePicUpload,
    updateDisplayName: updateDisplayName,
    initAnimations: initAnimations,
    sampleData: sampleData,
    resetState: resetState,
    getState: getState,
  };
}
