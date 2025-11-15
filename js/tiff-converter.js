// TIFF to JPG/PNG Converter
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const fileList = document.getElementById('file-list');
    const resultsGrid = document.getElementById('results-grid');
    const convertBtn = document.getElementById('convert-btn');
    const clearBtn = document.getElementById('clear-btn');
    const downloadAllBtn = document.getElementById('download-all');
    const clearResultsBtn = document.getElementById('clear-results');
    const resultsSection = document.getElementById('results-section');
    const formatSelect = document.getElementById('format');
    const qualitySlider = document.getElementById('quality');
    const qualityValue = document.getElementById('quality-value');
    const removeBgCheckbox = document.getElementById('remove-background');
    const qualityGroup = document.getElementById('quality-group');

    // Store converted files
    let convertedFiles = [];
    
    // Initialize the application
    function init() {
        setupEventListeners();
        updateQualityDisplay();
        toggleQualityOption();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, preventDefaults, false);
            document.body.addEventListener(eventName, preventDefaults, false);
        });

        // Highlight drop area when item is dragged over it
        ['dragenter', 'dragover'].forEach(eventName => {
            uploadArea.addEventListener(eventName, highlight, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, unhighlight, false);
        });

        // Handle dropped files
        uploadArea.addEventListener('drop', handleDrop, false);
        fileInput.addEventListener('change', handleFiles, false);
        
        // Button click handlers
        convertBtn.addEventListener('click', convertFiles);
        clearBtn.addEventListener('click', clearFileList);
        downloadAllBtn.addEventListener('click', downloadAllFiles);
        clearResultsBtn.addEventListener('click', clearResults);
        
        // Option change handlers
        formatSelect.addEventListener('change', toggleQualityOption);
        qualitySlider.addEventListener('input', updateQualityDisplay);
        
        // FAQ accordion
        setupFAQAccordion();
    }
    
    // Prevent default drag behaviors
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    // Highlight drop area
    function highlight() {
        uploadArea.classList.add('highlight');
    }
    
    // Remove highlight from drop area
    function unhighlight() {
        uploadArea.classList.remove('highlight');
    }
    
    // Handle dropped files
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles({ target: { files } });
    }
    
    // Handle selected files
    function handleFiles(e) {
        const files = Array.from(e.target.files);
        let validFiles = [];
        
        // Filter for valid image files
        files.forEach(file => {
            if (isValidFileType(file)) {
                validFiles.push(file);
            } else {
                showError(`Unsupported file type: ${file.name}`);
            }
        });
        
        // Add valid files to the list
        validFiles.forEach(file => {
            addFileToList(file);
        });
        
        // Update UI
        updateConvertButton();
    }
    
    // Check if file type is valid
    function isValidFileType(file) {
        const validTypes = ['image/tiff', 'image/tif'];
        return validTypes.includes(file.type) || /(\.tif|\.tiff)$/i.test(file.name);
    }
    
    // Add file to the file list
    function addFileToList(file) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item fade-in';
        fileItem.innerHTML = `
            <div class="file-info">
                <i class="fas fa-file-image"></i>
                <span class="file-name">${file.name}</span>
                <span class="file-size">${formatFileSize(file.size)}</span>
            </div>
            <button class="btn btn-sm btn-remove" title="Remove">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Add remove button functionality
        const removeBtn = fileItem.querySelector('.btn-remove');
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            fileItem.remove();
            updateConvertButton();
            
            // Hide file list if empty
            if (fileList.children.length === 0) {
                fileList.style.display = 'none';
            }
        });
        
        fileList.appendChild(fileItem);
        fileList.style.display = 'block';
    }
    
    // Format file size
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    // Update convert button state based on file list
    function updateConvertButton() {
        convertBtn.disabled = fileList.children.length === 0;
    }
    
    // Toggle quality option based on selected format
    function toggleQualityOption() {
        const format = formatSelect.value;
        if (format === 'jpg') {
            qualityGroup.style.display = 'block';
            removeBgCheckbox.parentElement.style.display = 'none';
        } else {
            qualityGroup.style.display = 'none';
            removeBgCheckbox.parentElement.style.display = 'block';
        }
    }
    
    // Update quality value display
    function updateQualityDisplay() {
        qualityValue.textContent = `${qualitySlider.value}%`;
    }
    
    // Convert files to selected format
    async function convertFiles() {
        const files = fileInput.files;
        if (files.length === 0) return;

        // Show loading state
        convertBtn.disabled = true;
        convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting...';

        // Clear previous results
        resultsGrid.innerHTML = '';
        convertedFiles = [];
        
        // Get conversion options
        const format = formatSelect.value;
        const quality = parseInt(qualitySlider.value) / 100;
        const removeBackground = removeBgCheckbox.checked;

        // Process each file
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            try {
                const convertedFile = await convertImage(file, format, quality, removeBackground);
                if (convertedFile) {
                    convertedFiles.push(convertedFile);
                    displayResult(convertedFile);
                }
            } catch (error) {
                console.error('Error converting file:', error);
                showError(`${file.name}: ${error.message}`);
            }
        }

        // Reset button state
        convertBtn.disabled = false;
        convertBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Convert All';
        
        // Show results section if we have results
        if (convertedFiles.length > 0) {
            resultsSection.style.display = 'block';
            downloadAllBtn.disabled = false;
            
            // Scroll to results
            resultsSection.scrollIntoView({ behavior: 'smooth' });
        }
    }
    
    // Convert image to selected format
    async function convertImage(file, format, quality, removeBackground) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = function(e) {
                const img = new Image();
                img.onload = function() {
                    try {
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        
                        // Set canvas dimensions
                        canvas.width = img.width;
                        canvas.height = img.height;
                        
                        // Draw image on canvas
                        ctx.drawImage(img, 0, 0);
                        
                        // Remove background if requested (for PNG only)
                        if (format === 'png' && removeBackground) {
                            // This is a simplified example - in a real app, you'd use a more sophisticated algorithm
                            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                            const data = imageData.data;
                            
                            // Simple background removal (makes white background transparent)
                            for (let i = 0; i < data.length; i += 4) {
                                // Check if pixel is white (or nearly white)
                                if (data[i] > 240 && data[i + 1] > 240 && data[i + 2] > 240) {
                                    data[i + 3] = 0; // Set alpha to 0 (transparent)
                                }
                            }
                            
                            ctx.putImageData(imageData, 0, 0);
                        }
                        
                        // Convert to selected format
                        let mimeType, fileName;
                        if (format === 'jpg') {
                            mimeType = 'image/jpeg';
                            fileName = file.name.replace(/\.[^/.]+$/, '') + '.jpg';
                        } else {
                            mimeType = 'image/png';
                            fileName = file.name.replace(/\.[^/.]+$/, '') + '.png';
                        }
                        
                        // Convert to blob
                        canvas.toBlob((blob) => {
                            if (!blob) {
                                reject(new Error('Failed to convert image'));
                                return;
                            }
                            
                            resolve({
                                name: fileName,
                                blob: blob,
                                url: URL.createObjectURL(blob)
                            });
                        }, mimeType, format === 'jpg' ? quality : 1);
                        
                    } catch (error) {
                        reject(error);
                    }
                };
                
                img.onerror = function() {
                    reject(new Error('Failed to load image'));
                };
                
                img.src = e.target.result;
            };
            
            reader.onerror = function() {
                reject(new Error('Failed to read file'));
            };
            
            // Read as data URL for TIFF files
            reader.readAsDataURL(file);
        });
    }
    
    // Display conversion result
    function displayResult(convertedFile) {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item fade-in';
        
        resultItem.innerHTML = `
            <div class="result-preview">
                <img src="${convertedFile.url}" alt="${convertedFile.name}" onload="URL.revokeObjectURL(this.src)">
            </div>
            <div class="result-info">
                <span class="result-name" title="${convertedFile.name}">${convertedFile.name}</span>
                <span class="result-size">${formatFileSize(convertedFile.blob.size)}</span>
            </div>
            <div class="result-actions">
                <a href="${convertedFile.url}" class="btn btn-sm btn-download" download="${convertedFile.name}">
                    <i class="fas fa-download"></i> Download
                </a>
            </div>
        `;
        
        resultsGrid.appendChild(resultItem);
    }
    
    // Clear file list
    function clearFileList() {
        fileList.innerHTML = '';
        fileList.style.display = 'none';
        fileInput.value = '';
        convertBtn.disabled = true;
    }
    
    // Clear results
    function clearResults() {
        // Revoke object URLs to free memory
        convertedFiles.forEach(file => {
            URL.revokeObjectURL(file.url);
        });
        
        resultsGrid.innerHTML = '';
        resultsSection.style.display = 'none';
        downloadAllBtn.disabled = true;
        convertedFiles = [];
    }
    
    // Download all converted files
    function downloadAllFiles(e) {
        e.preventDefault();
        
        if (convertedFiles.length === 0) return;
        
        // For multiple files, we would create a ZIP file
        // For now, we'll just download each file individually
        convertedFiles.forEach((file, index) => {
            setTimeout(() => {
                const a = document.createElement('a');
                a.href = file.url;
                a.download = file.name;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            }, index * 300); // Small delay to prevent browser blocking multiple downloads
        });
        
        // Show a message that files are being downloaded
        showNotification(`Downloading ${convertedFiles.length} file(s)...`, 'info');
    }
    
    // Show error message
    function showError(message) {
        showNotification(message, 'error');
    }
    
    // Show notification
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
            <button class="btn-close">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        // Add close button functionality
        const closeBtn = notification.querySelector('.btn-close');
        closeBtn.addEventListener('click', () => {
            notification.remove();
        });
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 5000);
    }
    
    // Setup FAQ accordion
    function setupFAQAccordion() {
        const faqItems = document.querySelectorAll('.faq-item');
        
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            const answer = item.querySelector('.faq-answer');
            
            // Set initial state
            answer.style.maxHeight = '0';
            
            question.addEventListener('click', () => {
                // Toggle active class
                item.classList.toggle('active');
                
                // Toggle answer visibility
                if (item.classList.contains('active')) {
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                } else {
                    answer.style.maxHeight = '0';
                }
                
                // Close other open items
                faqItems.forEach(otherItem => {
                    if (otherItem !== item && otherItem.classList.contains('active')) {
                        otherItem.classList.remove('active');
                        otherItem.querySelector('.faq-answer').style.maxHeight = '0';
                    }
                });
            });
        });
    }
    
    // Initialize the application
    init();
});
