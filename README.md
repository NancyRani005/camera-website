# 📸 Camera Photo Capture with Location Tracking

A modern web application that captures photos using device camera only (no file upload/gallery) and automatically captures location data, then uploads everything to JSONBin.io (100% free, no signup required!).

## ✨ Features

- ✅ **Camera-Only Photo Capture** - Uses `getUserMedia()` API, no file upload/gallery selection
- ✅ **Automatic Location Capture** - Uses Browser Geolocation API to get latitude/longitude
- ✅ **JSONBin.io Integration** - Stores photos and metadata in free JSON storage (no setup required!)
- ✅ **Real-time Notifications** - Toast notifications for upload progress, success, and failure
- ✅ **Modern UI** - Beautiful, responsive design with smooth animations
- ✅ **Permission Management** - Clear status indicators for camera and location permissions


## 📱 Usage

1. **Open the website** - The camera will automatically initialize
2. **Grant permissions** - Allow camera and location access when prompted
3. **Capture photo** - Click the "Capture Photo" button
4. **Review** - Preview your photo and location data
5. **Upload** - Click "Upload Photo" to send to Firebase
6. **Notifications** - Watch for toast notifications showing upload progress

## 🔒 Permissions Required

- **Camera Permission** - Mandatory for photo capture
- **Location Permission** - Mandatory for location tracking

## 🛠️ Technologies Used

- **HTML5** - Structure
- **CSS3** - Styling with modern animations
- **JavaScript (ES6+)** - Core functionality
- **getUserMedia() API** - Camera access
- **Geolocation API** - Location access

## 📁 Project Structure

```
website/
├── index.html      # Main HTML file
├── styles.css      # Styling
├── app.js          # Main JavaScript logic
└── README.md       # This file
```

## 🎨 Features Breakdown

### Camera Capture
- Uses `navigator.mediaDevices.getUserMedia()` API
- No file input or gallery selection
- Camera-only photo capture
- Automatic camera initialization on page load
- Mobile-friendly (uses back camera on mobile devices)

### Location Tracking
- Uses `navigator.geolocation.getCurrentPosition()` API
- Automatically captures latitude and longitude
- High accuracy location data
- Timestamp included


### Notifications
- Toast notifications for all actions
- Upload progress indication
- Success/error feedback
- Auto-dismiss after 5 seconds

## 🐛 Troubleshooting

### Camera not working?
- Ensure you're using HTTPS or localhost (required for getUserMedia)
- Check browser permissions in settings
- Try a different browser

### Location not working?
- Ensure location services are enabled on your device
- Check browser location permissions
- Try refreshing the page


## 📝 Notes

- **HTTPS Required**: For production, the app must be served over HTTPS (except localhost)
- **Browser Support**: Modern browsers only (Chrome, Firefox, Safari, Edge)
- **Mobile Support**: Works on mobile devices with camera and location services

## 🔐 Security Considerations

For production use:
1. Implement Firebase Authentication
2. Update security rules to require authentication
3. Add rate limiting
4. Validate and sanitize all inputs
5. Use HTTPS only




