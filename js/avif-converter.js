// AVIF Converter - Core Functionality
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const fileList = document.getElementById('file-list');
    const convertBtn = document.getElementById('convert-btn');
    const clearBtn = document.getElementById('clear-btn');
    const downloadAllBtn = document.getElementById('download-all');
    const clearResultsBtn = document.getElementById('clear-results');
    const resultsGrid = document.getElementById('results-grid');
    const resultsSection = document.getElementById('results-section');
    const qualitySlider = document.getElementById('quality');
    const qualityValue = document.getElementById('quality-value');
    const speedSlider = document.getElementById('speed');
    const speedValue = document.getElementById('speed-value');
    const losslessCheckbox = document.getElementById('lossless');
    const chromaSelect = document.getElementById('chroma');
    
    // State
    let files = [];
    let convertedFiles = [];
    let isConverting = false;
    
    // Initialize the app
    function init() {
        setupEventListeners();
        updateUI();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // File input change
        fileInput.addEventListener('change', handleFileSelect);
        
        // Drag and drop
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, preventDefaults, false);
        });
        
        ['dragenter', 'dragover'].forEach(eventName => {
            uploadArea.addEventListener(eventName, highlight, false);
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, unhighlight, false);
        });
        
        uploadArea.addEventListener('drop', handleDrop, false);
        
        // Conversion options
        qualitySlider.addEventListener('input', updateQualityValue);
        speedSlider.addEventListener('input', updateSpeedValue);
        
        // Buttons
        convertBtn.addEventListener('click', convertFiles);
        clearBtn.addEventListener('click', clearAll);
        downloadAllBtn.addEventListener('click', downloadAll);
        clearResultsBtn.addEventListener('click', clearResults);
    }
    
    // Prevent default drag behaviors
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    // Highlight drop zone
    function highlight() {
        uploadArea.classList.add('highlight');
    }
    
    // Remove highlight from drop zone
    function unhighlight() {
        uploadArea.classList.remove('highlight');
    }
    
    // Handle dropped files
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const droppedFiles = dt.files;
        
        if (droppedFiles.length) {
            handleFiles(droppedFiles);
        }
    }
    
    // Handle file selection
    function handleFileSelect(e) {
        const selectedFiles = e.target.files;
        if (selectedFiles.length) {
            handleFiles(selectedFiles);
        }
    }
    
    // Process selected files
    function handleFiles(selectedFiles) {
        for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            
            // Check if file is an image
            if (!file.type.match('image.*')) {
                showToast(`Skipped ${file.name}: Not an image file`, 'warning');
                continue;
            }
            
            // Check file size (max 20MB)
            if (file.size > 20 * 1024 * 1024) {
                showToast(`Skipped ${file.name}: File size exceeds 20MB limit`, 'warning');
                continue;
            }
            
            // Check if file is already added
            if (files.some(f => f.name === file.name && f.size === file.size)) {
                showToast(`Skipped ${file.name}: File already added`, 'info');
                continue;
            }
            
            // Add file to the list
            files.push(file);
            addFileToList(file, files.length - 1);
        }
        
        updateUI();
    }
    
    // Add file to the file list
    function addFileToList(file, index) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.dataset.index = index;
        
        const fileIcon = document.createElement('div');
        fileIcon.className = 'file-icon';
        fileIcon.innerHTML = getFileIcon(file);
        
        const fileInfo = document.createElement('div');
        fileInfo.className = 'file-info';
        
        const fileName = document.createElement('div');
        fileName.className = 'file-name';
        fileName.textContent = file.name;
        
        const fileSize = document.createElement('div');
        fileSize.className = 'file-size';
        fileSize.textContent = formatFileSize(file.size);
        
        const progressContainer = document.createElement('div');
        progressContainer.className = 'file-progress';
        progressContainer.style.display = 'none';
        
        const progressBar = document.createElement('div');
        progressBar.className = 'file-progress-bar';
        progressContainer.appendChild(progressBar);
        
        const fileStatus = document.createElement('span');
        fileStatus.className = 'file-status queued';
        fileStatus.textContent = 'Queued';
        
        const fileRemove = document.createElement('button');
        fileRemove.className = 'file-remove';
        fileRemove.innerHTML = '<i class="fas fa-times"></i>';
        fileRemove.title = 'Remove file';
        fileRemove.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFile(index);
        });
        
        fileSize.appendChild(document.createTextNode(' • '));
        fileSize.appendChild(fileStatus);
        
        fileInfo.appendChild(fileName);
        fileInfo.appendChild(fileSize);
        
        fileItem.appendChild(fileIcon);
        fileItem.appendChild(fileInfo);
        fileItem.appendChild(progressContainer);
        fileItem.appendChild(fileRemove);
        
        fileList.appendChild(fileItem);
        fileList.style.display = 'block';
    }
    
    // Get appropriate icon for file type
    function getFileIcon(file) {
        const type = file.type.split('/')[0];
        const ext = file.name.split('.').pop().toLowerCase();
        
        const icons = {
            'jpg': 'file-image',
            'jpeg': 'file-image',
            'png': 'file-image',
            'gif': 'file-image',
            'webp': 'file-image',
            'bmp': 'file-image',
            'tiff': 'file-image',
            'tif': 'file-image',
            'avif': 'file-image',
            'svg': 'file-image',
            'pdf': 'file-pdf',
            'doc': 'file-word',
            'docx': 'file-word',
            'xls': 'file-excel',
            'xlsx': 'file-excel',
            'ppt': 'file-powerpoint',
            'pptx': 'file-powerpoint',
            'zip': 'file-archive',
            'rar': 'file-archive',
            '7z': 'file-archive',
            'txt': 'file-alt',
            'csv': 'file-csv',
            'mp3': 'file-audio',
            'wav': 'file-audio',
            'mp4': 'file-video',
            'mov': 'file-video',
            'avi': 'file-video'
        };
        
        const icon = icons[ext] || 'file';
        return `<i class="fas fa-${icon}"></i>`;
    }
    
    // Format file size
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    // Update quality value display
    function updateQualityValue() {
        qualityValue.textContent = qualitySlider.value;
    }
    
    // Update speed value display
    function updateSpeedValue() {
        speedValue.textContent = speedSlider.value;
    }
    
    // Remove file from the list
    function removeFile(index) {
        files.splice(index, 1);
        
        // Update file list display
        fileList.innerHTML = '';
        files.forEach((file, i) => addFileToList(file, i));
        
        if (files.length === 0) {
            fileList.style.display = 'none';
        }
        
        updateUI();
    }
    
    // Clear all files
    function clearAll() {
        files = [];
        fileList.innerHTML = '';
        fileList.style.display = 'none';
        fileInput.value = '';
        updateUI();
    }
    
    // Clear results
    function clearResults() {
        convertedFiles = [];
        resultsGrid.innerHTML = '';
        resultsSection.style.display = 'none';
        updateUI();
    }
    
    // Update UI based on current state
    function updateUI() {
        // Update convert button state
        convertBtn.disabled = files.length === 0 || isConverting;
        
        // Update clear button state
        clearBtn.disabled = files.length === 0 || isConverting;
        
        // Update download all button state
        downloadAllBtn.disabled = convertedFiles.length === 0;
        
        // Update convert button text based on state
        if (isConverting) {
            convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting...';
        } else {
            convertBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Convert All';
        }
    }
    
    // Convert files to AVIF
    async function convertFiles() {
        if (files.length === 0 || isConverting) return;
        
        isConverting = true;
        updateUI();
        
        // Clear previous results
        resultsGrid.innerHTML = '';
        convertedFiles = [];
        
        // Get conversion options
        const quality = parseInt(qualitySlider.value);
        const speed = parseInt(speedSlider.value);
        const lossless = losslessCheckbox.checked;
        const chroma = chromaSelect.value;
        
        try {
            // Process each file
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const fileItem = document.querySelector(`.file-item[data-index="${i}"]`);
                const progressBar = fileItem?.querySelector('.file-progress-bar');
                const fileStatus = fileItem?.querySelector('.file-status');
                
                try {
                    // Update UI
                    if (fileStatus) {
                        fileStatus.textContent = 'Processing...';
                        fileStatus.className = 'file-status processing';
                    }
                    
                    if (progressBar) {
                        progressBar.parentElement.style.display = 'block';
                        progressBar.style.width = '0%';
                    }
                    
                    // Simulate progress (since AVIF conversion is client-side)
                    const progressInterval = setInterval(() => {
                        if (progressBar) {
                            const currentWidth = parseFloat(progressBar.style.width) || 0;
                            if (currentWidth < 90) {
                                progressBar.style.width = (currentWidth + 10) + '%';
                            }
                        }
                    }, 300);
                    
                    // Convert to AVIF using the browser's native AVIF encoding (if available)
                    const result = await convertToAVIF(file, {
                        quality,
                        speed,
                        lossless,
                        chroma
                    }, (progress) => {
                        // Update progress
                        if (progressBar) {
                            progressBar.style.width = Math.min(progress * 100, 90) + '%';
                        }
                    });
                    
                    clearInterval(progressInterval);
                    
                    if (progressBar) {
                        progressBar.style.width = '100%';
                    }
                    
                    if (fileStatus) {
                        fileStatus.textContent = 'Completed';
                        fileStatus.className = 'file-status completed';
                    }
                    
                    // Create a blob URL for the converted file
                    const blob = new Blob([result], { type: 'image/avif' });
                    const url = URL.createObjectURL(blob);
                    
                    // Create a file object for download
                    const avifFile = new File([blob], `${file.name.replace(/\.[^/.]+$/, '')}.avif`, {
                        type: 'image/avif',
                        lastModified: new Date().getTime()
                    });
                    
                    // Calculate file size reduction
                    const originalSize = file.size;
                    const convertedSize = avifFile.size;
                    const reduction = Math.round(((originalSize - convertedSize) / originalSize) * 100);
                    
                    // Add to converted files
                    const convertedFile = {
                        original: file,
                        converted: avifFile,
                        dataUrl: url,
                        originalSize,
                        convertedSize,
                        reduction
                    };
                    
                    convertedFiles.push(convertedFile);
                    
                    // Add to results
                    addToResults(convertedFile);
                    
                } catch (error) {
                    console.error(`Error converting ${file.name}:`, error);
                    
                    if (fileStatus) {
                        fileStatus.textContent = 'Error';
                        fileStatus.className = 'file-status error';
                    }
                    
                    showToast(`Failed to convert ${file.name}`, 'error');
                }
            }
            
            // Show success message if any files were converted
            if (convertedFiles.length > 0) {
                showToast(`Successfully converted ${convertedFiles.length} file(s) to AVIF`, 'success');
                resultsSection.style.display = 'block';
                
                // Scroll to results
                setTimeout(() => {
                    resultsSection.scrollIntoView({ behavior: 'smooth' });
                }, 500);
            }
            
        } catch (error) {
            console.error('Conversion error:', error);
            showToast('An error occurred during conversion', 'error');
        } finally {
            isConverting = false;
            updateUI();
        }
    }
    
    // Convert image to AVIF format
    async function convertToAVIF(file, options, progressCallback) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async function(e) {
                try {
                    const img = new Image();
                    
                    img.onload = function() {
                        try {
                            // Create canvas for conversion
                            const canvas = document.createElement('canvas');
                            const ctx = canvas.getContext('2d');
                            
                            // Set canvas dimensions
                            canvas.width = img.width;
                            canvas.height = img.height;
                            
                            // Draw image on canvas
                            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                            
                            // Simulate progress (since toBlob doesn't support progress events)
                            if (progressCallback) {
                                let progress = 0;
                                const progressInterval = setInterval(() => {
                                    progress += 0.1;
                                    if (progress >= 0.9) {
                                        clearInterval(progressInterval);
                                        progressCallback(1);
                                    } else {
                                        progressCallback(progress);
                                    }
                                }, 100);
                            }
                            
                            // Convert to AVIF (using browser's native encoder if available)
                            canvas.toBlob((blob) => {
                                if (!blob) {
                                    reject(new Error('Failed to convert image to AVIF'));
                                    return;
                                }
                                
                                const reader = new FileReader();
                                reader.onload = () => {
                                    resolve(new Uint8Array(reader.result));
                                };
                                reader.onerror = () => {
                                    reject(new Error('Failed to read converted file'));
                                };
                                reader.readAsArrayBuffer(blob);
                                
                            }, 'image/avif', options.quality / 100);
                            
                        } catch (error) {
                            console.error('Error processing image:', error);
                            reject(new Error('Failed to process image'));
                        }
                    };
                    
                    img.onerror = function() {
                        reject(new Error('Failed to load image'));
                    };
                    
                    img.src = e.target.result;
                } catch (error) {
                    console.error('Error reading file:', error);
                    reject(new Error('Failed to read file'));
                }
            };
            
            reader.onerror = function() {
                reject(new Error('Failed to read file'));
            };
            
            reader.readAsDataURL(file);
        });
    }
    
    // Add converted file to results
    function addToResults(fileData) {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        
        const resultPreview = document.createElement('div');
        resultPreview.className = 'result-preview';
        
        const img = document.createElement('img');
        img.src = fileData.dataUrl;
        img.alt = fileData.converted.name;
        img.loading = 'lazy';
        
        const resultDetails = document.createElement('div');
        resultDetails.className = 'result-details';
        
        const resultName = document.createElement('h4');
        resultName.className = 'result-name';
        resultName.textContent = fileData.converted.name;
        
        const resultStats = document.createElement('div');
        resultStats.className = 'result-stats';
        
        const originalSize = document.createElement('span');
        originalSize.className = 'result-stat';
        originalSize.innerHTML = `<i class="fas fa-file"></i> ${formatFileSize(fileData.originalSize)}`;
        
        const arrow = document.createElement('span');
        arrow.className = 'result-stat';
        arrow.innerHTML = '<i class="fas fa-arrow-right"></i>';
        
        const convertedSize = document.createElement('span');
        convertedSize.className = 'result-stat';
        convertedSize.innerHTML = `<i class="fas fa-file-image"></i> ${formatFileSize(fileData.convertedSize)}`;
        
        const reduction = document.createElement('span');
        reduction.className = 'result-stat result-reduction';
        reduction.innerHTML = `<i class="fas fa-arrow-down"></i> ${fileData.reduction}% smaller`;
        
        resultStats.appendChild(originalSize);
        resultStats.appendChild(arrow);
        resultStats.appendChild(convertedSize);
        resultStats.appendChild(reduction);
        
        const resultActions = document.createElement('div');
        resultActions.className = 'result-actions';
        
        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'btn btn-primary';
        downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download';
        downloadBtn.addEventListener('click', () => downloadFile(fileData.converted, fileData.dataUrl));
        
        const previewBtn = document.createElement('button');
        previewBtn.className = 'btn btn-outline';
        previewBtn.innerHTML = '<i class="fas fa-eye"></i> Preview';
        previewBtn.addEventListener('click', () => previewFile(fileData));
        
        resultActions.appendChild(downloadBtn);
        resultActions.appendChild(previewBtn);
        
        resultPreview.appendChild(img);
        
        resultDetails.appendChild(resultName);
        resultDetails.appendChild(resultStats);
        resultDetails.appendChild(resultActions);
        
        resultItem.appendChild(resultPreview);
        resultItem.appendChild(resultDetails);
        
        resultsGrid.appendChild(resultItem);
    }
    
    // Download a single file
    function downloadFile(file, dataUrl) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        showToast(`Downloading ${file.name}`, 'info');
    }
    
    // Preview a file in a modal
    function previewFile(fileData) {
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            opacity: 0;
            transition: opacity 0.3s;
        `;
        
        // Create modal content
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: #fff;
            border-radius: 8px;
            max-width: 90%;
            max-height: 90vh;
            overflow: auto;
            position: relative;
            padding: 20px;
            text-align: center;
        `;
        
        // Add close button
        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '&times;';
        closeBtn.style.cssText = `
            position: absolute;
            top: 10px;
            right: 15px;
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: #666;
        `;
        closeBtn.addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        // Add image preview
        const img = document.createElement('img');
        img.src = fileData.dataUrl;
        img.alt = fileData.converted.name;
        img.style.maxWidth = '100%';
        img.style.maxHeight = '70vh';
        
        // Add file info
        const info = document.createElement('div');
        info.style.marginTop = '15px';
        info.innerHTML = `
            <div><strong>${fileData.converted.name}</strong></div>
            <div>Original: ${formatFileSize(fileData.originalSize)} → AVIF: ${formatFileSize(fileData.convertedSize)} (${fileData.reduction}% smaller)</div>
            <div>Dimensions: ${img.naturalWidth} × ${img.naturalHeight}px</div>
        `;
        
        // Add download button
        const downloadBtn = document.createElement('button');
        downloadBtn.textContent = 'Download';
        downloadBtn.style.cssText = `
            margin-top: 15px;
            padding: 8px 20px;
            background: var(--primary-color);
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
        `;
        downloadBtn.addEventListener('click', () => {
            downloadFile(fileData.converted, fileData.dataUrl);
        });
        
        // Assemble modal
        modalContent.appendChild(closeBtn);
        modalContent.appendChild(img);
        modalContent.appendChild(info);
        modalContent.appendChild(downloadBtn);
        modal.appendChild(modalContent);
        
        // Add to DOM and show
        document.body.appendChild(modal);
        
        // Trigger reflow to enable transition
        setTimeout(() => {
            modal.style.opacity = '1';
        }, 10);
        
        // Close on escape key
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                document.body.removeChild(modal);
                document.removeEventListener('keydown', handleKeyDown);
            }
        };
        
        document.addEventListener('keydown', handleKeyDown);
    }
    
    // Download all converted files as a ZIP
    async function downloadAll() {
        if (convertedFiles.length === 0) return;
        
        try {
            // If only one file, download it directly
            if (convertedFiles.length === 1) {
                const file = convertedFiles[0];
                downloadFile(file.converted, file.dataUrl);
                return;
            }
            
            showToast('Preparing download...', 'info');
            
            // Load JSZip library dynamically
            await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
            
            const zip = new JSZip();
            const folder = zip.folder('avif_converted');
            
            // Add files to ZIP
            for (const fileData of convertedFiles) {
                const response = await fetch(fileData.dataUrl);
                const blob = await response.blob();
                folder.file(fileData.converted.name, blob);
            }
            
            // Generate ZIP file
            const content = await zip.generateAsync({ type: 'blob' });
            const zipUrl = URL.createObjectURL(content);
            
            // Download ZIP
            const a = document.createElement('a');
            a.href = zipUrl;
            a.download = 'avif_converted_files.zip';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            // Clean up
            setTimeout(() => {
                URL.revokeObjectURL(zipUrl);
            }, 100);
            
            showToast('Download started!', 'success');
            
        } catch (error) {
            console.error('Error creating ZIP:', error);
            showToast('Failed to create download. Please try again.', 'error');
        }
    }
    
    // Load script dynamically
    function loadScript(src) {
        return new Promise((resolve, reject) => {
            // Check if already loaded
            if (document.querySelector(`script[src="${src}"]`)) {
                resolve();
                return;
            }
            
            const script = document.createElement('script');
            script.src = src;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
            document.head.appendChild(script);
        });
    }
    
    // Show toast notification
    function showToast(message, type = 'info') {
        const container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let icon = 'info-circle';
        switch (type) {
            case 'success':
                icon = 'check-circle';
                break;
            case 'error':
                icon = 'exclamation-circle';
                break;
            case 'warning':
                icon = 'exclamation-triangle';
                break;
        }
        
        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <div class="toast-content">
                <div class="toast-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">&times;</button>
        `;
        
        container.appendChild(toast);
        
        // Trigger reflow to enable animation
        toast.offsetHeight;
        toast.classList.add('show');
        
        // Auto-remove after delay
        const autoRemove = setTimeout(() => {
            toast.classList.remove('show');
            toast.addEventListener('transitionend', () => {
                if (toast.parentNode === container) {
                    container.removeChild(toast);
                }
                if (container.children.length === 0) {
                    document.body.removeChild(container);
                }
            }, { once: true });
        }, 5000);
        
        // Close button
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            clearTimeout(autoRemove);
            toast.classList.remove('show');
            toast.addEventListener('transitionend', () => {
                if (toast.parentNode === container) {
                    container.removeChild(toast);
                }
                if (container.children.length === 0) {
                    document.body.removeChild(container);
                }
            }, { once: true });
        });
    }
    
    // Initialize the app
    init();
});
