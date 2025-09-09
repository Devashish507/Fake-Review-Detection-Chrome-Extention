// Fake Review Detector Content Script
// This script analyzes reviews on product pages and highlights potentially fake ones

class FakeReviewDetector {
  constructor() {
    this.isEnabled = true;
    this.processedReviews = new Set();
    this.init();
  }

  async init() {
    // Check if extension is enabled
    const result = await chrome.storage.sync.get(['detectionEnabled']);
    this.isEnabled = result.detectionEnabled !== false; // Default to true

    if (this.isEnabled) {
      this.startDetection();
    }

    // Listen for storage changes (popup toggle)
    chrome.storage.onChanged.addListener((changes) => {
      if (changes.detectionEnabled) {
        this.isEnabled = changes.detectionEnabled.newValue;
        if (this.isEnabled) {
          this.startDetection();
        } else {
          this.clearHighlights();
        }
      }
    });
  }

  startDetection() {
    // Run initial detection
    this.detectFakeReviews();

    // Set up observer for dynamically loaded content
    this.observeChanges();
  }

  /**
   * Main function to detect and highlight fake reviews
   */
  detectFakeReviews() {
    // Look for review elements - common selectors for popular sites
    const reviewSelectors = [
      '.review-text',           // Generic review text class
      '[data-testid*="review"]', // Reviews with testid
      '.review-body',           // Common review body class
      '.review-content',        // Review content
      '.user-review',           // User review class
      '.comment-text',          // Comment/review text
      '.review p',              // Paragraphs within review containers
      '.review-item .text',     // Review item text
    ];

    let reviewElements = [];
    
    // Try each selector and collect all matching elements
    reviewSelectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      reviewElements.push(...Array.from(elements));
    });

    // Remove duplicates and already processed reviews
    reviewElements = reviewElements.filter(element => {
      const elementId = this.getElementId(element);
      if (this.processedReviews.has(elementId)) {
        return false;
      }
      this.processedReviews.add(elementId);
      return true;
    });

    console.log(`Fake Review Detector: Found ${reviewElements.length} reviews to analyze`);

    // Process each review
    reviewElements.forEach(reviewElement => {
      this.processReview(reviewElement);
    });
  }

  /**
   * Process individual review element
   * @param {HTMLElement} reviewElement - The review element to process
   */
  processReview(reviewElement) {
    const reviewText = this.extractReviewText(reviewElement);
    
    if (reviewText && reviewText.trim().length > 10) { // Minimum text length
      const prediction = this.predictReview(reviewText);
      this.highlightReview(reviewElement, prediction);
      
      console.log(`Review prediction: ${prediction}`, {
        text: reviewText.substring(0, 100) + '...',
        element: reviewElement
      });
    }
  }

  /**
   * Extract clean text from review element
   * @param {HTMLElement} element - Review element
   * @returns {string} - Clean review text
   */
  extractReviewText(element) {
    // Get text content, removing extra whitespace
    let text = element.textContent || element.innerText || '';
    return text.trim().replace(/\s+/g, ' ');
  }

  /**
   * PLACEHOLDER PREDICTION FUNCTION
   * TODO: Replace this with actual ML model API call
   * 
   * @param {string} reviewText - The review text to analyze
   * @returns {string} - Either "authentic" or "fake"
   */
  predictReview(reviewText) {
    // PLACEHOLDER: Random prediction for demonstration
    // Replace this entire function with your ML model API call
    
    /*
    FUTURE IMPLEMENTATION EXAMPLE:
    
    async predictReview(reviewText) {
      try {
        const response = await fetch('YOUR_ML_API_ENDPOINT', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer YOUR_API_KEY'
          },
          body: JSON.stringify({ text: reviewText })
        });
        
        const result = await response.json();
        return result.prediction; // 'authentic' or 'fake'
      } catch (error) {
        console.error('Prediction API error:', error);
        return 'authentic'; // Default to authentic on error
      }
    }
    */

    // CURRENT PLACEHOLDER LOGIC:
    // Simple heuristics for demonstration (replace with ML model)
    const suspiciousPatterns = [
      /amazing|incredible|perfect|best ever/gi,
      /changed my life|life changing/gi,
      /highly recommend|strongly recommend/gi,
      /five stars|5 stars|\*\*\*\*\*/gi
    ];

    const suspiciousCount = suspiciousPatterns.reduce((count, pattern) => {
      return count + (pattern.test(reviewText) ? 1 : 0);
    }, 0);

    // Random factor + simple pattern detection
    const randomFactor = Math.random();
    const suspicionScore = (suspiciousCount * 0.3) + (randomFactor * 0.7);

    return suspicionScore > 0.6 ? 'fake' : 'authentic';
  }

  /**
   * Highlight review based on prediction
   * @param {HTMLElement} element - Review element to highlight
   * @param {string} prediction - 'authentic' or 'fake'
   */
  highlightReview(element, prediction) {
    // Remove existing highlights
    element.classList.remove('frfd-authentic', 'frfd-fake');

    // Add new highlight class
    if (prediction === 'authentic') {
      element.classList.add('frfd-authentic');
    } else if (prediction === 'fake') {
      element.classList.add('frfd-fake');
    }

    // Add data attribute for debugging
    element.setAttribute('data-frfd-prediction', prediction);
  }

  /**
   * Observe DOM changes for dynamically loaded content
   */
  observeChanges() {
    const observer = new MutationObserver((mutations) => {
      let shouldRecheck = false;
      
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          // Check if new nodes might contain reviews
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Check if the added node or its children might be reviews
              const hasReviewElements = node.querySelector && (
                node.querySelector('.review-text') ||
                node.querySelector('.review-body') ||
                node.querySelector('.review-content') ||
                node.classList.contains('review-text') ||
                node.classList.contains('review-body')
              );
              
              if (hasReviewElements) {
                shouldRecheck = true;
              }
            }
          });
        }
      });

      if (shouldRecheck && this.isEnabled) {
        // Debounce the detection to avoid too many calls
        clearTimeout(this.detectionTimeout);
        this.detectionTimeout = setTimeout(() => {
          this.detectFakeReviews();
        }, 1000);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  /**
   * Clear all review highlights
   */
  clearHighlights() {
    const highlightedElements = document.querySelectorAll('.frfd-authentic, .frfd-fake');
    highlightedElements.forEach(element => {
      element.classList.remove('frfd-authentic', 'frfd-fake');
      element.removeAttribute('data-frfd-prediction');
    });
  }

  /**
   * Generate unique ID for element tracking
   * @param {HTMLElement} element 
   * @returns {string}
   */
  getElementId(element) {
    // Create a unique identifier based on element position and content
    const rect = element.getBoundingClientRect();
    const text = element.textContent.substring(0, 50);
    return `${rect.top}_${rect.left}_${text.replace(/\s/g, '_')}`;
  }
}

// Initialize the detector when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new FakeReviewDetector();
  });
} else {
  new FakeReviewDetector();
}