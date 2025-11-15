// WebP Converter - Core Functionality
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
    const losslessCheckbox = document.getElementById('lossless');
    const metadataCheckbox = document.getElementById('metadata');
    
    // State
    let files = [];
    let convertedFiles = [];
    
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
                showError(`Skipped ${file.name}: Not an image file`);
                continue;
            }
            
            // Check if file is already added
            if (files.some(f => f.name === file.name && f.size === file.size)) {
                showError(`Skipped ${file.name}: File already added`);
                continue;
            }
            
            // Add file to the list
            files.push(file);
            addFileToList(file);
        }
        
        updateUI();
    }
    
    // Add file to the file list
    function addFileToList(file) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.dataset.fileName = file.name;
        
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
        
        const fileRemove = document.createElement('button');
        fileRemove.className = 'file-remove';
        fileRemove.innerHTML = '<i class="fas fa-times"></i>';
        fileRemove.title = 'Remove file';
        fileRemove.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFile(file.name);
        });
        
        fileInfo.appendChild(fileName);
        fileInfo.appendChild(fileSize);
        
        fileItem.appendChild(fileIcon);
        fileItem.appendChild(fileInfo);
        fileItem.appendChild(fileRemove);
        
        fileList.appendChild(fileItem);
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
            'heic': 'file-image',
            'heif': 'file-image',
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
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    // Remove file from the list
    function removeFile(fileName) {
        files = files.filter(f => f.name !== fileName);
        
        const fileItem = document.querySelector(`.file-item[data-file-name="${fileName}"]`);
        if (fileItem) {
            fileItem.remove();
        }
        
        updateUI();
    }
    
    // Clear all files
    function clearAll() {
        files = [];
        fileList.innerHTML = '';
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
    
    // Update quality value display
    function updateQualityValue() {
        qualityValue.textContent = qualitySlider.value;
    }
    
    // Update UI based on current state
    function updateUI() {
        // Update convert button state
        convertBtn.disabled = files.length === 0;
        
        // Update clear button state
        clearBtn.disabled = files.length === 0;
        
        // Update download all button state
        downloadAllBtn.disabled = convertedFiles.length === 0;
        
        // Show/hide results section
        if (convertedFiles.length > 0) {
            resultsSection.style.display = 'block';
        }
    }
    
    // Convert files to WebP
    async function convertFiles() {
        if (files.length === 0) return;
        
        // Show loading state
        convertBtn.classList.add('loading');
        convertBtn.disabled = true;
        convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting...';
        
        // Clear previous results
        resultsGrid.innerHTML = '';
        convertedFiles = [];
        
        // Get conversion options
        const quality = parseInt(qualitySlider.value) / 100;
        const lossless = losslessCheckbox.checked;
        const keepMetadata = metadataCheckbox.checked;
        
        try {
            // Process each file
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                
                try {
                    // Create a promise for each file conversion
                    await new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        
                        reader.onload = async function(e) {
                            try {
                                const img = new Image();
                                img.onload = async function() {
                                    try {
                                        // Create canvas for conversion
                                        const canvas = document.createElement('canvas');
                                        const ctx = canvas.getContext('2d');
                                        
                                        // Set canvas dimensions
                                        canvas.width = img.width;
                                        canvas.height = img.height;
                                        
                                        // Draw image on canvas
                                        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                                        
                                        // Convert to WebP
                                        const webpDataUrl = canvas.toDataURL('image/webp', quality);
                                        
                                        // Create blob from data URL
                                        const response = await fetch(webpDataUrl);
                                        const blob = await response.blob();
                                        
                                        // Create file object
                                        const webpFile = new File([blob], `${file.name.split('.').slice(0, -1).join('.')}.webp`, {
                                            type: 'image/webp',
                                            lastModified: new Date().getTime()
                                        });
                                        
                                        // Add to converted files
                                        convertedFiles.push({
                                            original: file,
                                            converted: webpFile,
                                            dataUrl: webpDataUrl,
                                            originalSize: file.size,
                                            convertedSize: webpFile.size,
                                            reduction: 100 - Math.round((webpFile.size / file.size) * 100)
                                        });
                                        
                                        // Add to results
                                        addToResults(convertedFiles[convertedFiles.length - 1]);
                                        
                                        resolve();
                                    } catch (error) {
                                        console.error(`Error converting ${file.name}:`, error);
                                        reject(new Error(`Failed to convert ${file.name}`));
                                    }
                                };
                                
                                img.onerror = function() {
                                    reject(new Error(`Failed to load image: ${file.name}`));
                                };
                                
                                img.src = e.target.result;
                            } catch (error) {
                                console.error(`Error processing ${file.name}:`, error);
                                reject(new Error(`Failed to process ${file.name}`));
                            }
                        };
                        
                        reader.onerror = function() {
                            reject(new Error(`Failed to read file: ${file.name}`));
                        };
                        
                        reader.readAsDataURL(file);
                    });
                } catch (error) {
                    console.error(`Error converting file ${file.name}:`, error);
                    showError(`Failed to convert ${file.name}: ${error.message}`);
                }
            }
            
            // Show success message if any files were converted
            if (convertedFiles.length > 0) {
                showSuccess(`Successfully converted ${convertedFiles.length} file(s) to WebP`);
                resultsSection.style.display = 'block';
                
                // Scroll to results
                setTimeout(() => {
                    resultsSection.scrollIntoView({ behavior: 'smooth' });
                }, 500);
            }
            
        } catch (error) {
            console.error('Conversion error:', error);
            showError('An error occurred during conversion. Please try again.');
        } finally {
            // Reset UI
            convertBtn.classList.remove('loading');
            convertBtn.disabled = false;
            convertBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Convert All';
            
            // Update UI
            updateUI();
        }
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
        
        const resultDetails = document.createElement('div');
        resultDetails.className = 'result-details';
        
        const resultName = document.createElement('h4');
        resultName.className = 'result-name';
        resultName.textContent = fileData.converted.name;
        
        const resultStats = document.createElement('div');
        resultStats.className = 'result-stats';
        
        const originalSize = document.createElement('span');
        originalSize.textContent = formatFileSize(fileData.originalSize);
        
        const arrow = document.createElement('span');
        arrow.innerHTML = '&rarr;';
        
        const convertedSize = document.createElement('span');
        convertedSize.textContent = formatFileSize(fileData.convertedSize);
        
        const reduction = document.createElement('span');
        reduction.className = 'text-success';
        reduction.textContent = `${fileData.reduction}% smaller`;
        
        resultStats.appendChild(originalSize);
        resultStats.appendChild(arrow);
        resultStats.appendChild(convertedSize);
        resultStats.appendChild(document.createTextNode(' • '));
        resultStats.appendChild(reduction);
        
        const resultActions = document.createElement('div');
        resultActions.className = 'result-actions';
        
        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'btn btn-primary';
        downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download';
        downloadBtn.addEventListener('click', () => downloadFile(fileData.converted, fileData.dataUrl));
        
        resultActions.appendChild(downloadBtn);
        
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
            
            // For multiple files, create a ZIP
            showMessage('Preparing download...', 'info');
            
            // Load JSZip library dynamically
            await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
            
            const zip = new JSZip();
            const folder = zip.folder('webp_converted');
            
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
            a.download = 'webp_converted_files.zip';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            // Clean up
            setTimeout(() => {
                URL.revokeObjectURL(zipUrl);
            }, 100);
            
            showSuccess('Download started!');
            
        } catch (error) {
            console.error('Error creating ZIP:', error);
            showError('Failed to create download. Please try again.');
        }
    }
    
    // Load script dynamically
    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
            document.head.appendChild(script);
        });
    }
    
    // Show success message
    function showSuccess(message) {
        showMessage(message, 'success');
    }
    
    // Show error message
    function showError(message) {
        showMessage(message, 'error');
    }
    
    // Show message
    function showMessage(message, type = 'info') {
        // You can implement a toast or notification system here
        console.log(`[${type.toUpperCase()}] ${message}`);
        
        // Simple alert for now
        alert(`[${type.toUpperCase()}] ${message}`);
    }
    
    // Initialize the app
    init();
});
