// Local photo storage (no backend needed!)
let savedPhotos = [];

// DOM Elements
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const captureBtn = document.getElementById('captureBtn');
const retakeBtn = document.getElementById('retakeBtn');
const saveBtn = document.getElementById('saveBtn');
const gallerySection = document.getElementById('gallerySection');
const galleryContainer = document.getElementById('galleryContainer');
const photoCount = document.getElementById('photoCount');
const previewSection = document.getElementById('previewSection');
const previewImage = document.getElementById('previewImage');
const locationText = document.getElementById('locationText');
const cameraContainer = document.getElementById('cameraContainer');
const loadingSpinner = document.getElementById('loadingSpinner');
const cameraStatusIcon = document.getElementById('cameraStatusIcon');
const cameraStatus = document.getElementById('cameraStatus');
const locationStatusIcon = document.getElementById('locationStatusIcon');
const locationStatus = document.getElementById('locationStatus');

// State
let stream = null;
let capturedPhoto = null;
let locationData = {
    latitude: null,
    longitude: null,
    timestamp: null
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeCamera();
    initializeLocation();
});

// Camera Initialization
async function initializeCamera() {
    try {
        updateStatus('camera', 'checking', '⏳');
        
        // Request camera access
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'environment', // Use back camera on mobile
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        });

        video.srcObject = stream;
        video.play();
        
        // Hide loading spinner
        loadingSpinner.style.display = 'none';
        
        // Enable capture button
        captureBtn.disabled = false;
        
        updateStatus('camera', 'granted', '✅');
        showToast('success', 'Camera Ready', 'Camera access granted successfully');
        
    } catch (error) {
        console.error('Camera error:', error);
        loadingSpinner.style.display = 'none';
        updateStatus('camera', 'denied', '❌');
        
        let errorMessage = 'Camera access denied. Please enable camera permissions.';
        if (error.name === 'NotAllowedError') {
            errorMessage = 'Camera permission denied. Please allow camera access in your browser settings.';
        } else if (error.name === 'NotFoundError') {
            errorMessage = 'No camera found. Please connect a camera device.';
        } else if (error.name === 'NotReadableError') {
            errorMessage = 'Camera is being used by another application.';
        }
        
        showToast('error', 'Camera Error', errorMessage);
        cameraContainer.innerHTML = `<div style="padding: 40px; text-align: center; color: white;">
            <p style="font-size: 1.2em; margin-bottom: 10px;">⚠️ Camera Access Required</p>
            <p>${errorMessage}</p>
        </div>`;
    }
}

// Location Initialization
function initializeLocation() {
    if (!navigator.geolocation) {
        updateStatus('location', 'unsupported', '❌');
        showToast('error', 'Location Error', 'Geolocation is not supported by your browser');
        return;
    }

    updateStatus('location', 'checking', '⏳');
    
    const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(
        (position) => {
            locationData.latitude = position.coords.latitude;
            locationData.longitude = position.coords.longitude;
            locationData.timestamp = new Date().toISOString();
            
            updateStatus('location', 'granted', '✅');
            updateLocationDisplay();
            showToast('success', 'Location Captured', 'Location access granted successfully');
        },
        (error) => {
            console.error('Location error:', error);
            updateStatus('location', 'denied', '❌');
            
            let errorMessage = 'Location access denied. Please enable location permissions.';
            if (error.code === error.PERMISSION_DENIED) {
                errorMessage = 'Location permission denied. Please allow location access in your browser settings.';
            } else if (error.code === error.POSITION_UNAVAILABLE) {
                errorMessage = 'Location information unavailable.';
            } else if (error.code === error.TIMEOUT) {
                errorMessage = 'Location request timed out.';
            }
            
            showToast('error', 'Location Error', errorMessage);
            locationText.textContent = 'Location not available';
        },
        options
    );
}

// Update Location Display
function updateLocationDisplay() {
    if (locationData.latitude && locationData.longitude) {
        locationText.innerHTML = `
            <div style="margin-bottom: 8px;"><strong style="color: #667eea;">Latitude:</strong> ${locationData.latitude.toFixed(6)}</div>
            <div style="margin-bottom: 8px;"><strong style="color: #667eea;">Longitude:</strong> ${locationData.longitude.toFixed(6)}</div>
            <div><strong style="color: #667eea;">Time:</strong> ${new Date(locationData.timestamp).toLocaleString()}</div>
        `;
    }
}

// Update Status Display
function updateStatus(type, status, icon) {
    if (type === 'camera') {
        cameraStatusIcon.textContent = icon;
        const statusText = {
            'checking': 'Checking...',
            'granted': 'Ready',
            'denied': 'Access Denied'
        };
        cameraStatus.textContent = statusText[status] || 'Unknown';
        
        // Update status item styling
        const cameraStatusItem = cameraStatus.closest('.status-item');
        if (status === 'granted') {
            cameraStatusItem.style.borderLeft = '4px solid #28a745';
        } else if (status === 'denied') {
            cameraStatusItem.style.borderLeft = '4px solid #dc3545';
        }
    } else if (type === 'location') {
        locationStatusIcon.textContent = icon;
        const statusText = {
            'checking': 'Checking...',
            'granted': 'Captured',
            'denied': 'Access Denied',
            'unsupported': 'Not Supported'
        };
        locationStatus.textContent = statusText[status] || 'Unknown';
        
        // Update status item styling
        const locationStatusItem = locationStatus.closest('.status-item');
        if (status === 'granted') {
            locationStatusItem.style.borderLeft = '4px solid #28a745';
        } else if (status === 'denied' || status === 'unsupported') {
            locationStatusItem.style.borderLeft = '4px solid #dc3545';
        }
    }
}

// Capture Photo
captureBtn.addEventListener('click', () => {
    if (!stream) {
        showToast('error', 'Error', 'Camera not initialized');
        return;
    }

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert canvas to blob
    canvas.toBlob((blob) => {
        capturedPhoto = blob;
        
        // Display preview
        const imageUrl = URL.createObjectURL(blob);
        previewImage.src = imageUrl;
        previewSection.style.display = 'block';
        
        // Hide video, show preview
        video.style.display = 'none';
        captureBtn.style.display = 'none';
        retakeBtn.style.display = 'inline-flex';
        
        // Update location if not already captured
        if (!locationData.latitude || !locationData.longitude) {
            initializeLocation();
        } else {
            updateLocationDisplay();
        }
        
        showToast('info', 'Photo Captured', 'Photo captured successfully. Ready to upload.');
    }, 'image/jpeg', 0.9);
});

// Retake Photo
retakeBtn.addEventListener('click', () => {
    // Reset preview
    previewSection.style.display = 'none';
    video.style.display = 'block';
    captureBtn.style.display = 'inline-flex';
    retakeBtn.style.display = 'none';
    
    // Clear captured photo
    if (previewImage.src) {
        URL.revokeObjectURL(previewImage.src);
    }
    capturedPhoto = null;
    
    showToast('info', 'Retake', 'Ready to capture a new photo.');
});

// Save Photo (adds to local gallery)
saveBtn.addEventListener('click', async () => {
    if (!capturedPhoto) {
        showToast('error', 'Error', 'No photo captured');
        return;
    }

    if (!locationData.latitude || !locationData.longitude) {
        showToast('error', 'Error', 'Location not available. Please allow location access.');
        return;
    }

    // Disable save button
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<span>Saving...</span>';

    // Show saving in progress notification
    const progressToast = showToast('info', 'Saving Photo', 'Processing photo and location data...', false);

    try {
        // Update progress toast
        if (progressToast) {
            const messageEl = progressToast.querySelector('.toast-message');
            if (messageEl) {
                messageEl.textContent = 'Converting photo...';
            }
        }

        // Generate unique ID
        const timestamp = Date.now();
        const photoId = `photo_${timestamp}`;

        // Convert photo to base64 for storage
        const base64String = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(capturedPhoto);
        });

        // Update progress toast
        if (progressToast) {
            const messageEl = progressToast.querySelector('.toast-message');
            if (messageEl) {
                messageEl.textContent = 'Saving photo and location data...';
            }
        }

        // Prepare photo data
        const photoData = {
            id: photoId,
            imageUrl: base64String, // Base64 encoded image
            photoSize: capturedPhoto.size,
            latitude: locationData.latitude,
            longitude: locationData.longitude,
            capturedAt: locationData.timestamp,
            createdAt: new Date().toISOString()
        };

        // Add to local storage
        savedPhotos.push(photoData);

        // Update gallery
        addPhotoToGallery(photoData);
        updateGalleryDisplay();

        // Remove progress toast
        if (progressToast) {
            progressToast.remove();
        }

        // Success!
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<span>Save Photo</span>';
        
        showToast('success', 'Save Successful', 'Photo and location data saved successfully!');
        
        // Reset after 1 second
        setTimeout(() => {
            retakeBtn.click();
        }, 1000);

    } catch (error) {
        console.error('Save error:', error);
        
        // Remove progress toast
        if (progressToast) {
            progressToast.remove();
        }
        
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<span>Save Photo</span>';
        showToast('error', 'Save Failed', 'Failed to save photo. Please try again.');
    }
});

// Add photo to gallery
function addPhotoToGallery(photoData) {
    const photoCard = document.createElement('div');
    photoCard.className = 'gallery-item';
    photoCard.innerHTML = `
        <div class="gallery-image-wrapper">
            <img src="${photoData.imageUrl}" alt="Captured photo" class="gallery-image">
        </div>
        <div class="gallery-info">
            <div class="gallery-location">
                <svg class="gallery-location-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <div class="gallery-coords">
                    <span class="coord-label">Lat:</span>
                    <span class="coord-value">${photoData.latitude.toFixed(6)}</span>
                </div>
                <div class="gallery-coords">
                    <span class="coord-label">Lng:</span>
                    <span class="coord-value">${photoData.longitude.toFixed(6)}</span>
                </div>
            </div>
            <div class="gallery-time">
                ${new Date(photoData.capturedAt).toLocaleString()}
            </div>
        </div>
    `;
    galleryContainer.appendChild(photoCard);
}

// Update gallery display
function updateGalleryDisplay() {
    if (savedPhotos.length > 0) {
        gallerySection.style.display = 'block';
        photoCount.textContent = `(${savedPhotos.length})`;
    } else {
        gallerySection.style.display = 'none';
    }
}

// Toast Notification System
function showToast(type, title, message, autoClose = true) {
    const toastContainer = document.getElementById('toastContainer');
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
        warning: '⚠️'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto close after 5 seconds
    if (autoClose) {
        setTimeout(() => {
            if (toast.parentElement) {
                toast.style.animation = 'slideOut 0.3s ease-out';
                setTimeout(() => toast.remove(), 300);
            }
        }, 5000);
    }
    
    return toast;
}

// Add slideOut animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
});

