/**
 * Character Counter Tool
 * A comprehensive character counting and text analysis tool
 */

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const textInput = document.getElementById('textInput');
    const charCountEl = document.getElementById('charCount');
    const charWithSpacesEl = document.getElementById('charWithSpaces');
    const charWithoutSpacesEl = document.getElementById('charWithoutSpaces');
    const wordCountEl = document.getElementById('wordCount');
    const uniqueWordsEl = document.getElementById('uniqueWords');
    const sentenceCountEl = document.getElementById('sentenceCount');
    const avgSentenceLengthEl = document.getElementById('avgSentenceLength');
    const paragraphCountEl = document.getElementById('paragraphCount');
    const avgParagraphLengthEl = document.getElementById('avgParagraphLength');
    const readingTimeEl = document.getElementById('readingTime');
    const speakingTimeEl = document.getElementById('speakingTime');
    const charLimitInput = document.getElementById('charLimit');
    const applyLimitBtn = document.getElementById('applyLimitBtn');
    const charLimitDisplay = document.getElementById('charLimitDisplay');
    const remainingCharsEl = document.getElementById('remainingChars');
    const charProgress = document.getElementById('charProgress');
    const progressText = document.getElementById('progressText');
    const clearBtn = document.getElementById('clearBtn');
    const pasteBtn = document.getElementById('pasteBtn');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const shareBtn = document.getElementById('shareBtn');
    const fileInput = document.getElementById('fileInput');
    const uploadBtn = document.getElementById('uploadBtn');
    
    // Social media elements
    const twitterStatus = document.getElementById('twitterStatus');
    const twitterProgress = document.getElementById('twitterProgress');
    const facebookStatus = document.getElementById('facebookStatus');
    const facebookProgress = document.getElementById('facebookProgress');
    const instagramStatus = document.getElementById('instagramStatus');
    const instagramProgress = document.getElementById('instagramProgress');
    const linkedinStatus = document.getElementById('linkedinStatus');
    const linkedinProgress = document.getElementById('linkedinProgress');
    
    // Social media limits (characters)
    const SOCIAL_LIMITS = {
        twitter: 280,
        facebook: 63206,
        instagram: 2200,
        linkedin: 3000
    };
    
    // State
    let charLimit = null;
    
    // Event Listeners
    textInput.addEventListener('input', updateCounts);
    clearBtn.addEventListener('click', clearText);
    pasteBtn.addEventListener('click', pasteText);
    copyBtn.addEventListener('click', copyToClipboard);
    downloadBtn.addEventListener('click', downloadText);
    shareBtn.addEventListener('click', shareText);
    applyLimitBtn.addEventListener('click', applyCharLimit);
    charLimitInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') applyCharLimit();
    });
    
    // Common limit buttons
    document.querySelectorAll('.common-limits .btn-tiny').forEach(btn => {
        btn.addEventListener('click', function() {
            const limit = parseInt(this.getAttribute('data-limit'));
            charLimitInput.value = limit;
            applyCharLimit(limit);
        });
    });
    
    // File upload
    uploadBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileUpload);
    
    // Initialize with empty string to show default state
    updateCounts();
    
    /**
     * Main function to update all counts and analysis
     */
    function updateCounts() {
        const text = textInput.value;
        const textWithoutSpaces = text.replace(/\s+/g, '');
        
        // Basic counts
        const charCount = text.length;
        const wordCount = countWords(text);
        const sentenceCount = countSentences(text);
        const paragraphCount = countParagraphs(text);
        
        // Update basic counts in UI
        charCountEl.textContent = charCount.toLocaleString();
        charWithSpacesEl.textContent = `${charCount.toLocaleString()} with spaces`;
        charWithoutSpacesEl.textContent = `${textWithoutSpaces.length.toLocaleString()} without spaces`;
        wordCountEl.textContent = wordCount.toLocaleString();
        sentenceCountEl.textContent = sentenceCount.toLocaleString();
        paragraphCountEl.textContent = paragraphCount.toLocaleString();
        
        // Calculate and update reading/speaking time
        const readingTime = calculateReadingTime(wordCount);
        const speakingTime = calculateSpeakingTime(wordCount);
        readingTimeEl.textContent = readingTime;
        speakingTimeEl.textContent = `${speakingTime} min speaking`;
        
        // Calculate and update averages
        const avgSentenceLength = sentenceCount > 0 ? (wordCount / sentenceCount).toFixed(1) : 0;
        const avgParagraphLength = paragraphCount > 0 ? (sentenceCount / paragraphCount).toFixed(1) : 0;
        
        avgSentenceLengthEl.textContent = `${avgSentenceLength} words/sentence`;
        avgParagraphLengthEl.textContent = `${avgParagraphLength} sentences/paragraph`;
        
        // Calculate unique words
        const uniqueWordsCount = countUniqueWords(text);
        uniqueWordsEl.textContent = `${uniqueWordsCount.toLocaleString()} unique`;
        
        // Update character limit progress
        updateCharLimitProgress(charCount);
        
        // Update social media limits
        updateSocialMediaCounts(charCount);
    }
    
    /**
     * Count words in the text
     */
    function countWords(text) {
        if (!text.trim()) return 0;
        // Match word characters (letters, numbers, apostrophes, hyphens) between word boundaries
        const words = text.match(/[\p{L}\d'-]+/gu);
        return words ? words.length : 0;
    }
    
    /**
     * Count unique words in the text
     */
    function countUniqueWords(text) {
        if (!text.trim()) return 0;
        const words = text.toLowerCase().match(/[\p{L}\d'-]+/gu) || [];
        const uniqueWords = new Set(words);
        return uniqueWords.size;
    }
    
    /**
     * Count sentences in the text
     */
    function countSentences(text) {
        if (!text.trim()) return 0;
        // Split on sentence-ending punctuation followed by whitespace or end of string
        const sentences = text.split(/[.!?]+\s+|$/);
        // Filter out empty strings from the array
        return sentences.filter(sentence => sentence.trim().length > 0).length;
    }
    
    /**
     * Count paragraphs in the text
     */
    function countParagraphs(text) {
        if (!text.trim()) return 0;
        // Split on newlines and filter out empty lines
        const paragraphs = text.split(/\n+/).filter(para => para.trim().length > 0);
        return paragraphs.length || 1; // At least 1 paragraph if there's any text
    }
    
    /**
     * Calculate reading time in minutes
     */
    function calculateReadingTime(wordCount) {
        const wordsPerMinute = 200; // Average reading speed
        const time = Math.ceil(wordCount / wordsPerMinute);
        return time === 0 ? '< 1' : time.toString();
    }
    
    /**
     * Calculate speaking time in minutes
     */
    function calculateSpeakingTime(wordCount) {
        const wordsPerMinute = 125; // Average speaking speed
        const time = (wordCount / wordsPerMinute).toFixed(1);
        return time === '0.0' ? '< 0.1' : time;
    }
    
    /**
     * Apply character limit and update UI
     */
    function applyCharLimit(limit = null) {
        if (limit === null) {
            limit = parseInt(charLimitInput.value);
        } else {
            charLimitInput.value = limit;
        }
        
        if (isNaN(limit) || limit <= 0) {
            charLimit = null;
            charLimitDisplay.textContent = '∞';
            remainingCharsEl.textContent = 'No limit set';
            remainingCharsEl.className = '';
            progressText.textContent = '0/∞';
            charProgress.style.width = '0%';
            charProgress.className = 'progress';
            return;
        }
        
        charLimit = limit;
        charLimitDisplay.textContent = limit.toLocaleString();
        
        // Update progress with new limit
        updateCharLimitProgress(textInput.value.length);
    }
    
    /**
     * Update character limit progress bar and status
     */
    function updateCharLimitProgress(charCount) {
        if (charLimit === null) {
            progressText.textContent = `${charCount.toLocaleString()}/∞`;
            charProgress.style.width = '0%';
            remainingCharsEl.textContent = 'No limit set';
            remainingCharsEl.className = '';
            return;
        }
        
        const percentage = Math.min(100, (charCount / charLimit) * 100);
        const remaining = Math.max(0, charLimit - charCount);
        
        // Update progress bar
        charProgress.style.width = `${percentage}%`;
        progressText.textContent = `${charCount.toLocaleString()}/${charLimit.toLocaleString()}`;
        
        // Update status text and styling
        if (charCount > charLimit) {
            remainingCharsEl.textContent = `${Math.abs(remaining).toLocaleString()} over limit`;
            remainingCharsEl.className = 'limit-exceeded';
            charProgress.className = 'progress progress-danger';
        } else if (charCount > charLimit * 0.9) {
            remainingCharsEl.textContent = `${remaining.toLocaleString()} remaining (${Math.round(100 - percentage)}%)`;
            remainingCharsEl.className = 'limit-warning';
            charProgress.className = 'progress progress-warning';
        } else if (charCount > 0) {
            remainingCharsEl.textContent = `${remaining.toLocaleString()} remaining (${Math.round(100 - percentage)}%)`;
            remainingCharsEl.className = 'limit-good';
            charProgress.className = 'progress progress-success';
        } else {
            remainingCharsEl.textContent = `${charLimit.toLocaleString()} character limit`;
            remainingCharsEl.className = '';
            charProgress.className = 'progress';
        }
    }
    
    /**
     * Update social media character counts and progress bars
     */
    function updateSocialMediaCounts(charCount) {
        // Update each social media progress
        updateSocialProgress('twitter', charCount);
        updateSocialProgress('facebook', charCount);
        updateSocialProgress('instagram', charCount);
        updateSocialProgress('linkedin', charCount);
    }
    
    /**
     * Update progress for a specific social media platform
     */
    function updateSocialProgress(platform, charCount) {
        const limit = SOCIAL_LIMITS[platform];
        const percentage = Math.min(100, (charCount / limit) * 100);
        const remaining = Math.max(0, limit - charCount);
        
        // Get DOM elements
        const statusEl = document.getElementById(`${platform}Status`);
        const progressEl = document.getElementById(`${platform}Progress`);
        const textEl = statusEl.querySelector('.status-text');
        
        // Update progress bar
        progressEl.style.width = `${percentage}%`;
        
        // Update status text
        if (charCount > limit) {
            textEl.textContent = `${Math.abs(remaining).toLocaleString()} over limit`;
            textEl.className = 'status-text limit-exceeded';
            progressEl.className = 'social-progress-bar progress-danger';
        } else if (charCount > limit * 0.9) {
            textEl.textContent = `${remaining.toLocaleString()} remaining (${Math.round(100 - percentage)}%)`;
            textEl.className = 'status-text limit-warning';
            progressEl.className = 'social-progress-bar progress-warning';
        } else if (charCount > 0) {
            textEl.textContent = `${remaining.toLocaleString()} remaining (${Math.round(100 - percentage)}%)`;
            textEl.className = 'status-text limit-good';
            progressEl.className = 'social-progress-bar progress-success';
        } else {
            textEl.textContent = '0% used';
            textEl.className = 'status-text';
            progressEl.className = 'social-progress-bar';
        }
    }
    
    /**
     * Clear the text input and reset all counts
     */
    function clearText() {
        textInput.value = '';
        updateCounts();
        textInput.focus();
        showNotification('Text cleared', 'success');
    }
    
    /**
     * Paste text from clipboard
     */
    async function pasteText() {
        try {
            const text = await navigator.clipboard.readText();
            textInput.value = text;
            updateCounts();
            showNotification('Text pasted from clipboard', 'success');
        } catch (err) {
            console.error('Failed to read clipboard:', err);
            showNotification('Failed to access clipboard. Please paste manually.', 'error');
        }
    }
    
    /**
     * Copy text to clipboard
     */
    async function copyToClipboard() {
        if (!textInput.value.trim()) {
            showNotification('No text to copy', 'warning');
            return;
        }
        
        try {
            await navigator.clipboard.writeText(textInput.value);
            showNotification('Text copied to clipboard', 'success');
        } catch (err) {
            console.error('Failed to copy text:', err);
            showNotification('Failed to copy text', 'error');
        }
    }
    
    /**
     * Download the text as a file
     */
    function downloadText() {
        const text = textInput.value.trim();
        if (!text) {
            showNotification('No text to download', 'warning');
            return;
        }
        
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `character-counter-${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showNotification('Download started', 'success');
    }
    
    /**
     * Share the text using the Web Share API
     */
    async function shareText() {
        const text = textInput.value.trim();
        if (!text) {
            showNotification('No text to share', 'warning');
            return;
        }
        
        try {
            await navigator.share({
                title: 'Text from Character Counter',
                text: text,
                url: window.location.href
            });
        } catch (err) {
            // User canceled the share or Web Share API not supported
            console.log('Share failed:', err);
            
            // Fallback: Copy to clipboard
            try {
                await navigator.clipboard.writeText(text);
                showNotification('Text copied to clipboard', 'info');
            } catch (err) {
                console.error('Failed to copy text:', err);
                showNotification('Sharing not supported. Please copy the text manually.', 'error');
            }
        }
    }
    
    /**
     * Handle file upload
     */
    function handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        // Check file size (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            showNotification('File is too large. Maximum size is 5MB.', 'error');
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                let content = e.target.result;
                
                // Handle different file types
                if (file.name.endsWith('.pdf')) {
                    // For PDFs, we'll just show a message to use a text file
                    showNotification('Please extract text from PDF first, then paste or upload as text.', 'info');
                    return;
                } else if (file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
                    // For Word docs, we'd need a library like mammoth.js
                    // For now, just show a message
                    showNotification('Please save the document as a text file (.txt) first.', 'info');
                    return;
                }
                
                // For text files, just set the content
                textInput.value = content;
                updateCounts();
                showNotification('File loaded successfully', 'success');
                
            } catch (error) {
                console.error('Error processing file:', error);
                showNotification('Error processing file. Please try with a different file.', 'error');
            }
        };
        
        reader.onerror = function() {
            showNotification('Error reading file', 'error');
        };
        
        // Read the file as text
        reader.readAsText(file);
        
        // Reset the file input so the same file can be uploaded again if needed
        event.target.value = '';
    }
    
    /**
     * Show a notification to the user
     */
    function showNotification(message, type = 'info') {
        // Check if notification container exists, if not create it
        let container = document.querySelector('.notification-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'notification-container';
            document.body.appendChild(container);
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Add to container
        container.appendChild(notification);
        
        // Auto-remove after delay
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => {
                notification.remove();
                // Remove container if empty
                if (container && container.children.length === 0) {
                    container.remove();
                }
            }, 300);
        }, 3000);
    }
    
    // Add notification styles if they don't exist
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification-container {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 1000;
                display: flex;
                flex-direction: column;
                gap: 10px;
                max-width: 350px;
            }
            
            .notification {
                padding: 12px 20px;
                border-radius: 6px;
                color: white;
                font-size: 0.95rem;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                opacity: 0;
                transform: translateX(100%);
                animation: slideIn 0.3s ease-out forwards;
                position: relative;
                overflow: hidden;
            }
            
            .notification::after {
                content: '';
                position: absolute;
                bottom: 0;
                left: 0;
                width: 100%;
                height: 4px;
                background: rgba(255, 255, 255, 0.5);
            }
            
            .notification::before {
                content: '';
                position: absolute;
                bottom: 0;
                left: 0;
                width: 100%;
                height: 4px;
                background: white;
                animation: progress 3s linear forwards;
            }
            
            .notification-success {
                background: #27ae60;
            }
            
            .notification-error {
                background: #e74c3c;
            }
            
            .notification-warning {
                background: #f39c12;
                color: #2c3e50;
            }
            
            .notification-info {
                background: #3498db;
            }
            
            .fade-out {
                animation: fadeOut 0.3s ease-out forwards !important;
            }
            
            @keyframes slideIn {
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            @keyframes fadeOut {
                to {
                    opacity: 0;
                    transform: translateX(100%);
                }
            }
            
            @keyframes progress {
                from { width: 100%; }
                to { width: 0; }
            }
        `;
        document.head.appendChild(style);
    }
});
