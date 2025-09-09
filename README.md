# Fake Review Detector Chrome Extension

A Chrome Extension that analyzes reviews on product pages and highlights potentially fake reviews using machine learning techniques.

## Features

- 🕵️ **Automatic Detection**: Automatically scans review text on product pages
- 🎨 **Visual Highlighting**: Green borders for authentic reviews, red for suspicious ones
- ⚡ **Real-time Processing**: Works with dynamically loaded content
- 🎛️ **Toggle Control**: Easy on/off switch via popup interface
- 📊 **Statistics**: View detection stats for the current page
- 🌐 **Universal**: Works on all websites with review content

## Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder
5. The extension icon will appear in your Chrome toolbar

## How It Works

### Current Implementation (Placeholder)
The extension currently uses a simple placeholder algorithm that:
- Looks for common suspicious patterns in review text
- Combines pattern matching with random factors
- Returns "authentic" or "fake" classifications

### Future ML Integration
Replace the `predictReview()` function in `content.js` with your ML model API:

```javascript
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
```

## File Structure

```
├── manifest.json          # Extension manifest (Manifest V3)
├── content.js             # Main content script
├── content.css            # Styling for review highlights
├── popup.html             # Popup interface
├── popup.js               # Popup functionality
└── README.md              # This file
```

## Technical Details

### Content Script Features
- **Multiple Selectors**: Supports various review element selectors across different websites
- **Dynamic Content**: Uses MutationObserver to handle dynamically loaded reviews
- **Duplicate Prevention**: Tracks processed reviews to avoid re-processing
- **Performance Optimized**: Debounced detection for better performance

### Popup Features
- **Toggle Control**: Enable/disable detection with visual feedback
- **Live Statistics**: Real-time stats showing total, authentic, and suspicious reviews
- **Modern UI**: Clean, responsive design with gradient background

### Permissions Used
- `activeTab`: Access to current tab content
- `scripting`: Execute scripts on web pages
- `storage`: Store user preferences
- `host_permissions`: Access to all URLs for review detection

## Customization

### Adding New Review Selectors
Edit the `reviewSelectors` array in `content.js`:

```javascript
const reviewSelectors = [
  '.review-text',           // Your custom selector
  '.your-site-review',      // Add site-specific selectors
  // ... existing selectors
];
```

### Styling Modifications
Update `content.css` to change highlight colors and styles:

```css
.frfd-authentic {
  border: 2px solid #your-color !important;
  background-color: rgba(your-color, 0.1) !important;
}
```

## Development

### Testing
1. Load the extension in Chrome developer mode
2. Navigate to any product page with reviews
3. Open browser console to see detection logs
4. Use the popup to toggle detection and view stats

### Debugging
- Check browser console for detection logs
- Use Chrome DevTools to inspect highlighted elements
- Monitor network requests for ML API calls (when integrated)

## Future Enhancements

- [ ] Machine Learning model integration
- [ ] Support for more e-commerce platforms
- [ ] Confidence scores for predictions
- [ ] User feedback system
- [ ] Batch processing for better performance
- [ ] Cloud-based ML model deployment
- [ ] Analytics and reporting features

## License

This project is open source and available under the MIT License.

## Support

For issues, feature requests, or questions, please create an issue in the repository.