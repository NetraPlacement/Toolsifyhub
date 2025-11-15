// BMP Converter Functionality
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
    const colorDepthSelect = document.getElementById('color-depth');
    const ditheringCheckbox = document.getElementById('dithering');
    const maintainAspectCheckbox = document.getElementById('maintain-aspect');

    // Store converted files
    let convertedFiles = [];

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    // Highlight drop area when item is dragged over it
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, unhighlight, false);
    });

    function highlight() {
        uploadArea.classList.add('highlight');
    }

    function unhighlight() {
        uploadArea.classList.remove('highlight');
    }

    // Handle dropped files
    uploadArea.addEventListener('drop', handleDrop, false);
    fileInput.addEventListener('change', handleFiles, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles({ target: { files } });
    }

    function handleFiles(e) {
        const files = [...e.target.files];
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                addFileToList(file);
            }
        });
        updateConvertButton();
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
        
        const removeBtn = fileItem.querySelector('.btn-remove');
        removeBtn.addEventListener('click', () => {
            fileItem.remove();
            updateConvertButton();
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

    // Convert files to BMP
    convertBtn.addEventListener('click', convertFiles);

    async function convertFiles() {
        const files = fileInput.files;
        if (files.length === 0) return;

        // Show loading state
        convertBtn.disabled = true;
        convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting...';

        // Clear previous results
        resultsGrid.innerHTML = '';
        convertedFiles = [];

        // Process each file
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            try {
                const bmpBlob = await convertToBMP(file);
                if (bmpBlob) {
                    convertedFiles.push({
                        name: file.name.replace(/\.[^/.]+$/, '') + '.bmp',
                        blob: bmpBlob
                    });
                    displayResult(file, bmpBlob);
                }
            } catch (error) {
                console.error('Error converting file:', error);
                showError(file.name + ': ' + error.message);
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

    // Convert image to BMP format
    async function convertToBMP(file) {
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
                        
                        // Get image data
                        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                        
                        // Create BMP data
                        const bmpData = createBMP(imageData);
                        
                        // Create blob from BMP data
                        const blob = new Blob([bmpData], { type: 'image/bmp' });
                        resolve(blob);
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
            
            reader.readAsDataURL(file);
        });
    }

    // Create BMP file from image data
    function createBMP(imageData) {
        // This is a simplified BMP creation function
        // A full implementation would handle different color depths, compression, etc.
        
        const width = imageData.width;
        const height = imageData.height;
        const data = imageData.data;
        
        // BMP header (14 bytes)
        const fileSize = 54 + (width * height * 3); // 54 bytes for headers + 3 bytes per pixel
        const header = new ArrayBuffer(14);
        const headerView = new DataView(header);
        
        // BMP file header (14 bytes)
        headerView.setUint8(0, 0x42); // 'B'
        headerView.setUint8(1, 0x4D); // 'M'
        headerView.setUint32(2, fileSize, true); // File size
        headerView.setUint32(6, 0, true); // Reserved
        headerView.setUint32(10, 54, true); // Pixel data offset
        
        // DIB header (40 bytes)
        const dibHeader = new ArrayBuffer(40);
        const dibView = new DataView(dibHeader);
        
        dibView.setUint32(0, 40, true); // Header size
        dibView.setInt32(4, width, true); // Image width
        dibView.setInt32(8, -height, true); // Negative height for top-down bitmap
        dibView.setUint16(12, 1, true); // Color planes (must be 1)
        dibView.setUint16(14, 24, true); // Bits per pixel (24-bit RGB)
        dibView.setUint32(16, 0, true); // Compression method (0 = none)
        dibView.setUint32(20, 0, true); // Image size (can be 0 for uncompressed)
        dibView.setInt32(24, 2835, true); // Horizontal resolution (pixels per meter, 72 DPI = 2835)
        dibView.setInt32(28, 2835, true); // Vertical resolution (pixels per meter, 72 DPI = 2835)
        dibView.setUint32(32, 0, true); // Colors in palette (0 = all colors)
        dibView.setUint32(36, 0, true); // Important colors (0 = all colors are important)
        
        // Pixel data (BGR format, 3 bytes per pixel, padded to 4-byte boundary)
        const rowSize = Math.floor((24 * width + 31) / 32) * 4; // Row size must be a multiple of 4 bytes
        const pixelData = new Uint8Array(rowSize * height);
        
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const i = (y * width + x) * 4;
                const pixelOffset = y * rowSize + x * 3;
                
                // BMP stores pixels in BGR format
                pixelData[pixelOffset] = data[i + 2];     // Blue
                pixelData[pixelOffset + 1] = data[i + 1]; // Green
                pixelData[pixelOffset + 2] = data[i];     // Red
            }
        }
        
        // Combine all parts
        const bmpData = new Uint8Array(header.byteLength + dibHeader.byteLength + pixelData.length);
        bmpData.set(new Uint8Array(header), 0);
        bmpData.set(new Uint8Array(dibHeader), header.byteLength);
        bmpData.set(pixelData, header.byteLength + dibHeader.byteLength);
        
        return bmpData.buffer;
    }

    // Display conversion result
    function displayResult(originalFile, bmpBlob) {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item fade-in';
        
        const objectUrl = URL.createObjectURL(bmpBlob);
        const fileName = originalFile.name.replace(/\.[^/.]+$/, '') + '.bmp';
        const fileSize = formatFileSize(bmpBlob.size);
        
        resultItem.innerHTML = `
            <div class="result-preview">
                <img src="${objectUrl}" alt="${fileName}" onload="URL.revokeObjectURL(this.src)">
            </div>
            <div class="result-info">
                <span class="result-name" title="${fileName}">${fileName}</span>
                <span class="result-size">${fileSize}</span>
            </div>
            <div class="result-actions">
                <a href="${objectUrl}" class="btn btn-sm btn-download" download="${fileName}">
                    <i class="fas fa-download"></i> Download
                </a>
            </div>
        `;
        
        resultsGrid.appendChild(resultItem);
    }

    // Show error message
    function showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'alert alert-error';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        `;
        
        const container = document.querySelector('.converter-container');
        container.insertBefore(errorDiv, container.firstChild);
        
        // Remove error after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    // Clear all files
    clearBtn.addEventListener('click', () => {
        fileList.innerHTML = '';
        fileList.style.display = 'none';
        fileInput.value = '';
        convertBtn.disabled = true;
    });

    // Clear results
    clearResultsBtn.addEventListener('click', () => {
        resultsGrid.innerHTML = '';
        resultsSection.style.display = 'none';
        downloadAllBtn.disabled = true;
        convertedFiles = [];
    });

    // Download all converted files as ZIP
    downloadAllBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        
        if (convertedFiles.length === 0) return;
        
        // For multiple files, we would create a ZIP file
        if (convertedFiles.length === 1) {
            // Single file, just download it directly
            const file = convertedFiles[0];
            const url = URL.createObjectURL(file.blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } else {
            // Multiple files - in a real app, we would use a library like JSZip
            // For now, we'll just download each file individually
            convertedFiles.forEach((file, index) => {
                setTimeout(() => {
                    const url = URL.createObjectURL(file.blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = file.name;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                }, index * 100); // Small delay to prevent browser blocking multiple downloads
            });
            
            // Show a message that files are being downloaded
            alert('Downloading ' + convertedFiles.length + ' files...');
        }
    });

    // Update UI based on color depth selection
    colorDepthSelect.addEventListener('change', function() {
        const colorDepth = parseInt(this.value);
        ditheringCheckbox.disabled = colorDepth >= 24;
        if (colorDepth >= 24) {
            ditheringCheckbox.checked = false;
        }
    });

    // Initialize UI state
    ditheringCheckbox.disabled = parseInt(colorDepthSelect.value) >= 24;
});
