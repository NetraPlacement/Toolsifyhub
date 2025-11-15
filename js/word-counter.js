/**
 * Word Counter Tool
 * A comprehensive word counting and text analysis tool
 */

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const textInput = document.getElementById('textInput');
    const wordCountEl = document.getElementById('wordCount');
    const charCountEl = document.getElementById('charCount');
    const charNoSpaceCountEl = document.getElementById('charNoSpaceCount');
    const sentenceCountEl = document.getElementById('sentenceCount');
    const paragraphCountEl = document.getElementById('paragraphCount');
    const readingTimeEl = document.getElementById('readingTime');
    const avgWordLengthEl = document.getElementById('avgWordLength');
    const avgSentenceLengthEl = document.getElementById('avgSentenceLength');
    const keywordDensityEl = document.getElementById('keywordDensity');
    const wordFrequencyEl = document.getElementById('wordFrequency');
    const clearBtn = document.getElementById('clearBtn');
    const pasteBtn = document.getElementById('pasteBtn');
    const countBtn = document.getElementById('countBtn');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const fileInput = document.getElementById('fileInput');
    const uploadBtn = document.getElementById('uploadBtn');

    // State
    let wordFrequencyData = [];

    // Event Listeners
    textInput.addEventListener('input', updateCounts);
    clearBtn.addEventListener('click', clearText);
    pasteBtn.addEventListener('click', pasteText);
    countBtn.addEventListener('click', updateCounts);
    copyBtn.addEventListener('click', copyToClipboard);
    downloadBtn.addEventListener('click', downloadText);
    uploadBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileUpload);

    // Initialize with empty string to show default state
    updateCounts();

    /**
     * Main function to update all counts and analysis
     */
    function updateCounts() {
        const text = textInput.value.trim();
        
        // Basic counts
        const wordCount = countWords(text);
        const charCount = text.length;
        const charNoSpaceCount = text.replace(/\s+/g, '').length;
        const sentenceCount = countSentences(text);
        const paragraphCount = countParagraphs(text);
        const readingTime = calculateReadingTime(wordCount);
        
        // Update basic counts in UI
        wordCountEl.textContent = wordCount.toLocaleString();
        charCountEl.textContent = charCount.toLocaleString();
        charNoSpaceCountEl.textContent = charNoSpaceCount.toLocaleString();
        sentenceCountEl.textContent = sentenceCount.toLocaleString();
        paragraphCountEl.textContent = paragraphCount.toLocaleString();
        readingTimeEl.textContent = readingTime;
        
        // Advanced analysis if there's text
        if (text) {
            const { avgWordLength, avgSentenceLength, keywordDensity, wordFrequency } = analyzeText(text);
            
            // Update advanced stats
            avgWordLengthEl.textContent = avgWordLength.toFixed(1);
            avgSentenceLengthEl.textContent = avgSentenceLength.toFixed(1);
            keywordDensityEl.textContent = keywordDensity.toFixed(1) + '%';
            
            // Update word frequency
            updateWordFrequency(wordFrequency);
        } else {
            // Reset advanced stats
            avgWordLengthEl.textContent = '0';
            avgSentenceLengthEl.textContent = '0';
            keywordDensityEl.textContent = '0%';
            wordFrequencyEl.innerHTML = '<p class="no-data">Enter text to see word frequency</p>';
        }
    }

    /**
     * Count words in the text
     */
    function countWords(text) {
        if (!text) return 0;
        // Match word characters (letters, numbers, apostrophes, hyphens) between word boundaries
        const words = text.match(/[\p{L}\d'-]+/gu);
        return words ? words.length : 0;
    }

    /**
     * Count sentences in the text
     */
    function countSentences(text) {
        if (!text) return 0;
        // Split on sentence-ending punctuation followed by whitespace or end of string
        const sentences = text.split(/[.!?]+\s+|$/);
        // Filter out empty strings from the array
        return sentences.filter(sentence => sentence.trim().length > 0).length;
    }

    /**
     * Count paragraphs in the text
     */
    function countParagraphs(text) {
        if (!text) return 0;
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
     * Perform advanced text analysis
     */
    function analyzeText(text) {
        // Get words for analysis
        const words = text.toLowerCase().match(/[\p{L}\d'-]+/gu) || [];
        const sentences = text.split(/[.!?]+\s+|$/).filter(s => s.trim().length > 0);
        
        // Calculate average word length
        const totalWordLength = words.reduce((sum, word) => sum + word.length, 0);
        const avgWordLength = words.length ? totalWordLength / words.length : 0;
        
        // Calculate average sentence length in words
        const avgSentenceLength = sentences.length ? words.length / sentences.length : 0;
        
        // Calculate keyword density (top 10 words)
        const wordFreq = {};
        words.forEach(word => {
            wordFreq[word] = (wordFreq[word] || 0) + 1;
        });
        
        // Convert to array and sort by frequency
        const sortedWords = Object.entries(wordFreq)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);
        
        // Calculate density of top keywords (as percentage of total words)
        const topKeywordsCount = sortedWords.reduce((sum, [_, count]) => sum + count, 0);
        const keywordDensity = (topKeywordsCount / words.length) * 100 || 0;
        
        // Prepare word frequency data for display
        const wordFrequency = sortedWords.map(([word, count]) => ({
            word,
            count,
            percentage: ((count / words.length) * 100).toFixed(1) + '%'
        }));
        
        return {
            avgWordLength,
            avgSentenceLength,
            keywordDensity,
            wordFrequency
        };
    }

    /**
     * Update the word frequency display
     */
    function updateWordFrequency(wordFrequency) {
        wordFrequencyData = wordFrequency;
        
        if (wordFrequency.length === 0) {
            wordFrequencyEl.innerHTML = '<p class="no-data">No words to analyze</p>';
            return;
        }
        
        // Create word cloud or frequency list
        const frequencyHTML = `
            <div class="word-frequency-list">
                ${wordFrequency.map(item => `
                    <div class="word-frequency-item" title="${item.word}: ${item.count} occurrences (${item.percentage})">
                        ${item.word} <span class="count">${item.count}</span>
                    </div>
                `).join('')}
            </div>
        `;
        
        wordFrequencyEl.innerHTML = frequencyHTML;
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
        a.download = `word-counter-${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showNotification('Download started', 'success');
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
