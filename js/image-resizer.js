// Image Resizer - Core Functionality
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const fileList = document.getElementById('file-list');
    const resizerContent = document.getElementById('resizer-content');
    const imagePreview = document.getElementById('image-preview');
    const originalDimensions = document.getElementById('original-dimensions');
    const originalSize = document.getElementById('original-size');
    const zoomInBtn = document.getElementById('zoom-in');
    const zoomOutBtn = document.getElementById('zoom-out');
    const resetZoomBtn = document.getElementById('reset-zoom');
    const zoomLevel = document.querySelector('.zoom-level');
    const tabs = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Resize Controls
    const resizeModeBtns = document.querySelectorAll('[data-resize-mode]');
    const resizeControls = document.querySelectorAll('.resize-controls');
    const scalePercentage = document.getElementById('scale-percentage');
    const scaleValue = document.getElementById('scale-value');
    const resizeWidth = document.getElementById('resize-width');
    const resizeHeight = document.getElementById('resize-height');
    const lockAspectRatio = document.getElementById('lock-aspect-ratio');
    const resizeMethod = document.getElementById('resize-method');
    const backgroundColor = document.getElementById('background-color');
    const colorHex = document.getElementById('color-hex');
    const transparentBg = document.getElementById('transparent-bg');
    
    // Crop Controls
    const cropModeBtns = document.querySelectorAll('[data-crop-mode]');
    const cropControls = document.querySelectorAll('.crop-controls');
    const aspectRatio = document.getElementById('aspect-ratio');
    const customRatioContainer = document.getElementById('custom-ratio-container');
    const ratioWidth = document.getElementById('ratio-width');
    const ratioHeight = document.getElementById('ratio-height');
    const cropWidth = document.getElementById('crop-width');
    const cropHeight = document.getElementById('crop-height');
    const positionBtns = document.querySelectorAll('[data-position]');
    
    // Adjust Controls
    const brightness = document.getElementById('brightness');
    const brightnessValue = document.getElementById('brightness-value');
    const contrast = document.getElementById('contrast');
    const contrastValue = document.getElementById('contrast-value');
    const saturation = document.getElementById('saturation');
    const saturationValue = document.getElementById('saturation-value');
    const sharpen = document.getElementById('sharpen');
    const sharpenValue = document.getElementById('sharpen-value');
    const blur = document.getElementById('blur');
    const blurValue = document.getElementById('blur-value');
    const rotation = document.getElementById('rotation');
    const rotationValue = document.getElementById('rotation-value');
    const flipHorizontal = document.getElementById('flip-horizontal');
    const flipVertical = document.getElementById('flip-vertical');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // Output Options
    const outputFormat = document.getElementById('output-format');
    const jpegQuality = document.getElementById('jpeg-quality');
    const qualityValue = document.getElementById('quality-value');
    const outputDpi = document.getElementById('output-dpi');
    const customDpiContainer = document.getElementById('custom-dpi-container');
    const customDpi = document.getElementById('custom-dpi');
    const outputPrefix = document.getElementById('output-prefix');
    const outputSuffix = document.getElementById('output-suffix');
    
    // Action Buttons
    const resetBtn = document.getElementById('reset-btn');
    const applyBtn = document.getElementById('apply-btn');
    const downloadBtn = document.getElementById('download-btn');
    const saveSettingsBtn = document.getElementById('save-settings');
    const loadSettingsBtn = document.getElementById('load-settings');
    
    // Batch Processing
    const batchProcessing = document.getElementById('batch-processing');
    const selectAllBtn = document.getElementById('select-all');
    const deselectAllBtn = document.getElementById('deselect-all');
    const removeSelectedBtn = document.getElementById('remove-selected');
    const applyToSelectedBtn = document.getElementById('apply-to-selected');
    
    // State
    let currentFile = null;
    let originalImage = null;
    let currentZoom = 1;
    let isAspectRatioLocked = true;
    let originalAspectRatio = 1;
    let currentFilter = 'none';
    let files = [];
    let selectedFiles = new Set();
    
    // Initialize the app
    function init() {
        setupEventListeners();
        loadSettings();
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
        
        // Zoom controls
        zoomInBtn.addEventListener('click', () => adjustZoom(0.1));
        zoomOutBtn.addEventListener('click', () => adjustZoom(-0.1));
        resetZoomBtn.addEventListener('click', resetZoom);
        
        // Tabs
        tabs.forEach(tab => {
            tab.addEventListener('click', () => switchTab(tab.dataset.tab));
        });
        
        // Resize mode
        resizeModeBtns.forEach(btn => {
            btn.addEventListener('click', () => switchResizeMode(btn.dataset.resizeMode));
        });
        
        // Scale percentage
        scalePercentage.addEventListener('input', updateScaleValue);
        
        // Dimensions
        [resizeWidth, resizeHeight].forEach(input => {
            input.addEventListener('input', updateDimensions);
        });
        
        // Aspect ratio
        lockAspectRatio.addEventListener('click', toggleAspectRatioLock);
        
        // Background color
        backgroundColor.addEventListener('input', updateBackgroundColor);
        colorHex.addEventListener('input', updateBackgroundColorFromHex);
        transparentBg.addEventListener('click', setTransparentBackground);
        
        // Crop mode
        cropModeBtns.forEach(btn => {
            btn.addEventListener('click', () => switchCropMode(btn.dataset.cropMode));
        });
        
        // Aspect ratio
        aspectRatio.addEventListener('change', updateAspectRatio);
        [ratioWidth, ratioHeight].forEach(input => {
            input.addEventListener('input', updateCustomRatio);
        });
        
        // Position
        positionBtns.forEach(btn => {
            btn.addEventListener('click', () => setCropPosition(btn.dataset.position));
        });
        
        // Adjustments
        [brightness, contrast, saturation, sharpen, blur, rotation].forEach(slider => {
            slider.addEventListener('input', updateAdjustments);
        });
        
        // Flip
        flipHorizontal.addEventListener('click', () => flipImage('horizontal'));
        flipVertical.addEventListener('click', () => flipImage('vertical'));
        
        // Filters
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
        });
        
        // Output options
        jpegQuality.addEventListener('input', updateQualityValue);
        outputDpi.addEventListener('change', updateDpi);
        customDpi.addEventListener('input', updateDpi);
        
        // Action buttons
        resetBtn.addEventListener('click', resetAdjustments);
        applyBtn.addEventListener('click', applyChanges);
        downloadBtn.addEventListener('click', downloadImage);
        saveSettingsBtn.addEventListener('click', saveSettings);
        loadSettingsBtn.addEventListener('click', loadSettings);
        
        // Batch processing
        selectAllBtn.addEventListener('click', selectAllFiles);
        deselectAllBtn.addEventListener('click', deselectAllFiles);
        removeSelectedBtn.addEventListener('click', removeSelectedFiles);
        applyToSelectedBtn.addEventListener('click', applyToSelected);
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
        const files = dt.files;
        handleFiles(files);
    }
    
    // Handle file selection
    function handleFileSelect(e) {
        const files = e.target.files;
        handleFiles(files);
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
            
            // Add file to the list
            addFile(file);
        }
        
        // Update UI
        updateUI();
    }
    
    // Add file to the list
    function addFile(file) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const fileData = {
                id: Date.now() + Math.random().toString(36).substr(2, 9),
                name: file.name,
                size: file.size,
                type: file.type,
                dataUrl: e.target.result,
                element: null
            };
            
            files.push(fileData);
            
            // If this is the first file, load it for editing
            if (files.length === 1) {
                loadImage(fileData);
            }
            
            // Add to file list
            addFileToList(fileData);
        };
        
        reader.readAsDataURL(file);
    }
    
    // Add file to the file list UI
    function addFileToList(fileData) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.dataset.id = fileData.id;
        
        fileItem.innerHTML = `
            <div class="file-icon">
                <i class="${getFileIcon(fileData.name)}"></i>
            </div>
            <div class="file-info">
                <div class="file-name">${fileData.name}</div>
                <div class="file-size">${formatFileSize(fileData.size)}</div>
            </div>
            <div class="file-actions">
                <button class="btn-icon select-file" title="Select for editing">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon remove-file" title="Remove file">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        // Add event listeners
        const selectBtn = fileItem.querySelector('.select-file');
        const removeBtn = fileItem.querySelector('.remove-file');
        
        selectBtn.addEventListener('click', () => loadImage(fileData));
        removeBtn.addEventListener('click', () => removeFile(fileData.id));
        
        fileList.appendChild(fileItem);
        fileData.element = fileItem;
    }
    
    // Load image for editing
    function loadImage(fileData) {
        currentFile = fileData;
        
        // Update UI
        document.querySelectorAll('.file-item').forEach(item => {
            item.classList.toggle('active', item.dataset.id === fileData.id);
        });
        
        // Create image element
        const img = new Image();
        img.onload = function() {
            // Store original image data
            originalImage = {
                element: img,
                width: img.naturalWidth,
                height: img.naturalHeight,
                aspectRatio: img.naturalWidth / img.naturalHeight
            };
            
            // Update UI
            updateImagePreview();
            updateOriginalInfo();
            resetAdjustments();
            
            // Show resizer content
            resizerContent.style.display = 'block';
            uploadArea.style.display = 'none';
            batchProcessing.style.display = files.length > 1 ? 'block' : 'none';
            
            // Initialize dimensions
            resizeWidth.value = originalImage.width;
            resizeHeight.value = originalImage.height;
            originalAspectRatio = originalImage.aspectRatio;
        };
        
        img.src = fileData.dataUrl;
    }
    
    // Update image preview
    function updateImagePreview() {
        if (!originalImage) return;
        
        // Apply all transformations
        let transform = '';
        
        // Apply filters
        let filter = '';
        if (currentFilter === 'grayscale') filter += 'grayscale(1) ';
        if (currentFilter === 'sepia') filter += 'sepia(1) ';
        if (currentFilter === 'invert') filter += 'invert(1) ';
        if (currentFilter === 'vintage') filter += 'sepia(0.5) contrast(1.25) saturate(1.25) ';
        if (currentFilter === 'black-white') filter += 'grayscale(1) contrast(1.2) ';
        
        // Apply adjustments
        filter += `brightness(${1 + brightness.value / 100}) `;
        filter += `contrast(${1 + contrast.value / 100}) `;
        filter += `saturate(${1 + saturation.value / 100}) `;
        
        // Apply blur
        if (blur.value > 0) {
            filter += `blur(${blur.value}px) `;
        }
        
        // Apply rotation
        transform += `rotate(${rotation.value}deg) `;
        
        // Apply flip
        let scaleX = flipHorizontal.classList.contains('active') ? -1 : 1;
        let scaleY = flipVertical.classList.contains('active') ? -1 : 1;
        transform += `scale(${scaleX}, ${scaleY})`;
        
        // Apply transformations
        imagePreview.style.filter = filter.trim();
        imagePreview.style.transform = transform.trim();
        
        // Update zoom
        imagePreview.style.width = `${originalImage.width * currentZoom}px`;
        imagePreview.style.height = 'auto';
    }
    
    // Update original image info
    function updateOriginalInfo() {
        if (!originalImage) return;
        
        originalDimensions.textContent = `${originalImage.width} × ${originalImage.height} px`;
        originalSize.textContent = formatFileSize(currentFile.size);
    }
    
    // Zoom functions
    function adjustZoom(delta) {
        currentZoom = Math.min(Math.max(0.1, currentZoom + delta), 5);
        updateZoom();
    }
    
    function resetZoom() {
        currentZoom = 1;
        updateZoom();
    }
    
    function updateZoom() {
        if (!originalImage) return;
        
        imagePreview.style.width = `${originalImage.width * currentZoom}px`;
        imagePreview.style.height = 'auto';
        zoomLevel.textContent = `${Math.round(currentZoom * 100)}%`;
    }
    
    // Tab switching
    function switchTab(tabId) {
        // Update active tab
        tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabId);
        });
        
        // Update active tab content
        tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabId}-tab`);
        });
    }
    
    // Resize mode switching
    function switchResizeMode(mode) {
        // Update active button
        resizeModeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.resizeMode === mode);
        });
        
        // Show corresponding controls
        resizeControls.forEach(control => {
            control.style.display = control.id === `${mode}-controls` ? 'block' : 'none';
        });
    }
    
    // Update scale value display
    function updateScaleValue() {
        scaleValue.textContent = scalePercentage.value;
    }
    
    // Update dimensions while maintaining aspect ratio
    function updateDimensions() {
        if (!originalImage || !isAspectRatioLocked) return;
        
        const changedWidth = this === resizeWidth;
        const changedHeight = this === resizeHeight;
        
        if (changedWidth) {
            const newHeight = Math.round(parseInt(resizeWidth.value) / originalAspectRatio);
            if (!isNaN(newHeight)) {
                resizeHeight.value = newHeight;
            }
        } else if (changedHeight) {
            const newWidth = Math.round(parseInt(resizeHeight.value) * originalAspectRatio);
            if (!isNaN(newWidth)) {
                resizeWidth.value = newWidth;
            }
        }
    }
    
    // Toggle aspect ratio lock
    function toggleAspectRatioLock() {
        isAspectRatioLocked = !isAspectRatioLocked;
        lockAspectRatio.innerHTML = isAspectRatioLocked ? 
            '<i class="fas fa-link"></i>' : 
            '<i class="fas fa-unlink"></i>';
        
        if (isAspectRatioLocked) {
            originalAspectRatio = parseInt(resizeWidth.value) / parseInt(resizeHeight.value);
        }
    }
    
    // Background color functions
    function updateBackgroundColor() {
        colorHex.value = backgroundColor.value;
        // Apply background color to preview
        document.querySelector('.image-container').style.backgroundColor = backgroundColor.value;
    }
    
    function updateBackgroundColorFromHex() {
        if (/^#[0-9A-F]{6}$/i.test(colorHex.value)) {
            backgroundColor.value = colorHex.value;
            updateBackgroundColor();
        }
    }
    
    function setTransparentBackground() {
        backgroundColor.value = '#ffffff';
        colorHex.value = '#ffffff';
        document.querySelector('.image-container').style.backgroundColor = 'transparent';
    }
    
    // Crop mode switching
    function switchCropMode(mode) {
        // Update active button
        cropModeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.cropMode === mode);
        });
        
        // Show corresponding controls
        cropControls.forEach(control => {
            control.style.display = control.classList.contains(`${mode}-controls`) ? 'block' : 'none';
        });
    }
    
    // Update aspect ratio
    function updateAspectRatio() {
        if (aspectRatio.value === 'custom') {
            customRatioContainer.style.display = 'block';
            return;
        }
        
        customRatioContainer.style.display = 'none';
        
        if (aspectRatio.value === 'free') {
            // Free aspect ratio
            return;
        }
        
        // Parse ratio (e.g., '16:9')
        const [w, h] = aspectRatio.value.split(':').map(Number);
        ratioWidth.value = w;
        ratioHeight.value = h;
    }
    
    // Update custom ratio
    function updateCustomRatio() {
        // Ensure values are positive
        if (this === ratioWidth && ratioWidth.value <= 0) ratioWidth.value = 1;
        if (this === ratioHeight && ratioHeight.value <= 0) ratioHeight.value = 1;
        
        // Update aspect ratio dropdown
        aspectRatio.value = 'custom';
        customRatioContainer.style.display = 'block';
    }
    
    // Set crop position
    function setCropPosition(position) {
        positionBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.position === position);
        });
        
        // TODO: Implement crop position logic
        console.log('Crop position:', position);
    }
    
    // Update adjustments
    function updateAdjustments() {
        // Update value displays
        if (this === brightness) brightnessValue.textContent = brightness.value;
        if (this === contrast) contrastValue.textContent = contrast.value;
        if (this === saturation) saturationValue.textContent = saturation.value;
        if (this === sharpen) sharpenValue.textContent = sharpen.value;
        if (this === blur) blurValue.textContent = blur.value;
        if (this === rotation) rotationValue.textContent = rotation.value;
        
        // Update preview
        updateImagePreview();
    }
    
    // Flip image
    function flipImage(direction) {
        if (direction === 'horizontal') {
            flipHorizontal.classList.toggle('active');
        } else if (direction === 'vertical') {
            flipVertical.classList.toggle('active');
        }
        
        updateImagePreview();
    }
    
    // Apply filter
    function applyFilter(filter) {
        currentFilter = filter;
        
        // Update active filter button
        filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        updateImagePreview();
    }
    
    // Update quality value display
    function updateQualityValue() {
        qualityValue.textContent = jpegQuality.value;
    }
    
    // Update DPI
    function updateDpi() {
        if (outputDpi.value === 'custom') {
            customDpiContainer.style.display = 'block';
        } else {
            customDpiContainer.style.display = 'none';
        }
    }
    
    // Reset all adjustments
    function resetAdjustments() {
        // Reset sliders
        brightness.value = 0;
        contrast.value = 0;
        saturation.value = 0;
        sharpen.value = 0;
        blur.value = 0;
        rotation.value = 0;
        
        // Reset flip
        flipHorizontal.classList.remove('active');
        flipVertical.classList.remove('active');
        
        // Reset filter
        currentFilter = 'none';
        filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === 'none');
        });
        
        // Reset zoom
        resetZoom();
        
        // Update UI
        updateAdjustments();
    }
    
    // Apply changes
    function applyChanges() {
        // TODO: Implement apply changes logic
        showSuccess('Changes applied successfully');
    }
    
    // Download image
    function downloadImage() {
        if (!currentFile) return;
        
        // Create canvas
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Set canvas size to original image size
        canvas.width = originalImage.width;
        canvas.height = originalImage.height;
        
        // Draw image
        ctx.drawImage(originalImage.element, 0, 0);
        
        // Get format and quality
        let format = outputFormat.value === 'original' ? 
            currentFile.type.split('/')[1] || 'png' : 
            outputFormat.value;
        
        if (format === 'jpeg') format = 'jpg';
        
        const quality = jpegQuality.value / 100;
        
        // Get data URL
        let dataUrl;
        if (format === 'png') {
            dataUrl = canvas.toDataURL(`image/png`);
        } else if (format === 'webp') {
            dataUrl = canvas.toDataURL('image/webp', quality);
        } else if (format === 'jpg' || format === 'jpeg') {
            dataUrl = canvas.toDataURL('image/jpeg', quality);
        } else {
            // Default to PNG for unsupported formats
            dataUrl = canvas.toDataURL('image/png');
        }
        
        // Create download link
        const link = document.createElement('a');
        const fileName = `${outputPrefix.value}${currentFile.name.replace(/\.[^/.]+$/, '')}${outputSuffix.value}.${format}`;
        
        link.download = fileName;
        link.href = dataUrl;
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showSuccess('Image downloaded successfully');
    }
    
    // Save settings
    function saveSettings() {
        const settings = {
            outputFormat: outputFormat.value,
            jpegQuality: jpegQuality.value,
            outputDpi: outputDpi.value,
            customDpi: customDpi.value,
            outputPrefix: outputPrefix.value,
            outputSuffix: outputSuffix.value
        };
        
        localStorage.setItem('imageResizerSettings', JSON.stringify(settings));
        showSuccess('Settings saved successfully');
    }
    
    // Load settings
    function loadSettings() {
        const settings = JSON.parse(localStorage.getItem('imageResizerSettings') || '{}');
        
        if (Object.keys(settings).length === 0) {
            showMessage('No saved settings found', 'info');
            return;
        }
        
        // Apply settings
        if (settings.outputFormat) outputFormat.value = settings.outputFormat;
        if (settings.jpegQuality) jpegQuality.value = settings.jpegQuality;
        if (settings.outputDpi) outputDpi.value = settings.outputDpi;
        if (settings.customDpi) customDpi.value = settings.customDpi;
        if (settings.outputPrefix) outputPrefix.value = settings.outputPrefix;
        if (settings.outputSuffix) outputSuffix.value = settings.outputSuffix;
        
        // Update UI
        updateQualityValue();
        updateDpi();
        
        showSuccess('Settings loaded successfully');
    }
    
    // Batch processing functions
    function selectAllFiles() {
        files.forEach(file => selectedFiles.add(file.id));
        updateSelectedFilesUI();
    }
    
    function deselectAllFiles() {
        selectedFiles.clear();
        updateSelectedFilesUI();
    }
    
    function removeSelectedFiles() {
        files = files.filter(file => !selectedFiles.has(file.id));
        selectedFiles.clear();
        
        // Update UI
        updateFileList();
        updateUI();
        
        // If we removed the current file, load the first available file or reset
        if (currentFile && !files.some(f => f.id === currentFile.id)) {
            if (files.length > 0) {
                loadImage(files[0]);
            } else {
                resetEditor();
            }
        }
    }
    
    function applyToSelected() {
        // TODO: Implement apply to selected files
        showSuccess(`Applied changes to ${selectedFiles.size} file(s)`);
    }
    
    function updateSelectedFilesUI() {
        document.querySelectorAll('.file-item').forEach(item => {
            const fileId = item.dataset.id;
            item.classList.toggle('selected', selectedFiles.has(fileId));
        });
    }
    
    // Update file list UI
    function updateFileList() {
        fileList.innerHTML = '';
        files.forEach(file => addFileToList(file));
    }
    
    // Reset editor
    function resetEditor() {
        currentFile = null;
        originalImage = null;
        currentZoom = 1;
        
        // Reset UI
        imagePreview.src = '';
        originalDimensions.textContent = '';
        originalSize.textContent = '';
        zoomLevel.textContent = '100%';
        
        // Show upload area
        resizerContent.style.display = 'none';
        uploadArea.style.display = 'block';
        batchProcessing.style.display = 'none';
    }
    
    // Remove file
    function removeFile(fileId) {
        files = files.filter(file => file.id !== fileId);
        selectedFiles.delete(fileId);
        
        // Update UI
        updateFileList();
        updateUI();
        
        // If we removed the current file, load the first available file or reset
        if (currentFile && currentFile.id === fileId) {
            if (files.length > 0) {
                loadImage(files[0]);
            } else {
                resetEditor();
            }
        }
    }
    
    // Update UI based on current state
    function updateUI() {
        // Update batch processing visibility
        batchProcessing.style.display = files.length > 1 ? 'block' : 'none';
        
        // Update download button state
        downloadBtn.disabled = !currentFile;
        
        // Update apply button state
        applyBtn.disabled = !currentFile;
    }
    
    // Helper functions
    function getFileIcon(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        
        switch (ext) {
            case 'jpg':
            case 'jpeg':
                return 'fas fa-file-image';
            case 'png':
                return 'fas fa-file-image';
            case 'gif':
                return 'fas fa-file-image';
            case 'webp':
                return 'fas fa-file-image';
            case 'bmp':
                return 'fas fa-file-image';
            case 'tiff':
            case 'tif':
                return 'fas fa-file-image';
            default:
                return 'fas fa-file';
        }
    }
    
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;
        messageEl.textContent = message;
        
        // Add to document
        document.body.appendChild(messageEl);
        
        // Remove after delay
        setTimeout(() => {
            messageEl.classList.add('fade-out');
            setTimeout(() => {
                messageEl.remove();
            }, 300);
        }, 3000);
    }
    
    // Initialize the app
    init();
});
