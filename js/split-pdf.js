document.addEventListener('DOMContentLoaded', function() {
    // Set PDF.js worker path
    if (typeof pdfjsLib !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.worker.min.js';
    }
    // Global state
    const state = {
        pdfDoc: null,
        selectedPages: new Set(),
        currentFile: null,
        isProcessing: false,
        startTime: null,
        totalPages: 0,
        processedPages: 0
    };
    const dropArea = document.getElementById('dropArea');
    const fileInput = document.getElementById('fileInput');
    const pdfListContainer = document.getElementById('pdfListContainer');
    const pdfList = document.getElementById('pdfList');
    const splitOptions = document.getElementById('splitOptions');
    const pdfPagesEl = document.getElementById('pdfPages');
    let loadingContainer = document.getElementById('loadingContainer');
    
    // Create loading container if it doesn't exist
    if (!loadingContainer) {
        loadingContainer = document.createElement('div');
        loadingContainer.id = 'loadingContainer';
        loadingContainer.className = 'loading-container';
        document.body.appendChild(loadingContainer);
    }

    // Initialize drag and drop
    function initDragAndDrop() {
        if (!dropArea) return;
        
        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, preventDefaults, false);
        });

        // Highlight drop area when item is dragged over it
        ['dragenter', 'dragover'].forEach(eventName => {
            dropArea.addEventListener(eventName, highlight, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, unhighlight, false);
        });

        // Handle dropped files
        dropArea.addEventListener('drop', handleDrop, false);
    }
    
    // Initialize file input
    function initFileInput() {
        if (!fileInput) return;
        fileInput.addEventListener('change', handleFiles);
    }
    
    // Initialize the application
    function init() {
        initDragAndDrop();
        initFileInput();
        
        // Add click handler to the drop area to trigger file input
        if (dropArea) {
            dropArea.addEventListener('click', () => {
                if (fileInput) fileInput.click();
            });
        }
    }
    
    // Start the application
    init();
    
    // View mode toggle
    const viewAllBtn = document.getElementById('viewAllBtn');
    const selectPagesBtn = document.getElementById('selectPagesBtn');
    const extractBtn = document.getElementById('extractBtn');
    const splitAllBtn = document.getElementById('splitAllBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const selectedPagesEl = document.getElementById('selectedPages');

    // Set up event listeners
    if (viewAllBtn) viewAllBtn.addEventListener('click', () => setViewMode('all'));
    if (selectPagesBtn) selectPagesBtn.addEventListener('click', () => setViewMode('select'));
    if (extractBtn) extractBtn.addEventListener('click', handleExtract);
    if (splitAllBtn) splitAllBtn.addEventListener('click', handleSplitAll);
    if (downloadBtn) downloadBtn.addEventListener('click', handleDownload);

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    function highlight() {
        dropArea.classList.add('drag-over');
    }

    function unhighlight() {
        dropArea.classList.remove('drag-over');
    }

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles({ target: { files } });
    }

    async function handleFiles(e) {
        console.log('handleFiles called');
        try {
            const dt = e.dataTransfer;
            const files = e.target.files || (dt ? dt.files : []);
            
            console.log('Files found:', files.length);
            
            if (files.length === 0) {
                console.warn('No files selected');
                showNotification('No file selected', 'error');
                return;
            }
            
            const file = files[0];
            console.log('Processing file:', file.name, 'Type:', file.type, 'Size:', file.size);
            
            // Check if file is a PDF
            const isPdf = file.type === 'application/pdf' || 
                         file.name.toLowerCase().endsWith('.pdf');
            
            if (!isPdf) {
                console.warn('Invalid file type:', file.type);
                showNotification('Please upload a valid PDF file.', 'error');
                return;
            }
            
            // Check file size (max 50MB)
            const maxSize = 50 * 1024 * 1024; // 50MB
            if (file.size > maxSize) {
                console.warn('File too large:', file.size);
                showNotification('File is too large. Maximum size is 50MB.', 'error');
                return;
            }
            
            try {
                showLoading('Loading PDF...');
                console.log('Setting current file and loading PDF...');
                state.currentFile = file;
                await showFileInfo(file);
                await loadPdf(file);
                showSplitOptions();
                console.log('PDF loaded successfully');
            } catch (error) {
                console.error('Error in handleFiles:', error);
                showNotification(
                    error.message || 'An error occurred while processing the PDF. Please try again.',
                    'error'
                );
                resetState();
            } finally {
                hideLoading();
            }
            
        } catch (error) {
            console.error('Unexpected error in handleFiles:', error);
            showNotification('An unexpected error occurred. Please try again.', 'error');
            resetState();
            hideLoading();
        }
    }

    function showFileInfo(file) {
        try {
            if (!pdfList || !pdfListContainer) {
                console.error('Required DOM elements not found');
                return false;
            }
            
            if (!file) {
                console.error('No file provided to showFileInfo');
                return false;
            }
            
            const fileSize = (file.size / (1024 * 1024)).toFixed(2); // Convert to MB
            const fileName = file.name.length > 30 ? file.name.substring(0, 30) + '...' : file.name;
            
            // Create the HTML for the file info
            pdfList.innerHTML = `
                <div class="pdf-item">
                    <div class="pdf-icon">
                        <i class="fas fa-file-pdf"></i>
                    </div>
                    <div class="pdf-info">
                        <h4 title="${file.name.replace(/"/g, '&quot;')}">${fileName.replace(/"/g, '&quot;')}</h4>
                        <p>${fileSize} MB</p>
                    </div>
                    <button class="remove-btn" id="removeFile" aria-label="Remove file">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            
            // Show the file info container
            pdfListContainer.style.display = 'block';
            
            // Add event listener for remove button
            const removeBtn = document.getElementById('removeFile');
            if (removeBtn) {
                removeBtn.addEventListener('click', resetFileInput);
            } else {
                console.warn('Remove button not found');
            }
            
            return true;
            
        } catch (error) {
            console.error('Error in showFileInfo:', error);
            return false;
        }
    async function renderPdfPages() {
        if (!pdfDoc || !pdfPagesEl) {
            console.error('PDF document or pages element not found');
            return;
        }
        
        try {
            // Clear previous content
            // Create a loading indicator
            const loadingDiv = document.createElement('div');
            loadingDiv.className = 'loading-pages';
            loadingDiv.innerHTML = `
                <div class="spinner"></div>
                <p>Loading pages...</p>
            `;
            pdfPagesEl.appendChild(loadingDiv);
            
            // Get the container width to calculate the scale
            const containerWidth = pdfPagesEl.clientWidth - 40; // Account for padding
            
            // Render each page
            for (let i = 1; i <= pdfDoc.numPages; i++) {
                try {
                    const page = await pdfDoc.getPage(i);
                    const viewport = page.getViewport({ scale: 1.0 });
                    
                    // Calculate scale to fit container width
                    const scale = Math.min((containerWidth - 20) / viewport.width, 1.0);
                    const scaledViewport = page.getViewport({ scale });
                    
                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');
                    canvas.height = scaledViewport.height;
                    canvas.width = scaledViewport.width;
                    
                    // Render PDF page into canvas context
                    await page.render({
                        canvasContext: context,
                        viewport: scaledViewport
                    }).promise;
                    
                    const pageDiv = document.createElement('div');
                    pageDiv.className = 'page-thumbnail';
                    pageDiv.dataset.pageNumber = i;
                    
                    // Create image from canvas
                    const img = new Image();
                    img.src = canvas.toDataURL('image/jpeg', 0.8);
                    img.alt = `Page ${i}`;
                    img.className = 'pdf-page-img';
                    
                    pageDiv.innerHTML = '';
                    pageDiv.appendChild(img);
                    
                    const pageNumber = document.createElement('div');
                    pageNumber.className = 'page-number';
                    pageNumber.textContent = `Page ${i}`;
                    pageDiv.appendChild(pageNumber);
                    
                    pageDiv.addEventListener('click', () => togglePageSelection(i, pageDiv));
                    
                    // Remove loading indicator if this is the first page
                    if (i === 1 && pdfPagesEl.contains(loadingDiv)) {
                        pdfPagesEl.removeChild(loadingDiv);
                    }
                    
                    pdfPagesEl.appendChild(pageDiv);
                    
                } catch (error) {
                    console.error(`Error rendering page ${i}:`, error);
                }
            }
        } catch (error) {
            console.error('Error in renderPdfPages:', error);
            alert('Error rendering PDF pages: ' + error.message);
        }
    }
    
    function togglePageSelection(pageNumber, element) {
        if (selectedPages.has(pageNumber)) {
            selectedPages.delete(pageNumber);
            element.classList.remove('selected');
        } else {
            selectedPages.add(pageNumber);
            element.classList.add('selected');
        }
        
        updateSelectedPagesDisplay();
    }
    
    function updateSelectedPagesDisplay() {
        const pages = Array.from(selectedPages).sort((a, b) => a - b);
        
        if (pages.length === 0) {
            selectedPagesEl.textContent = 'No pages selected';
            extractBtn.disabled = true;
        } else {
            selectedPagesEl.textContent = `Selected pages: ${pages.join(', ')}`;
            extractBtn.disabled = false;
        }
    }
    
    function setViewMode(mode) {
        const isSelectMode = mode === 'select';
        
        // Update active button
        viewAllBtn.classList.toggle('active', !isSelectMode);
        selectPagesBtn.classList.toggle('active', isSelectMode);
        
        // Show/hide selection UI
        document.querySelectorAll('.page-thumbnail').forEach(thumb => {
            if (isSelectMode) {
                thumb.style.cursor = 'pointer';
            } else {
                thumb.style.cursor = 'default';
                thumb.style.borderColor = selectedPages.has(parseInt(thumb.dataset.pageNumber)) ? 
                    '#4a6cf7' : 'transparent';
            }
        });
    }
    
    function showSplitOptions() {
        try {
            if (!splitOptions || !dropArea || !pdfListContainer) {
                console.error('Required elements not found');
                return;
            }
            
            // Show the split options and file info, hide the drop area
            splitOptions.style.display = 'block';
            dropArea.style.display = 'none';
            pdfListContainer.style.display = 'block';
            
            // Ensure the view is scrolled to show the options
            setTimeout(() => {
                splitOptions.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                });
            }, 100);
            
            // Initialize the view mode
            setViewMode('all');
            
        } catch (error) {
            console.error('Error in showSplitOptions:', error);
        }
    }

    // Helper functions for processing
    async function processWithYield(operation) {
        return new Promise((resolve) => {
            // Use requestIdleCallback or setTimeout to keep UI responsive
            if (window.requestIdleCallback) {
                requestIdleCallback(
                    () => resolve(operation()),
                    { timeout: 1000 }
                );
            } else {
                setTimeout(() => resolve(operation()), 0);
            }
        });
    }
    
    async function getPageSize(pdfDoc, pageIndex) {
        const page = await pdfDoc.getPage(pageIndex + 1);
        const textContent = await page.getTextContent();
        return JSON.stringify(textContent).length; // Rough size estimate
    }
    
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    function showNotification(message, type = 'info') {
        // Implement a notification system or use alert for now
        alert(`${type.toUpperCase()}: ${message}`);
    }
    
    function resetState() {
        // Reset UI
        const buttons = document.querySelectorAll('button');
        buttons.forEach(btn => btn.disabled = false);
        
        // Reset file input
        fileInput.value = '';
        if (pdfListContainer) pdfListContainer.style.display = 'none';
        if (splitOptions) splitOptions.style.display = 'none';
        if (dropArea) dropArea.style.display = 'flex';
        
        // Reset state
        state.pdfDoc = null;
        state.selectedPages.clear();
        state.currentFile = null;
        state.isProcessing = false;
        state.startTime = null;
        state.totalPages = 0;
        state.processedPages = 0;
    }

    // Function to update progress with time estimation
    function updateProgress(percent, message = '') {
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');
        const progressPercentage = document.querySelector('.progress-percentage');
        const timeRemainingEl = document.getElementById('timeRemaining');
        
        // Update progress bar
        if (progressBar) {
            progressBar.style.width = `${percent}%`;
            progressBar.setAttribute('aria-valuenow', percent);
        }
        
        // Update percentage
        if (progressPercentage) {
            progressPercentage.textContent = `${Math.round(percent)}%`;
        }
        
        // Update status message
        if (progressText && message) {
            progressText.textContent = message;
        }
        
        // Calculate and update time remaining
        if (percent > 0 && state.startTime) {
            const elapsed = (Date.now() - state.startTime) / 1000; // in seconds
            const estimatedTotal = (elapsed / percent) * 100;
            const remaining = estimatedTotal - elapsed;
            
            if (timeRemainingEl) {
                if (percent >= 100) {
                    timeRemainingEl.textContent = 'Finishing up...';
                } else if (remaining > 60) {
                    timeRemainingEl.textContent = `About ${Math.ceil(remaining / 60)} minutes remaining`;
                } else if (remaining > 10) {
                    timeRemainingEl.textContent = `About ${Math.ceil(remaining)} seconds remaining`;
                } else {
                    timeRemainingEl.textContent = 'Almost done...';
                }
            }
        }
    }

    // Function to show success message
    function showSuccessMessage() {
        const loadingContent = document.querySelector('.loading-content');
        if (loadingContent) {
            loadingContent.innerHTML = `
                <div class="success-message">
                    <i class="fas fa-check-circle"></i>
                    <h3>Success!</h3>
                    <p>Your files are ready for download.</p>
                </div>
            `;
        }
    }

    async function handleExtract() {
        // Prevent multiple submissions
        if (state.isProcessing) return;
        
        if (state.selectedPages.size === 0) {
            showNotification('Please select at least one page to extract.', 'warning');
            return;
        }
        
        try {
            // Initialize state
            state.isProcessing = true;
            state.startTime = Date.now();
            state.processedPages = 0;
            state.totalPages = state.selectedPages.size;
            
            // Initialize UI
            updateProgress(0, 'Preparing to process your PDF...');
            showLoading('Initializing...');
            
            // Disable buttons during processing
            const buttons = document.querySelectorAll('button');
            buttons.forEach(btn => { btn.disabled = true; });
            // Add a small delay to show the loading state
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const { PDFDocument } = PDFLib;
            updateProgress(10, 'Loading PDF document...');
            
            const arrayBuffer = await currentFile.arrayBuffer();
            const originalPdf = await PDFDocument.load(arrayBuffer);
            
            // Create a zip file to store all pages
            const zip = new JSZip();
            const sortedPages = Array.from(state.selectedPages).sort((a, b) => a - b);
            const totalPages = sortedPages.length;
            
            // Initial processing step
            updateProgress(5, 'Analyzing PDF structure...');
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Process each page
            for (let i = 0; i < totalPages; i++) {
                if (!state.isProcessing) {
                    throw new Error('Processing was cancelled');
                }
                
                const pageNum = sortedPages[i];
                state.processedPages++;
                
                // Calculate progress (5-95% for processing, last 5% for finalizing)
                const progress = 5 + Math.floor((i / totalPages) * 90);
                const pageSize = await getPageSize(originalPdf, pageNum - 1);
                const sizeInfo = formatFileSize(pageSize);
                
                updateProgress(
                    progress,
                    `Processing page ${i + 1} of ${totalPages} (${sizeInfo})...`
                );
                
                // Process in chunks to keep UI responsive
                await processWithYield(() => {
                    return processPage(originalPdf, pageNum - 1);
                });
                
                // Create a new PDF with just this page
                const newPdf = await PDFDocument.create();
                const [page] = await newPdf.copyPages(originalPdf, [pageNum - 1]);
                newPdf.addPage(page);
                
                // Save the single page PDF
                const pdfBytes = await newPdf.save();
                
                // Add to zip
                zip.file(`page-${pageNum}.pdf`, pdfBytes);
            }
            
            // Finalize processing
            updateProgress(95, 'Finalizing your files...');
            
            // Generate the zip file with progress
            let zipGenerated = false;
            const zipContent = await zip.generateAsync({ 
                type: 'blob',
                compression: 'DEFLATE',
                compressionOptions: { level: 6 },
                update: (metadata) => {
                    if (!zipGenerated) {
                        const progress = 95 + Math.floor((metadata.currentFile / metadata.total) * 5);
                        updateProgress(progress, 'Creating archive...');
                        
                        if (metadata.currentFile === metadata.total - 1) {
                            zipGenerated = true;
                        }
                    }
                }
            });
            
            updateProgress(100, 'Your files are ready!');
            showSuccessMessage();
            
            // Prepare download
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const zipUrl = URL.createObjectURL(zipContent);
            
            // Create download link
            const downloadLink = document.createElement('a');
            downloadLink.href = zipUrl;
            downloadLink.download = `extracted-pages-${timestamp}.zip`;
            
            // Short delay for better UX
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Trigger download
            document.body.appendChild(downloadLink);
            downloadLink.click();
            
            // Clean up
            async function loadPdf(file) {
        console.log('loadPdf called with file:', file?.name || 'no file');
        
        if (!file) {
            const error = new Error('No file provided to loadPdf');
            console.error(error);
            throw error;
                const errorMessage = document.querySelector('.loading-content h3');
                if (errorMessage) {
                    errorMessage.textContent = 'Processing Error';
                    errorMessage.nextElementSibling.textContent = error.message || 'An unexpected error occurred.';
                }
            }
        }
    }
    
    async function handleSplitAll() {
        try {
            // Validate input
            if (!state.currentFile) {
                throw new Error('No file selected');
            }
            
            // Prevent multiple submissions
            if (state.isProcessing) return;
            
            // Initialize state
            state.isProcessing = true;
            state.startTime = Date.now();
            state.processedPages = 0;
            
            // Initialize UI
            updateProgress(0, 'Preparing to split your PDF...');
            showLoading('Initializing...');
            
            try {
                // Disable buttons during processing
                const buttons = document.querySelectorAll('button');
                buttons.forEach(btn => { btn.disabled = true; });
                
                // Load the PDF document
                const { PDFDocument } = PDFLib;
                if (!PDFDocument) throw new Error('PDF library not loaded');
                
                updateProgress(5, 'Reading PDF file...');
                const arrayBuffer = await state.currentFile.arrayBuffer();
                
                updateProgress(10, 'Loading PDF document...');
                const originalPdf = await PDFDocument.load(arrayBuffer);
                const pageCount = originalPdf.getPageCount();
                
                if (pageCount === 0) {
                    throw new Error('The PDF file contains no pages');
                }
                
                state.totalPages = pageCount;
                
                // Create a zip file to store all pages
                const zip = new JSZip();
                
                // Process each page with progress updates
                for (let i = 0; i < pageCount; i++) {
                    if (!state.isProcessing) {
                        throw new Error('Processing was cancelled');
                    }
                    
                    state.processedPages = i + 1;
                    const progress = 10 + Math.floor((i / pageCount) * 85);
                    updateProgress(progress, `Processing page ${i + 1} of ${pageCount}...`);
                    
                    try {
                        // Create a new PDF with just this page
                        const newPdf = await PDFDocument.create();
                        const [page] = await newPdf.copyPages(originalPdf, [i]);
                        newPdf.addPage(page);
                        
                        // Save the single page PDF
                        const pdfBytes = await newPdf.save();
                        
                        // Add to zip
                        zip.file(`page-${i + 1}.pdf`, pdfBytes);
                        
                        // Small delay to keep UI responsive
                        await new Promise(resolve => setTimeout(resolve, 50));
                        
                    } catch (pageError) {
                        console.error(`Error processing page ${i + 1}:`, pageError);
                        throw new Error(`Failed to process page ${i + 1}. The PDF might be corrupted or protected.`);
                    }
                }
                
                // Generate the zip file with progress updates
                updateProgress(95, 'Finalizing your files...');
                let zipGenerated = false;
                const zipContent = await zip.generateAsync({ 
                    type: 'blob',
                    compression: 'DEFLATE',
                    compressionOptions: { level: 6 },
                    update: (metadata) => {
                        if (!zipGenerated) {
                            const progress = 95 + Math.floor((metadata.currentFile / metadata.total) * 5);
                            updateProgress(progress, 'Creating archive...');
                            
                            if (metadata.currentFile === metadata.total - 1) {
                                zipGenerated = true;
                            }
                        }
                    }
                });
                
                updateProgress(100, 'Your files are ready!');
                showSuccessMessage();
                
                // Prepare download
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                const zipUrl = URL.createObjectURL(zipContent);
                
                // Create download link
                const downloadLink = document.createElement('a');
                downloadLink.href = zipUrl;
                downloadLink.download = `split-pages-${timestamp}.zip`;
                
                // Short delay for better UX
                await new Promise(resolve => setTimeout(resolve, 1500));
                
                // Trigger download
                document.body.appendChild(downloadLink);
                downloadLink.click();
                
                // Clean up
                setTimeout(() => {
                    try {
                        document.body.removeChild(downloadLink);
                        URL.revokeObjectURL(zipUrl);
                    } catch (cleanupError) {
                        console.warn('Error during cleanup:', cleanupError);
                    }
                }, 100);
                
            } finally {
                // Re-enable buttons
                const buttons = document.querySelectorAll('button');
                buttons.forEach(btn => { btn.disabled = false; });
                
                // Reset processing state
                state.isProcessing = false;
            }
            
        } catch (error) {
            console.error('Error in handleSplitAll:', error);
            
            // Show user-friendly error message
            let errorMessage = 'An error occurred while processing your PDF. ';
            
            if (error.message.includes('corrupted') || error.message.includes('protected')) {
                errorMessage = error.message;
            } else if (error.message.includes('password')) {
                errorMessage = 'The PDF appears to be password protected. Please remove the password and try again.';
            } else if (!navigator.onLine) {
                errorMessage = 'Network error. Please check your internet connection and try again.';
            }
            
            showNotification(errorMessage, 'error');
            
        } finally {
            hideLoading();
        }
    }
    
    function handleDownload() {
        // This function is no longer needed as we handle downloads directly in the extract/split functions
        // Keeping it as a fallback
        alert('Please use the "Extract Selected Pages" or "Split All Pages" buttons.');
    }
    
    function showLoading(message = 'Processing...') {
        loadingContainer.querySelector('h3').textContent = message;
        loadingContainer.style.display = 'flex';
    }
    
    function hideLoading() {
        if (loadingContainer) {
            loadingContainer.style.display = 'none';
        }
    }

    // Add event listeners for radio buttons to toggle page range inputs
    document.querySelectorAll('input[name="splitOption"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const pageRangeInputs = document.getElementById('pageRangeInputs');
            if (pageRangeInputs) {
                pageRangeInputs.style.display = this.value === 'pageRange' ? 'flex' : 'none';
            }
        });
    });

    // Initialize UI state
    const pageRangeInputs = document.getElementById('pageRangeInputs');
    if (pageRangeInputs) {
        pageRangeInputs.style.display = 'none';
    }

    // Initialize other UI elements if needed
    // Loading container is already initialized at the top of the file
}); // End of DOMContentLoaded
