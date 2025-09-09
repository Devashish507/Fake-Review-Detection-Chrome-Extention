// Fake Review Detector Popup Script
// Handles popup interface and communication with content script

class PopupController {
  constructor() {
    this.toggleSwitch = document.getElementById('toggleSwitch');
    this.totalReviewsEl = document.getElementById('totalReviews');
    this.authenticCountEl = document.getElementById('authenticCount');
    this.fakeCountEl = document.getElementById('fakeCount');
    
    this.init();
  }

  async init() {
    // Load current settings
    await this.loadSettings();
    
    // Set up event listeners
    this.toggleSwitch.addEventListener('click', () => {
      this.toggleDetection();
    });

    // Update stats
    await this.updateStats();
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get(['detectionEnabled']);
      const isEnabled = result.detectionEnabled !== false; // Default to true
      
      this.updateToggleUI(isEnabled);
    } catch (error) {
      console.error('Error loading settings:', error);
      this.updateToggleUI(true); // Default to enabled
    }
  }

  updateToggleUI(isEnabled) {
    if (isEnabled) {
      this.toggleSwitch.classList.add('active');
    } else {
      this.toggleSwitch.classList.remove('active');
    }
  }

  async toggleDetection() {
    try {
      const result = await chrome.storage.sync.get(['detectionEnabled']);
      const currentState = result.detectionEnabled !== false;
      const newState = !currentState;

      // Save new state
      await chrome.storage.sync.set({ detectionEnabled: newState });
      
      // Update UI
      this.updateToggleUI(newState);
      
      // Update stats after toggle
      setTimeout(() => {
        this.updateStats();
      }, 500);
      
    } catch (error) {
      console.error('Error toggling detection:', error);
    }
  }

  async updateStats() {
    try {
      // Get active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab) return;

      // Execute script to get stats from content page
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: this.getPageStats
      });

      if (results && results[0] && results[0].result) {
        const stats = results[0].result;
        this.displayStats(stats);
      }
    } catch (error) {
      console.error('Error updating stats:', error);
      // Display default stats if error
      this.displayStats({ total: 0, authentic: 0, fake: 0 });
    }
  }

  // This function will be injected into the content page
  getPageStats() {
    const authenticElements = document.querySelectorAll('.frfd-authentic');
    const fakeElements = document.querySelectorAll('.frfd-fake');
    
    // Also count reviews that might not be processed yet
    const allReviewSelectors = [
      '.review-text',
      '[data-testid*="review"]',
      '.review-body',
      '.review-content',
      '.user-review',
      '.comment-text',
      '.review p',
      '.review-item .text'
    ];

    let totalPotentialReviews = 0;
    allReviewSelectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      totalPotentialReviews += elements.length;
    });

    return {
      total: Math.max(totalPotentialReviews, authenticElements.length + fakeElements.length),
      authentic: authenticElements.length,
      fake: fakeElements.length
    };
  }

  displayStats(stats) {
    this.totalReviewsEl.textContent = stats.total;
    this.authenticCountEl.textContent = stats.authentic;
    this.fakeCountEl.textContent = stats.fake;
  }
}

// Initialize popup when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});

// Update stats when popup becomes visible
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    // Small delay to ensure content script has processed
    setTimeout(() => {
      const popup = new PopupController();
      popup.updateStats();
    }, 100);
  }
});