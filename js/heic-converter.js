// HEIC to JPG/PNG Converter - Core functionality
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const previewImage = document.getElementById('preview-image');
    const previewContainer = document.querySelector('.preview-container');
    const downloadBtn = document.getElementById('download-btn');
    const resetBtn = document.getElementById('reset-btn');
    const formatSelect = document.getElementById('output-format');
    const qualitySlider = document.getElementById('quality');
    const qualityValue = document.getElementById('quality-value');
    const bgColorInput = document.getElementById('bg-color');
    const bgColorPreview = document.getElementById('bg-color-preview');
    const keepMetadataCheckbox = document.getElementById('keep-metadata');
    const fileNameDisplay = document.getElementById('file-name');
    const fileSizeDisplay = document.getElementById('file-size');
    const fileDimensionsDisplay = document.getElementById('file-dimensions');
    const loadingIndicator = document.querySelector('.loading-indicator');
    const dropZone = document.querySelector('.drop-zone');
    const fileInfo = document.querySelector('.file-info');
    const conversionOptions = document.querySelector('.conversion-options');
    const downloadSection = document.querySelector('.download-section');
    const errorMessage = document.querySelector('.error-message');
    const successMessage = document.querySelector('.success-message');
    
    // State
    let currentFile = null;
    let convertedBlob = null;
    let originalFileName = '';
    
    // Initialize the app
    function init() {
        setupEventListeners();
        updateUIState('initial');
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // File input change
        fileInput.addEventListener('change', handleFileSelect);
        
        // Drag and drop
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, preventDefaults, false);
            document.body.addEventListener(eventName, preventDefaults, false);
        });
        
        ['dragenter', 'dragover'].forEach(eventName => {
            uploadArea.addEventListener(eventName, highlight, false);
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, unhighlight, false);
        });
        
        uploadArea.addEventListener('drop', handleDrop, false);
        
        // Conversion options
        formatSelect.addEventListener('change', updateOutputFormat);
        qualitySlider.addEventListener('input', updateQualityValue);
        bgColorInput.addEventListener('input', updateBgColorPreview);
        
        // Buttons
        downloadBtn.addEventListener('click', handleDownload);
        resetBtn.addEventListener('click', resetConverter);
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
        
        if (files.length) {
            handleFiles(files);
        }
    }
    
    // Handle file selection
    function handleFileSelect(e) {
        const files = e.target.files;
        if (files.length) {
            handleFiles(files);
        }
    }
    
    // Process selected files
    async function handleFiles(files) {
        // Reset previous state
        resetConverter();
        
        const file = files[0];
        
        // Check if file is HEIC/HEIF
        if (!isHEIC(file)) {
            showError('Please select a valid HEIC/HEIF file');
            return;
        }
        
        // Check file size (max 20MB)
        if (file.size > 20 * 1024 * 1024) {
            showError('File size should be less than 20MB');
            return;
        }
        
        currentFile = file;
        originalFileName = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
        
        // Update file info
        updateFileInfo(file);
        
        // Show loading state
        showLoading(true);
        
        try {
            // Convert HEIC to the selected format
            await convertHEIC(file);
            
            // Show success state
            updateUIState('converted');
            showSuccess('File converted successfully!');
        } catch (error) {
            console.error('Conversion error:', error);
            showError('Failed to convert the file. Please try again.');
            updateUIState('initial');
        } finally {
            showLoading(false);
        }
    }
    
    // Check if file is HEIC/HEIF
    function isHEIC(file) {
        const fileName = file.name.toLowerCase();
        const validExtensions = ['.heic', '.heif'];
        return validExtensions.some(ext => fileName.endsWith(ext));
    }
    
    // Update file information display
    function updateFileInfo(file) {
        // File name
        fileNameDisplay.textContent = file.name;
        
        // File size
        const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
        fileSizeDisplay.textContent = `${fileSizeMB} MB`;
        
        // Show file info section
        fileInfo.style.display = 'block';
    }
    
    // Convert HEIC to selected format
    async function convertHEIC(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async function(e) {
                try {
                    // Convert HEIC to the selected format using heic2any
                    const outputFormat = formatSelect.value === 'jpg' ? 'image/jpeg' : 'image/png';
                    const quality = parseInt(qualitySlider.value) / 100;
                    
                    // Use heic2any to convert the HEIC file
                    const result = await heic2any({
                        blob: file,
                        toType: outputFormat,
                        quality: quality,
                        backgroundColor: bgColorInput.value
                    });
                    
                    // Create a blob URL for the converted image
                    const convertedBlob = new Blob([result], { type: outputFormat });
                    const convertedUrl = URL.createObjectURL(convertedBlob);
                    
                    // Update the preview image
                    previewImage.onload = function() {
                        // Update dimensions display
                        fileDimensionsDisplay.textContent = `${this.naturalWidth} × ${this.naturalHeight} px`;
                        
                        // Resolve the promise with the converted blob
                        resolve(convertedBlob);
                    };
                    
                    previewImage.src = convertedUrl;
                    
                    // Store the converted blob for download
                    convertedBlob.name = `${originalFileName}.${formatSelect.value}`;
                    window.convertedBlob = convertedBlob;
                    
                } catch (error) {
                    console.error('Conversion error:', error);
                    reject(error);
                }
            };
            
            reader.onerror = function() {
                reject(new Error('Failed to read the file'));
            };
            
            reader.readAsArrayBuffer(file);
        });
    }
    
    // Update output format and reconvert if needed
    async function updateOutputFormat() {
        if (currentFile) {
            showLoading(true);
            try {
                await convertHEIC(currentFile);
                showSuccess('Output format updated!');
            } catch (error) {
                console.error('Error updating format:', error);
                showError('Failed to update output format');
            } finally {
                showLoading(false);
            }
        }
    }
    
    // Update quality value display
    function updateQualityValue() {
        qualityValue.textContent = `${qualitySlider.value}%`;
    }
    
    // Update background color preview
    function updateBgColorPreview() {
        bgColorPreview.style.backgroundColor = bgColorInput.value;
    }
    
    // Handle download
    function handleDownload() {
        if (!window.convertedBlob) {
            showError('No converted file available');
            return;
        }
        
        const a = document.createElement('a');
        const url = URL.createObjectURL(window.convertedBlob);
        const outputFormat = formatSelect.value;
        const fileName = `${originalFileName}_converted.${outputFormat}`;
        
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        
        // Clean up
        setTimeout(() => {
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }, 0);
    }
    
    // Reset converter to initial state
    function resetConverter() {
        // Reset file input
        fileInput.value = '';
        
        // Reset preview
        previewImage.src = '';
        
        // Reset state
        currentFile = null;
        window.convertedBlob = null;
        originalFileName = '';
        
        // Reset UI
        updateUIState('initial');
        
        // Reset form elements
        formatSelect.value = 'jpg';
        qualitySlider.value = 85;
        qualityValue.textContent = '85%';
        bgColorInput.value = '#ffffff';
        bgColorPreview.style.backgroundColor = '#ffffff';
        keepMetadataCheckbox.checked = true;
        
        // Hide messages
        hideMessages();
        
        // Hide file info
        fileInfo.style.display = 'none';
        
        // Focus on upload area for better UX
        uploadArea.focus();
    }
    
    // Update UI state based on current state
    function updateUIState(state) {
        // Hide all sections first
        uploadArea.style.display = 'none';
        previewContainer.style.display = 'none';
        conversionOptions.style.display = 'none';
        downloadSection.style.display = 'none';
        
        switch (state) {
            case 'initial':
                uploadArea.style.display = 'flex';
                break;
                
            case 'preview':
                previewContainer.style.display = 'block';
                conversionOptions.style.display = 'block';
                break;
                
            case 'converted':
                previewContainer.style.display = 'block';
                conversionOptions.style.display = 'block';
                downloadSection.style.display = 'block';
                break;
        }
    }
    
    // Show loading indicator
    function showLoading(show) {
        if (show) {
            loadingIndicator.style.display = 'flex';
        } else {
            loadingIndicator.style.display = 'none';
        }
    }
    
    // Show error message
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        successMessage.style.display = 'none';
        
        // Auto-hide after 5 seconds
        setTimeout(hideMessages, 5000);
    }
    
    // Show success message
    function showSuccess(message) {
        successMessage.textContent = message;
        successMessage.style.display = 'block';
        errorMessage.style.display = 'none';
        
        // Auto-hide after 3 seconds
        setTimeout(hideMessages, 3000);
    }
    
    // Hide all messages
    function hideMessages() {
        errorMessage.style.display = 'none';
        successMessage.style.display = 'none';
    }
    
    // Initialize the app
    init();
});

// Add event listener for the "Convert Another File" button
document.addEventListener('click', function(e) {
    if (e.target && e.target.id === 'reset-btn') {
        // Reset the file input
        const fileInput = document.getElementById('file-input');
        fileInput.value = '';
    }
});
