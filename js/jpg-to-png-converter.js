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
    const transparentBg = document.getElementById('transparentBg');

    // State
    let files = [];
    let convertedFiles = [];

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

    // Functions
    function handleFileSelect(e) {
        const selectedFiles = Array.from(e.target.files);
        handleFiles(selectedFiles);
    }

    function handleFiles(selectedFiles) {
        const validFiles = selectedFiles.filter(file => {
            const fileType = file.type;
            const validTypes = ['image/jpeg', 'image/jpg', 'image/jfif', 'image/pjpeg'];
            
            if (!validTypes.includes(fileType)) {
                showError(`File ${file.name} is not a valid JPG/JPEG image.`);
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
                            <span>${getImageDimensions(e.target.result).then(dims => `${dims.width}×${dims.height}`)}</span>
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
            };
            
            reader.readAsDataURL(file);
        });
    }

    function getImageDimensions(fileDataUrl) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = function() {
                resolve({
                    width: this.width,
                    height: this.height
                });
            };
            img.src = fileDataUrl;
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

    async function convertFiles() {
        if (files.length === 0) return;
        
        // Show loading state
        convertBtn.classList.add('loading');
        convertBtn.disabled = true;
        
        try {
            const quality = parseInt(qualityRange.value) / 100;
            const keepTransparency = transparentBg.checked;
            
            // Clear previous conversions
            convertedFiles = [];
            downloadList.innerHTML = '';
            
            // Process each file
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const pngBlob = await convertToPng(file, quality, keepTransparency);
                
                if (pngBlob) {
                    convertedFiles.push({
                        name: file.name.replace(/\.(jpe?g|jfif)$/i, '.png'),
                        blob: pngBlob,
                        url: URL.createObjectURL(pngBlob)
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
                
                showSuccess(`Successfully converted ${convertedFiles.length} file(s) to PNG`);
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

    function convertToPng(file, quality = 0.85, keepTransparency = true) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            img.onload = function() {
                try {
                    // Set canvas dimensions
                    canvas.width = img.width;
                    canvas.height = img.height;
                    
                    // If transparency is not needed, fill with white background
                    if (!keepTransparency) {
                        ctx.fillStyle = '#FFFFFF';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                    }
                    
                    // Draw the image
                    ctx.drawImage(img, 0, 0);
                    
                    // Convert to PNG with specified quality (for PNG, quality only affects the compression level)
                    canvas.toBlob((blob) => {
                        if (!blob) {
                            reject(new Error('Failed to convert image to PNG'));
                            return;
                        }
                        resolve(blob);
                    }, 'image/png', quality);
                    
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
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        `;
        
        document.querySelector('.converter-section .container').insertBefore(
            errorDiv,
            document.querySelector('.converter-box')
        );
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    function showSuccess(message) {
        const existingSuccess = document.querySelector('.success-message');
        if (existingSuccess) existingSuccess.remove();
        
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        `;
        
        document.querySelector('.converter-section .container').insertBefore(
            successDiv,
            document.querySelector('.converter-box')
        );
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            successDiv.remove();
        }, 5000);
    }

    // Initialize
    updateQualityValue();
});
