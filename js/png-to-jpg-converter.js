document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const dropZone = document.getElementById('dropZone');
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const previewContainer = document.getElementById('previewContainer');
    const previewList = document.getElementById('previewList');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const convertBtn = document.getElementById('convertBtn');
    const downloadSection = document.getElementById('downloadSection');
    const downloadList = document.getElementById('downloadList');
    const downloadAllBtn = document.getElementById('downloadAllBtn');
    const qualityRange = document.getElementById('qualityRange');
    const qualityValue = document.getElementById('qualityValue');
    const bgColorInput = document.getElementById('bgColor');
    const removeTransparency = document.getElementById('removeTransparency');
    const outputFormat = document.getElementById('outputFormat');
    
    // State
    let files = [];
    let convertedFiles = [];
    
    // Initialize color picker
    const colorPicker = document.querySelector('.color-picker');
    const colorValue = colorPicker.querySelector('span');
    
    // Event Listeners
    uploadArea.addEventListener('click', () => fileInput.click());
    
    fileInput.addEventListener('change', handleFileSelect);
    
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        
        if (e.dataTransfer.files.length) {
            handleFiles(e.dataTransfer.files);
        }
    });
    
    clearAllBtn.addEventListener('click', clearAllFiles);
    convertBtn.addEventListener('click', convertFiles);
    downloadAllBtn.addEventListener('click', downloadAll);
    qualityRange.addEventListener('input', updateQualityValue);
    bgColorInput.addEventListener('input', updateColorValue);
    
    // Functions
    function handleFileSelect(e) {
        const selectedFiles = Array.from(e.target.files);
        handleFiles(selectedFiles);
    }
    
    function handleFiles(selectedFiles) {
        const validFiles = selectedFiles.filter(file => {
            // Check if file is a PNG
            if (file.type !== 'image/png') {
                showError(`File ${file.name} is not a valid PNG image.`);
                return false;
            }
            
            // Check file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                showError(`File ${file.name} is too large. Maximum size is 10MB.`);
                return false;
            }
            
            return true;
        });
        
        if (validFiles.length > 0) {
            files = [...files, ...validFiles];
            updatePreview();
            showPreview();
        }
        
        // Reset file input to allow selecting the same file again
        fileInput.value = '';
    }
    
    function updatePreview() {
        previewList.innerHTML = '';
        
        files.forEach((file, index) => {
            const reader = new FileReader();
            
            reader.onload = function(e) {
                const previewItem = document.createElement('div');
                previewItem.className = 'preview-item';
                previewItem.innerHTML = `
                    <img src="${e.target.result}" alt="${file.name}">
                    <div class="preview-info">
                        <h4>${file.name}</h4>
                        <div class="preview-meta">
                            <span>${formatFileSize(file.size)}</span>
                            <span>•</span>
                            <span>PNG</span>
                        </div>
                    </div>
                    <button class="remove-btn" data-index="${index}" title="Remove">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                
                previewList.appendChild(previewItem);
                
                // Add event listener to remove button
                const removeBtn = previewItem.querySelector('.remove-btn');
                removeBtn.addEventListener('click', () => removeFile(index));
                
                // Load image to get dimensions
                const img = new Image();
                img.onload = function() {
                    const dimensions = `${this.width} × ${this.height}px`;
                    const meta = previewItem.querySelector('.preview-meta');
                    const sizeSpan = document.createElement('span');
                    sizeSpan.textContent = dimensions;
                    meta.insertBefore(sizeSpan, meta.children[1]);
                    meta.insertBefore(document.createTextNode(' • '), meta.children[2]);
                };
                img.src = e.target.result;
            };
            
            reader.readAsDataURL(file);
        });
    }
    
    function removeFile(index) {
        files.splice(index, 1);
        
        if (files.length === 0) {
            hidePreview();
        } else {
            updatePreview();
        }
    }
    
    function clearAllFiles() {
        files = [];
        hidePreview();
    }
    
    function showPreview() {
        uploadArea.style.display = 'none';
        previewContainer.style.display = 'block';
        downloadSection.style.display = 'none';
    }
    
    function hidePreview() {
        uploadArea.style.display = 'block';
        previewContainer.style.display = 'none';
        downloadSection.style.display = 'none';
    }
    
    function updateQualityValue() {
        qualityValue.textContent = qualityRange.value;
    }
    
    function updateColorValue() {
        colorValue.textContent = bgColorInput.value.toUpperCase();
    }
    
    async function convertFiles() {
        if (files.length === 0) return;
        
        // Show loading state
        convertBtn.classList.add('loading');
        convertBtn.disabled = true;
        
        try {
            const quality = parseInt(qualityRange.value) / 100;
            const bgColor = bgColorInput.value;
            const format = outputFormat.value;
            const shouldRemoveTransparency = removeTransparency.checked;
            
            // Clear previous conversions
            convertedFiles = [];
            downloadList.innerHTML = '';
            
            // Process each file
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const jpgBlob = await convertToJpg(file, quality, bgColor, format, shouldRemoveTransparency);
                
                if (jpgBlob) {
                    const fileExt = format === 'webp' ? 'webp' : 'jpg';
                    const fileName = file.name.replace(/\.png$/i, `.${fileExt}`);
                    
                    convertedFiles.push({
                        name: fileName,
                        blob: jpgBlob,
                        url: URL.createObjectURL(jpgBlob)
                    });
                    
                    // Add to download list
                    addToDownloadList(convertedFiles[convertedFiles.length - 1], i);
                }
            }
            
            // Show download section
            if (convertedFiles.length > 0) {
                downloadSection.style.display = 'block';
                downloadAllBtn.style.display = convertedFiles.length > 1 ? 'block' : 'none';
                
                // Scroll to download section
                downloadSection.scrollIntoView({ behavior: 'smooth' });
                
                showSuccess(`Successfully converted ${convertedFiles.length} file(s) to ${format.toUpperCase()}`);
            }
            
        } catch (error) {
            console.error('Conversion error:', error);
            showError('An error occurred during conversion. Please try again.');
        } finally {
            // Reset button state
            convertBtn.classList.remove('loading');
            convertBtn.disabled = false;
        }
    }
    
    function convertToJpg(file, quality = 0.85, bgColor = '#ffffff', format = 'jpg', removeTransparency = true) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            img.onload = function() {
                try {
                    // Set canvas dimensions
                    canvas.width = img.width;
                    canvas.height = img.height;
                    
                    // Fill with background color if transparency should be removed
                    if (removeTransparency) {
                        ctx.fillStyle = bgColor;
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                    }
                    
                    // Draw the image
                    ctx.drawImage(img, 0, 0);
                    
                    // Convert to selected format with specified quality
                    let mimeType, fileExtension;
                    
                    switch(format) {
                        case 'webp':
                            mimeType = 'image/webp';
                            break;
                        case 'jpeg':
                        case 'jpg':
                        default:
                            mimeType = 'image/jpeg';
                    }
                    
                    canvas.toBlob((blob) => {
                        if (!blob) {
                            reject(new Error('Failed to convert image'));
                            return;
                        }
                        resolve(blob);
                    }, mimeType, quality);
                    
                } catch (error) {
                    reject(error);
                }
            };
            
            img.onerror = function() {
                reject(new Error('Failed to load image'));
            };
            
            // Start loading the image
            img.src = URL.createObjectURL(file);
        });
    }
    
    function addToDownloadList(file, index) {
        const downloadItem = document.createElement('div');
        downloadItem.className = 'download-item';
        downloadItem.innerHTML = `
            <div class="download-info">
                <i class="fas fa-check-circle"></i>
                <span>${file.name}</span>
                <span class="file-size">${formatFileSize(file.blob.size)}</span>
            </div>
            <a href="${file.url}" download="${file.name}" class="download-btn">
                <i class="fas fa-download"></i>
                <span>Download</span>
            </a>
        `;
        
        downloadList.appendChild(downloadItem);
    }
    
    function downloadAll() {
        convertedFiles.forEach(file => {
            const a = document.createElement('a');
            a.href = file.url;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        });
    }
    
    // Helper functions
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    function showError(message) {
        const existingError = document.querySelector('.error-message');
        if (existingError) existingError.remove();
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message message';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        `;
        
        const container = document.querySelector('.converter-section .container');
        const converterBox = document.querySelector('.converter-box');
        container.insertBefore(errorDiv, converterBox);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }
    
    function showSuccess(message) {
        const existingSuccess = document.querySelector('.success-message');
        if (existingSuccess) existingSuccess.remove();
        
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message message';
        successDiv.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        `;
        
        const container = document.querySelector('.converter-section .container');
        const converterBox = document.querySelector('.converter-box');
        container.insertBefore(successDiv, converterBox);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            successDiv.remove();
        }, 5000);
    }
    
    // Initialize
    updateQualityValue();
    updateColorValue();
});
