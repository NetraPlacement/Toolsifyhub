/**
 * YouTube Thumbnail Downloader
 * A tool to download YouTube video thumbnails in various resolutions
 */

class YouTubeThumbnailDownloader {
    constructor() {
        // DOM Elements
        this.youtubeUrlInput = document.getElementById('youtubeUrl');
        this.getThumbnailsBtn = document.getElementById('getThumbnailsBtn');
        this.downloadAllBtn = document.getElementById('downloadAllBtn');
        this.copyAllBtn = document.getElementById('copyAllBtn');
        this.selectAllCheckbox = document.getElementById('selectAll');
        this.thumbnailOptions = document.querySelectorAll('.thumbnail-options input[type="checkbox"]');
        this.resultContainer = document.getElementById('resultContainer');
        this.thumbnailsGrid = document.getElementById('thumbnailsGrid');
        this.errorContainer = document.getElementById('errorContainer');
        this.videoInfoContainer = document.getElementById('videoInfo');
        this.themeToggleBtn = document.getElementById('themeToggle');
        this.recentVideosList = document.getElementById('recentVideosList');
        this.customFilenameInput = document.getElementById('customFilename');
        
        // State
        this.thumbnails = [];
        this.videoId = null;
        this.videoTitle = '';
        this.videoChannel = '';
        this.recentVideos = JSON.parse(localStorage.getItem('youtubeThumbnailRecentVideos')) || [];
        
        // Initialize event listeners
        this.initializeEventListeners();
    }
    
    initializeEventListeners() {
        // Get thumbnails button click
        this.getThumbnailsBtn.addEventListener('click', () => this.getThumbnails());
        
        // Download all selected button click
        this.downloadAllBtn.addEventListener('click', () => this.downloadSelectedThumbnails());
        
        // Copy all links button click
        this.copyAllBtn.addEventListener('click', () => this.copyAllLinks());
        
        // Select all checkbox change
        this.selectAllCheckbox.addEventListener('change', (e) => this.toggleSelectAll(e.target.checked));
        
        // Individual thumbnail option change
        this.thumbnailOptions.forEach(option => {
            option.addEventListener('change', () => this.updateSelectAllCheckbox());
        });
        
        // Handle Enter key in URL input
        this.youtubeUrlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.getThumbnails();
            }
        });
        
        // Theme toggle
        if (this.themeToggleBtn) {
            this.themeToggleBtn.addEventListener('click', () => this.toggleTheme());
        }
        
        // Initialize theme from localStorage
        this.initTheme();
        
        // Initialize recent videos list
        this.renderRecentVideos();
        
        // Add event delegation for recent videos list
        if (this.recentVideosList) {
            this.recentVideosList.addEventListener('click', (e) => {
                const listItem = e.target.closest('.recent-video-item');
                if (listItem) {
                    const videoId = listItem.dataset.videoId;
                    const videoTitle = listItem.dataset.videoTitle;
                    this.loadRecentVideo(videoId, videoTitle);
                }
            });
        }
    }
    
    // Extract video ID from YouTube URL
    extractVideoId(url) {
        if (!url) return null;
        
        // Handle different YouTube URL formats
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        
        return (match && match[2].length === 11) ? match[2] : null;
    }
    
    // Get video information using YouTube Data API (optional - requires API key)
    async getVideoInfo(videoId) {
        try {
            // This is a placeholder - in a production environment, you would need to use the YouTube Data API
            // with a valid API key to get the video information
            // For now, we'll return mock data
            return {
                title: 'YouTube Video',
                channelTitle: 'Channel Name',
                description: 'Video description would appear here if using the YouTube Data API.'
            };
        } catch (error) {
            console.error('Error fetching video info:', error);
            return {
                title: 'YouTube Video',
                channelTitle: 'Channel Name',
                description: ''
            };
        }
    }
    
    // Generate thumbnail URLs for all available resolutions
    generateThumbnailUrls(videoId) {
        const baseUrl = 'https://img.youtube.com/vi/';
        
        return [
            {
                id: 'maxres',
                label: 'Maximum Resolution',
                resolution: '1280x720',
                url: `${baseUrl}${videoId}/maxresdefault.jpg`
            },
            {
                id: 'hq',
                label: 'High Quality',
                resolution: '480x360',
                url: `${baseUrl}${videoId}/hqdefault.jpg`
            },
            {
                id: 'mq',
                label: 'Medium Quality',
                resolution: '320x180',
                url: `${baseUrl}${videoId}/mqdefault.jpg`
            },
            {
                id: 'sd',
                label: 'Standard Definition',
                resolution: '640x480',
                url: `${baseUrl}${videoId}/sddefault.jpg`
            },
            {
                id: 'default',
                label: 'Default',
                resolution: '120x90',
                url: `${baseUrl}${videoId}/default.jpg`
            },
            // Additional thumbnail formats
            {
                id: 'hq1',
                label: 'High Quality 1',
                resolution: '480x360',
                url: `${baseUrl}${videoId}/hq1.jpg`
            },
            {
                id: 'hq2',
                label: 'High Quality 2',
                resolution: '480x360',
                url: `${baseUrl}${videoId}/hq2.jpg`
            },
            {
                id: 'hq3',
                label: 'High Quality 3',
                resolution: '480x360',
                url: `${baseUrl}${videoId}/hq3.jpg`
            },
            {
                id: 'hqdefault_live',
                label: 'Live Thumbnail',
                resolution: '480x360',
                url: `${baseUrl}${videoId}/hqdefault_live.jpg`
            },
            // WebP format (smaller file size)
            {
                id: 'maxres_webp',
                label: 'Max Res (WebP)',
                resolution: '1280x720',
                url: `${baseUrl}${videoId}/maxresdefault.webp`,
                format: 'webp'
            },
            // 0-3 thumbnails (for videos with multiple thumbnails)
            ...Array.from({ length: 4 }, (_, i) => ({
                id: `thumb${i}`,
                label: `Thumbnail ${i + 1}`,
                resolution: '480x360',
                url: `${baseUrl}${videoId}/${i}.jpg`
            }))
        ];
    }
    
    // Check if an image exists at the given URL
    async checkImageExists(url) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            img.src = url;
        });
    }
    
    // Filter out invalid thumbnail URLs
    async filterValidThumbnails(thumbnails) {
        const validThumbnails = [];
        
        // Always include the default thumbnails
        const defaultThumbnails = ['maxres', 'hq', 'mq', 'sd', 'default'];
        const defaultThumbnailObjs = thumbnails.filter(t => defaultThumbnails.includes(t.id));
        
        // Check additional thumbnails
        const additionalThumbnails = thumbnails.filter(t => !defaultThumbnails.includes(t.id));
        
        // Add default thumbnails first
        validThumbnails.push(...defaultThumbnailObjs);
        
        // Check additional thumbnails in parallel
        const additionalChecks = await Promise.all(
            additionalThumbnails.map(async (thumbnail) => {
                const exists = await this.checkImageExists(thumbnail.url);
                return exists ? thumbnail : null;
            })
        );
        
        // Add valid additional thumbnails
        additionalChecks.forEach(thumbnail => {
            if (thumbnail) {
                validThumbnails.push(thumbnail);
            }
        });
        
        return validThumbnails;
    }
    
    // Get thumbnails for the provided YouTube URL
    async getThumbnails() {
        const url = this.youtubeUrlInput.value.trim();
        
        if (!url) {
            this.showError('Please enter a YouTube video URL');
            return;
        }
        
        // Extract video ID
        const videoId = this.extractVideoId(url);
        
        if (!videoId) {
            this.showError('Invalid YouTube URL. Please enter a valid YouTube video URL.');
            return;
        }
        
        // Reset state
        this.videoId = videoId;
        this.thumbnails = [];
        this.thumbnailsGrid.innerHTML = '';
        this.resultContainer.style.display = 'none';
        this.errorContainer.style.display = 'none';
        
        // Show loading state
        this.setLoadingState(true);
        
        try {
            // Get video information
            const videoInfo = await this.getVideoInfo(videoId);
            this.videoTitle = videoInfo.title;
            this.videoChannel = videoInfo.channelTitle;
            
            // Display video information
            this.displayVideoInfo(videoInfo);
            
            // Add to recent videos
            this.addToRecentVideos(videoId, this.videoTitle, this.videoChannel);
            
            // Generate all possible thumbnail URLs
            const allThumbnails = this.generateThumbnailUrls(videoId);
            
            // Filter out invalid thumbnails
            this.thumbnails = await this.filterValidThumbnails(allThumbnails);
            
            if (this.thumbnails.length === 0) {
                throw new Error('No thumbnails found for this video');
            }
            
            // Display thumbnails
            this.displayThumbnails();
            this.resultContainer.style.display = 'block';
            
            // Enable download and copy buttons
            this.downloadAllBtn.disabled = false;
            this.copyAllBtn.disabled = false;
            
        } catch (error) {
            console.error('Error getting thumbnails:', error);
            this.showError('Failed to get thumbnails. Please check the URL and try again.');
        } finally {
            this.setLoadingState(false);
        }
    }
    
    // Display video information
    displayVideoInfo(videoInfo) {
        if (!this.videoInfoContainer) return;
        
        this.videoInfoContainer.innerHTML = `
            <div class="video-info-card">
                <div class="video-thumbnail-preview">
                    <img src="https://img.youtube.com/vi/${this.videoId}/hqdefault.jpg" alt="${videoInfo.title}">
                </div>
                <div class="video-details">
                    <h3>${videoInfo.title}</h3>
                    <p class="channel-name">${videoInfo.channelTitle}</p>
                    ${videoInfo.description ? `<p class="video-description">${videoInfo.description}</p>` : ''}
                    <div class="video-actions">
                        <button class="btn btn-primary" id="watchOnYoutube" data-video-id="${this.videoId}">
                            <i class="fab fa-youtube"></i> Watch on YouTube
                        </button>
                        <button class="btn btn-secondary" id="copyVideoUrl">
                            <i class="fas fa-link"></i> Copy Video URL
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add event listeners for the new buttons
        const watchBtn = document.getElementById('watchOnYoutube');
        if (watchBtn) {
            watchBtn.addEventListener('click', () => {
                window.open(`https://youtube.com/watch?v=${this.videoId}`, '_blank');
            });
        }
        
        const copyUrlBtn = document.getElementById('copyVideoUrl');
        if (copyUrlBtn) {
            copyUrlBtn.addEventListener('click', () => {
                const videoUrl = `https://youtube.com/watch?v=${this.videoId}`;
                this.copyToClipboard(videoUrl, 'Video URL copied to clipboard!');
            });
        }
    }
    
    // Add video to recent videos list
    addToRecentVideos(videoId, title, channel) {
        // Check if video already exists in recent
        const existingIndex = this.recentVideos.findIndex(v => v.id === videoId);
        
        if (existingIndex !== -1) {
            // Remove existing entry to move it to the top
            this.recentVideos.splice(existingIndex, 1);
        }
        
        // Add to beginning of array
        this.recentVideos.unshift({
            id: videoId,
            title: title,
            channel: channel,
            timestamp: new Date().toISOString()
        });
        
        // Keep only the last 5 videos
        if (this.recentVideos.length > 5) {
            this.recentVideos = this.recentVideos.slice(0, 5);
        }
        
        // Save to localStorage
        localStorage.setItem('youtubeThumbnailRecentVideos', JSON.stringify(this.recentVideos));
        
        // Update the UI
        this.renderRecentVideos();
    }
    
    // Render recent videos list
    renderRecentVideos() {
        if (!this.recentVideosList) return;
        
        if (this.recentVideos.length === 0) {
            this.recentVideosList.innerHTML = '<p class="no-recent">No recent videos</p>';
            return;
        }
        
        this.recentVideosList.innerHTML = this.recentVideos.map(video => `
            <div class="recent-video-item" data-video-id="${video.id}" data-video-title="${video.title}">
                <img src="https://img.youtube.com/vi/${video.id}/default.jpg" alt="${video.title}">
                <div class="recent-video-info">
                    <div class="recent-video-title">${video.title}</div>
                    <div class="recent-video-channel">${video.channel}</div>
                </div>
            </div>
        `).join('');
    }
    
    // Load a recent video
    loadRecentVideo(videoId, videoTitle) {
        this.youtubeUrlInput.value = `https://youtube.com/watch?v=${videoId}`;
        this.videoId = videoId;
        this.videoTitle = videoTitle;
        this.getThumbnails();
    }
    
    // Toggle between light and dark theme
    toggleTheme() {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('youtubeThumbnailDarkMode', isDark);
        this.updateThemeIcon(isDark);
    }
    
    // Initialize theme from localStorage
    initTheme() {
        const isDark = localStorage.getItem('youtubeThumbnailDarkMode') === 'true';
        if (isDark) {
            document.body.classList.add('dark-theme');
        }
        this.updateThemeIcon(isDark);
    }
    
    // Update theme toggle icon
    updateThemeIcon(isDark) {
        if (!this.themeToggleBtn) return;
        const icon = this.themeToggleBtn.querySelector('i');
        if (icon) {
            icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        }
    }
    
    // Display thumbnails in the grid
    displayThumbnails() {
        this.thumbnailsGrid.innerHTML = '';
        
        this.thumbnails.forEach((thumb, index) => {
            const thumbItem = document.createElement('div');
            thumbItem.className = 'thumbnail-item';
            thumbItem.dataset.id = thumb.id;
            
            // Generate a clean filename
            const cleanTitle = this.videoTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const filename = this.customFilenameInput && this.customFilenameInput.value 
                ? `${this.customFilenameInput.value}_${thumb.id}` 
                : `youtube_${this.videoId}_${thumb.id}`;
            
            // Check if this thumbnail is selected in the options
            const option = document.getElementById(thumb.id);
            const isSelected = option ? option.checked : false;
            
            thumbItem.innerHTML = `
                <div class="thumbnail-preview">
                    <img src="${thumb.url}" alt="${thumb.label}" loading="lazy">
                </div>
                <div class="thumbnail-info">
                    <h4>${thumb.label} (${thumb.resolution})</h4>
                    <div class="thumbnail-actions">
                        <button class="btn btn-primary download-btn" data-url="${thumb.url}" data-filename="${this.videoId}_${thumb.id}.jpg">
                            <i class="fas fa-download"></i> Download
                        </button>
                        <button class="btn btn-secondary copy-btn" data-url="${thumb.url}">
                            <i class="far fa-copy"></i> Copy Link
                        </button>
                    </div>
                </div>
            `;
            
            // Add event listeners for the buttons
            const downloadBtn = thumbItem.querySelector('.download-btn');
            const copyBtn = thumbItem.querySelector('.copy-btn');
            
            downloadBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.downloadThumbnail(
                    downloadBtn.dataset.url,
                    downloadBtn.dataset.filename
                );
            });
            
            copyBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.copyToClipboard(copyBtn.dataset.url, 'Thumbnail URL copied to clipboard!');
            });
            
            // Add click event to preview the image in a lightbox
            thumbItem.addEventListener('click', () => {
                this.previewImage(thumb.url);
            });
            
            this.thumbnailsGrid.appendChild(thumbItem);
        });
    }
    
    // Download a thumbnail
    downloadThumbnail(url, filename) {
        // Add loading state
        const originalText = this.downloadAllBtn.innerHTML;
        this.downloadAllBtn.disabled = true;
        this.downloadAllBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Downloading...';
        
        fetch(url)
            .then(response => response.blob())
            .then(blob => {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = filename || `youtube_thumbnail_${Date.now()}.jpg`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(a.href);
                
                // Show success message
                this.showToast('Download completed!');
            })
            .catch(error => {
                console.error('Download error:', error);
                this.showToast('Download failed. Please try again.', true);
            })
            .finally(() => {
                // Reset button state
                this.downloadAllBtn.disabled = false;
                this.downloadAllBtn.innerHTML = originalText;
            });
    }
    
    // Copy text to clipboard
    async copyToClipboard(text, successMessage = 'Copied to clipboard!') {
        try {
            await navigator.clipboard.writeText(text);
            this.showToast(successMessage);
        } catch (err) {
            console.error('Failed to copy:', err);
            this.showToast('Failed to copy to clipboard', true);
        }
    }
    
    // Preview image in a lightbox
    previewImage(url) {
        // Create lightbox elements if they don't exist
        let lightbox = document.getElementById('imageLightbox');
        let lightboxImg = document.getElementById('lightboxImage');
        let lightboxClose = document.getElementById('lightboxClose');
        
        if (!lightbox) {
            lightbox = document.createElement('div');
            lightbox.id = 'imageLightbox';
            lightbox.className = 'lightbox';
            lightbox.innerHTML = `
                <div class="lightbox-content">
                    <span id="lightboxClose" class="lightbox-close">&times;</span>
                    <img id="lightboxImage" src="" alt="Preview" class="lightbox-img">
                    <div class="lightbox-toolbar">
                        <button id="lightboxDownload" class="btn btn-primary">
                            <i class="fas fa-download"></i> Download
                        </button>
                        <button id="lightboxCopy" class="btn btn-secondary">
                            <i class="far fa-copy"></i> Copy URL
                        </button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(lightbox);
            
            // Add lightbox styles
            this.addLightboxStyles();
            
            // Get references to the new elements
            lightboxImg = document.getElementById('lightboxImage');
            lightboxClose = document.getElementById('lightboxClose');
            const lightboxDownload = document.getElementById('lightboxDownload');
            const lightboxCopy = document.getElementById('lightboxCopy');
            
            // Add event listeners
            lightboxClose.addEventListener('click', () => {
                lightbox.style.display = 'none';
            });
            
            lightbox.addEventListener('click', (e) => {
                if (e.target === lightbox) {
                    lightbox.style.display = 'none';
                }
            });
            
            lightboxDownload.addEventListener('click', () => {
                const filename = `youtube_thumbnail_${this.videoId}_${Date.now()}.jpg`;
                this.downloadThumbnail(lightboxImg.src, filename);
            });
            
            lightboxCopy.addEventListener('click', () => {
                this.copyToClipboard(lightboxImg.src, 'Image URL copied to clipboard!');
            });
            
            // Close on Escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && lightbox.style.display === 'flex') {
                    lightbox.style.display = 'none';
                }
            });
        }
        
        // Set the image source and display the lightbox
        lightboxImg.src = url;
        lightbox.style.display = 'flex';
    }
    
    // Add lightbox styles
    addLightboxStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .lightbox {
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0, 0, 0, 0.9);
                z-index: 1000;
                justify-content: center;
                align-items: center;
                padding: 20px;
                box-sizing: border-box;
            }
            
            .lightbox-content {
                position: relative;
                max-width: 90%;
                max-height: 90%;
                text-align: center;
            }
            
            .lightbox-img {
                max-width: 100%;
                max-height: 70vh;
                border-radius: 8px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            }
            
            .lightbox-close {
                position: absolute;
                top: -40px;
                right: -10px;
                color: #fff;
                font-size: 30px;
                font-weight: bold;
                cursor: pointer;
                transition: color 0.3s;
            }
            
            .lightbox-close:hover {
                color: #4299e1;
            }
            
            .lightbox-toolbar {
                margin-top: 20px;
                display: flex;
                gap: 10px;
                justify-content: center;
            }
            
            @media (max-width: 768px) {
                .lightbox-toolbar {
                    flex-direction: column;
                }
                
                .lightbox-toolbar .btn {
                    width: 100%;
                }
            }
        `;
        
        document.head.appendChild(style);
    }
    
    // Download all selected thumbnails
    downloadSelectedThumbnails() {
        const selectedThumbnails = this.getSelectedThumbnails();
        
        if (selectedThumbnails.length === 0) {
            this.showToast('Please select at least one thumbnail to download');
            return;
        }
        
        // Download each selected thumbnail
        selectedThumbnails.forEach(thumb => {
            const fileExtension = thumb.format || 'jpg';
        const filename = `${filename}.${fileExtension}`;
            this.downloadThumbnail(thumb.url, filename);
        });
        
        this.showToast(`Downloading ${selectedThumbnails.length} thumbnail(s)...`);
    }
    
    // Copy all selected thumbnail URLs to clipboard
    async copyAllLinks() {
        const selectedThumbnails = this.getSelectedThumbnails();
        
        if (selectedThumbnails.length === 0) {
            this.showToast('Please select at least one thumbnail to copy');
            return;
        }
        
        // Format the URLs with line breaks
        const urls = selectedThumbnails.map(thumb => 
            `${thumb.label} (${thumb.resolution}): ${thumb.url}`
        ).join('\n\n');
        
        await this.copyToClipboard(urls, `${selectedThumbnails.length} thumbnail URLs copied to clipboard!`);
    }
    
    // Get currently selected thumbnails based on checkboxes
    getSelectedThumbnails() {
        const selectedIds = [];
        
        // Get all checked checkboxes
        document.querySelectorAll('.thumbnail-options input[type="checkbox"]:checked').forEach(checkbox => {
            selectedIds.push(checkbox.id);
        });
        
        // Filter thumbnails based on selected IDs
        return this.thumbnails.filter(thumb => selectedIds.includes(thumb.id));
    }
    
    // Toggle select all checkboxes
    toggleSelectAll(checked) {
        this.thumbnailOptions.forEach(option => {
            option.checked = checked;
        });
    }
    
    // Update the "Select All" checkbox based on individual selections
    updateSelectAllCheckbox() {
        const allChecked = Array.from(this.thumbnailOptions).every(option => option.checked);
        const someChecked = Array.from(this.thumbnailOptions).some(option => option.checked);
        
        this.selectAllCheckbox.checked = allChecked;
        this.selectAllCheckbox.indeterminate = someChecked && !allChecked;
    }
    
    // Show error message
    showError(message) {
        this.errorContainer.textContent = message;
        this.errorContainer.style.display = 'block';
        this.resultContainer.style.display = 'none';
        
        // Scroll to error
        setTimeout(() => {
            this.errorContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
    }
    
    // Show toast notification
    showToast(message, isError = false) {
        // Remove existing toast if any
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            document.body.removeChild(existingToast);
        }
        
        // Create toast element
        const toast = document.createElement('div');
        toast.className = `toast ${isError ? 'error' : ''}`;
        toast.textContent = message;
        
        // Add to DOM
        document.body.appendChild(toast);
        
        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);
        
        // Remove after delay
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
    
    // Set loading state
    setLoadingState(isLoading) {
        if (isLoading) {
            this.getThumbnailsBtn.disabled = true;
            this.getThumbnailsBtn.classList.add('loading');
            this.getThumbnailsBtn.innerHTML = '<i class="fas fa-spinner"></i> Processing...';
        } else {
            this.getThumbnailsBtn.disabled = false;
            this.getThumbnailsBtn.classList.remove('loading');
            this.getThumbnailsBtn.innerHTML = '<i class="fas fa-search"></i> Get Thumbnails';
        }
    }
}

// Initialize the YouTube Thumbnail Downloader when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const thumbnailDownloader = new YouTubeThumbnailDownloader();
});
