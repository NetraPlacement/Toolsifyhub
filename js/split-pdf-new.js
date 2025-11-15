document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM fully loaded');
    
    // Set PDF.js worker path
    if (typeof pdfjsLib !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.worker.min.js';
        console.log('PDF.js worker loaded');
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

    // DOM Elements
    const dropArea = document.getElementById('dropArea');
    const fileInput = document.getElementById('fileInput');
    const pdfListContainer = document.getElementById('pdfListContainer');
    const pdfList = document.getElementById('pdfList');
    const splitOptions = document.getElementById('splitOptions');
    const pdfPagesEl = document.getElementById('pdfPages');
    const loadingContainer = document.getElementById('loadingContainer');
    const progressText = document.getElementById('progressText');
    const progressBar = document.getElementById('progressBar');

    // Check if required elements exist
    if (!dropArea || !fileInput || !pdfListContainer || !pdfList || !splitOptions || !pdfPagesEl || !loadingContainer) {
        console.error('Required DOM elements not found');
        showNotification('Error initializing the application. Please refresh the page.', 'error');
        return;
    }

    // Initialize the application
    init();

    function init() {
        console.log('Initializing application...');
        initDragAndDrop();
        initFileInput();
        bindEventListeners();
        console.log('Application initialized');
    }

    function initDragAndDrop() {
        console.log('Initializing drag and drop...');
        
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, preventDefaults, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            dropArea.addEventListener(eventName, highlight, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, unhighlight, false);
        });

        dropArea.addEventListener('drop', handleDrop, false);
        console.log('Drag and drop initialized');
    }

    function initFileInput() {
        console.log('Initializing file input...');
        fileInput.addEventListener('change', handleFiles, false);
        console.log('File input initialized');
    }

    function bindEventListeners() {
        console.log('Binding event listeners...');
        
        // View mode toggle
        document.querySelectorAll('.view-option').forEach(option => {
            option.addEventListener('click', function() {
                setViewMode(this.dataset.view);
            });
        });

        // Split buttons
        const splitAllBtn = document.getElementById('splitAllBtn');
        const extractBtn = document.getElementById('extractBtn');
        
        if (splitAllBtn) {
            splitAllBtn.addEventListener('click', handleSplitAll);
        }
        
        if (extractBtn) {
            extractBtn.addEventListener('click', handleExtract);
        }
        
        console.log('Event listeners bound');
    }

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
        console.log('File dropped');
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
            const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
            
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
        console.log('Showing file info for:', file.name);
        
        if (!pdfList || !pdfListContainer) {
            console.error('Required elements not found');
            return false;
        }
        
        try {
            const fileSize = (file.size / (1024 * 1024)).toFixed(2); // Convert to MB
            const fileName = file.name.length > 30 ? 
                file.name.substring(0, 30) + '...' : 
                file.name;
            
            pdfList.innerHTML = `
                <div class="pdf-item">
                    <div class="pdf-icon">
                        <i class="fas fa-file-pdf"></i>
                    </div>
                    <div class="pdf-info">
                        <h4 title="${file.name}">${fileName}</h4>
                        <p>${fileSize} MB</p>
                    </div>
                    <button class="remove-btn" id="removeFile" aria-label="Remove file">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            
            pdfListContainer.style.display = 'block';
            
            // Add event listener for remove button
            const removeBtn = document.getElementById('removeFile');
            if (removeBtn) {
                removeBtn.addEventListener('click', resetFileInput);
            }
            
            return true;
            
        } catch (error) {
            console.error('Error in showFileInfo:', error);
            return false;
        }
    }

    function resetFileInput() {
        console.log('Resetting file input...');
        fileInput.value = '';
        pdfListContainer.style.display = 'none';
        splitOptions.style.display = 'none';
        state.currentFile = null;
        state.pdfDoc = null;
        state.selectedPages.clear();
        
        // Clear the PDF pages container
        if (pdfPagesEl) {
            pdfPagesEl.innerHTML = '';
        }
        
        console.log('File input reset');
    }

    async function loadPdf(file) {
        console.log('Loading PDF:', file.name);
        
        if (!file) {
            const error = new Error('No file provided');
            console.error(error);
            throw error;
        }
        
        try {
            updateProgress(0, 'Reading PDF file...');
            
            // Read file as array buffer
            const arrayBuffer = await file.arrayBuffer();
            
            if (!arrayBuffer || arrayBuffer.byteLength === 0) {
                throw new Error('The file is empty');
            }
            
            updateProgress(30, 'Loading PDF document...');
            
            // Load PDF document
            state.pdfDoc = await pdfjsLib.getDocument({ 
                data: arrayBuffer,
                cMapUrl: 'https://unpkg.com/pdfjs-dist@2.11.338/cmaps/',
                cMapPacked: true,
                disableFontFace: false,
                useSystemFonts: true
            }).promise;
            
            console.log('PDF loaded, page count:', state.pdfDoc.numPages);
            
            if (state.pdfDoc.numPages === 0) {
                throw new Error('The PDF contains no pages');
            }
            
            // Clear previous pages
            if (pdfPagesEl) {
                pdfPagesEl.innerHTML = '';
            }
            
            // Render pages
            updateProgress(60, 'Rendering pages...');
            await renderPdfPages();
            
            updateProgress(100, 'PDF loaded successfully');
            
        } catch (error) {
            console.error('Error in loadPdf:', error);
            
            let errorMessage = 'Failed to load PDF. ';
            
            if (error.name === 'InvalidPDFException') {
                errorMessage += 'The file is not a valid PDF or is corrupted.';
            } else if (error.message && error.message.includes('password')) {
                errorMessage = 'The PDF is password protected. Please remove the password and try again.';
            } else {
                errorMessage += error.message || 'An unknown error occurred.';
            }
            
            resetState();
            throw new Error(errorMessage);
        }
    }

    async function renderPdfPages() {
        console.log('Rendering PDF pages...');
        
        if (!state.pdfDoc || !pdfPagesEl) {
            console.error('PDF document or pages element not found');
            return;
        }
        
        try {
            pdfPagesEl.innerHTML = '';
            state.totalPages = state.pdfDoc.numPages;
            
            for (let i = 1; i <= state.totalPages; i++) {
                const pageContainer = document.createElement('div');
                pageContainer.className = 'pdf-page';
                pageContainer.dataset.pageNumber = i;
                
                const pageThumb = document.createElement('div');
                pageThumb.className = 'page-thumb';
                
                const pageNumber = document.createElement('div');
                pageNumber.className = 'page-number';
                pageNumber.textContent = i;
                
                pageContainer.appendChild(pageThumb);
                pageContainer.appendChild(pageNumber);
                
                // Add click event for page selection
                pageContainer.addEventListener('click', () => {
                    togglePageSelection(i, pageContainer);
                });
                
                pdfPagesEl.appendChild(pageContainer);
                
                // Render the actual page (simplified for performance)
                await renderPageThumbnail(i, pageThumb);
                
                // Update progress
                const progress = Math.min(60 + Math.floor((i / state.totalPages) * 40), 95);
                updateProgress(progress, `Rendering page ${i} of ${state.totalPages}...`);
            }
            
            console.log('All pages rendered');
            
        } catch (error) {
            console.error('Error rendering PDF pages:', error);
            throw new Error('Failed to render PDF pages. The PDF might be corrupted.');
        }
    }

    async function renderPageThumbnail(pageNumber, container) {
        try {
            const page = await state.pdfDoc.getPage(pageNumber);
            const viewport = page.getViewport({ scale: 0.2 }); // Smaller scale for thumbnails
            
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            
            container.innerHTML = '';
            container.appendChild(canvas);
            
            await page.render({
                canvasContext: context,
                viewport: viewport
            }).promise;
            
        } catch (error) {
            console.error(`Error rendering page ${pageNumber}:`, error);
            // Continue with other pages even if one fails
        }
    }

    function togglePageSelection(pageNumber, element) {
        if (state.selectedPages.has(pageNumber)) {
            state.selectedPages.delete(pageNumber);
            element.classList.remove('selected');
        } else {
            state.selectedPages.add(pageNumber);
            element.classList.add('selected');
        }
        updateSelectedPagesDisplay();
    }

    function updateSelectedPagesDisplay() {
        const selectedPagesInfo = document.getElementById('selectedPagesInfo');
        if (selectedPagesInfo) {
            if (state.selectedPages.size > 0) {
                const pages = Array.from(state.selectedPages).sort((a, b) => a - b);
                selectedPagesInfo.textContent = `${pages.length} page${pages.length > 1 ? 's' : ''} selected: ${pages.join(', ')}`;
                selectedPagesInfo.style.display = 'block';
            } else {
                selectedPagesInfo.style.display = 'none';
            }
        }
    }

    function setViewMode(mode) {
        console.log('Setting view mode:', mode);
        
        // Update active button
        document.querySelectorAll('.view-option').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === mode);
        });
        
        // Update UI based on mode
        if (mode === 'all') {
            // Show all pages
            document.querySelectorAll('.pdf-page').forEach(page => {
                page.style.display = 'block';
            });
        } else if (mode === 'select') {
            // Show only selected pages, or all if none selected
            const hasSelection = state.selectedPages.size > 0;
            document.querySelectorAll('.pdf-page').forEach(page => {
                const pageNumber = parseInt(page.dataset.pageNumber);
                page.style.display = hasSelection ? 
                    (state.selectedPages.has(pageNumber) ? 'block' : 'none') : 
                    'block';
            });
        }
    }

    function showSplitOptions() {
        console.log('Showing split options');
        if (splitOptions) {
            splitOptions.style.display = 'block';
            
            // Initialize view mode
            setViewMode('all');
            
            // Scroll to options
            splitOptions.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    function showLoading(message = 'Processing...') {
        console.log('Showing loading:', message);
        if (loadingContainer) {
            if (progressText) progressText.textContent = message;
            loadingContainer.style.display = 'flex';
            updateProgress(0, message);
        }
        state.isProcessing = true;
    }

    function hideLoading() {
        console.log('Hiding loading');
        if (loadingContainer) {
            loadingContainer.style.display = 'none';
        }
        state.isProcessing = false;
    }

    function updateProgress(percent, message = '') {
        console.log(`Progress: ${percent}% - ${message}`);
        
        if (progressBar) {
            progressBar.style.width = `${percent}%`;
            progressBar.setAttribute('aria-valuenow', percent);
        }
        
        if (progressText && message) {
            progressText.textContent = message;
        }
        
        // Update percentage display if it exists
        const percentDisplay = document.querySelector('.progress-percentage');
        if (percentDisplay) {
            percentDisplay.textContent = `${Math.round(percent)}%`;
        }
    }

    function showNotification(message, type = 'info') {
        console.log(`Notification (${type}):`, message);
        
        // Create notification element if it doesn't exist
        let notification = document.querySelector('.notification');
        if (!notification) {
            notification = document.createElement('div');
            notification.className = `notification ${type}`;
            document.body.appendChild(notification);
            
            // Auto-remove after 5 seconds
            setTimeout(() => {
                notification.classList.add('fade-out');
                setTimeout(() => {
                    if (document.body.contains(notification)) {
                        document.body.removeChild(notification);
                    }
                }, 300);
            }, 5000);
        }
        
        notification.textContent = message;
        notification.className = `notification ${type} show`;
    }

    function resetState() {
        console.log('Resetting application state');
        
        // Reset state
        state.pdfDoc = null;
        state.selectedPages.clear();
        state.currentFile = null;
        state.isProcessing = false;
        state.startTime = null;
        state.totalPages = 0;
        state.processedPages = 0;
        
        // Reset UI
        if (fileInput) fileInput.value = '';
        if (pdfListContainer) pdfListContainer.style.display = 'none';
        if (splitOptions) splitOptions.style.display = 'none';
        if (pdfPagesEl) pdfPagesEl.innerHTML = '';
        
        // Hide any notifications
        const notifications = document.querySelectorAll('.notification');
        notifications.forEach(notification => {
            notification.remove();
        });
    }

    async function handleSplitAll() {
        console.log('handleSplitAll called');
        
        if (!state.pdfDoc || !state.currentFile) {
            showNotification('No PDF file loaded', 'error');
            return;
        }
        
        if (state.isProcessing) {
            console.log('Already processing, ignoring request');
            return;
        }
        
        try {
            // Initialize state
            state.isProcessing = true;
            state.startTime = Date.now();
            state.processedPages = 0;
            state.totalPages = state.pdfDoc.numPages;
            
            // Show loading
            showLoading('Preparing to split PDF...');
            
            const { PDFDocument } = PDFLib;
            const arrayBuffer = await state.currentFile.arrayBuffer();
            const originalPdf = await PDFDocument.load(arrayBuffer);
            
            // Create a zip file to store all pages
            const zip = new JSZip();
            
            // Process each page
            for (let i = 1; i <= state.totalPages; i++) {
                if (!state.isProcessing) {
                    throw new Error('Processing was cancelled');
                }
                
                state.processedPages = i;
                const progress = 5 + Math.floor((i / state.totalPages) * 85);
                updateProgress(progress, `Processing page ${i} of ${state.totalPages}...`);
                
                try {
                    // Create a new PDF with just this page
                    const newPdf = await PDFDocument.create();
                    const [page] = await newPdf.copyPages(originalPdf, [i - 1]);
                    newPdf.addPage(page);
                    
                    // Save the single page PDF
                    const pdfBytes = await newPdf.save();
                    
                    // Add to zip
                    zip.file(`page-${i}.pdf`, pdfBytes);
                    
                    // Small delay to keep UI responsive
                    await new Promise(resolve => setTimeout(resolve, 50));
                    
                } catch (pageError) {
                    console.error(`Error processing page ${i}:`, pageError);
                    throw new Error(`Failed to process page ${i}. The PDF might be corrupted or protected.`);
                }
            }
            
            // Generate the zip file
            updateProgress(95, 'Creating archive...');
            const zipContent = await zip.generateAsync({ 
                type: 'blob',
                compression: 'DEFLATE',
                compressionOptions: { level: 6 }
            });
            
            updateProgress(100, 'Your files are ready!');
            
            // Create download link
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const zipUrl = URL.createObjectURL(zipContent);
            const downloadLink = document.createElement('a');
            downloadLink.href = zipUrl;
            downloadLink.download = `split-pages-${timestamp}.zip`;
            
            // Trigger download
            document.body.appendChild(downloadLink);
            downloadLink.click();
            
            // Clean up
            setTimeout(() => {
                document.body.removeChild(downloadLink);
                URL.revokeObjectURL(zipUrl);
            }, 100);
            
            showNotification('PDF split successfully!', 'success');
            
        } catch (error) {
            console.error('Error in handleSplitAll:', error);
            showNotification(
                error.message || 'An error occurred while splitting the PDF. Please try again.',
                'error'
            );
        } finally {
            hideLoading();
            state.isProcessing = false;
        }
    }

    async function handleExtract() {
        console.log('handleExtract called');
        
        if (!state.pdfDoc || !state.currentFile) {
            showNotification('No PDF file loaded', 'error');
            return;
        }
        
        if (state.selectedPages.size === 0) {
            showNotification('Please select at least one page to extract', 'warning');
            return;
        }
        
        if (state.isProcessing) {
            console.log('Already processing, ignoring request');
            return;
        }
        
        try {
            // Initialize state
            state.isProcessing = true;
            state.startTime = Date.now();
            state.processedPages = 0;
            state.totalPages = state.selectedPages.size;
            
            // Show loading
            showLoading('Preparing to extract pages...');
            
            const { PDFDocument } = PDFLib;
            const arrayBuffer = await state.currentFile.arrayBuffer();
            const originalPdf = await PDFDocument.load(arrayBuffer);
            
            // Create a zip file to store extracted pages
            const zip = new JSZip();
            const sortedPages = Array.from(state.selectedPages).sort((a, b) => a - b);
            
            // Process each selected page
            for (let i = 0; i < sortedPages.length; i++) {
                const pageNum = sortedPages[i];
                
                if (!state.isProcessing) {
                    throw new Error('Processing was cancelled');
                }
                
                state.processedPages = i + 1;
                const progress = 5 + Math.floor(((i + 1) / sortedPages.length) * 85);
                updateProgress(progress, `Processing page ${pageNum}...`);
                
                try {
                    // Create a new PDF with just this page
                    const newPdf = await PDFDocument.create();
                    const [page] = await newPdf.copyPages(originalPdf, [pageNum - 1]);
                    newPdf.addPage(page);
                    
                    // Save the single page PDF
                    const pdfBytes = await newPdf.save();
                    
                    // Add to zip
                    zip.file(`page-${pageNum}.pdf`, pdfBytes);
                    
                    // Small delay to keep UI responsive
                    await new Promise(resolve => setTimeout(resolve, 50));
                    
                } catch (pageError) {
                    console.error(`Error processing page ${pageNum}:`, pageError);
                    throw new Error(`Failed to extract page ${pageNum}. The PDF might be corrupted or protected.`);
                }
            }
            
            // Generate the zip file
            updateProgress(95, 'Creating archive...');
            const zipContent = await zip.generateAsync({ 
                type: 'blob',
                compression: 'DEFLATE',
                compressionOptions: { level: 6 }
            });
            
            updateProgress(100, 'Your files are ready!');
            
            // Create download link
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const zipUrl = URL.createObjectURL(zipContent);
            const downloadLink = document.createElement('a');
            downloadLink.href = zipUrl;
            downloadLink.download = `extracted-pages-${timestamp}.zip`;
            
            // Trigger download
            document.body.appendChild(downloadLink);
            downloadLink.click();
            
            // Clean up
            setTimeout(() => {
                document.body.removeChild(downloadLink);
                URL.revokeObjectURL(zipUrl);
            }, 100);
            
            showNotification('Pages extracted successfully!', 'success');
            
        } catch (error) {
            console.error('Error in handleExtract:', error);
            showNotification(
                error.message || 'An error occurred while extracting pages. Please try again.',
                'error'
            );
        } finally {
            hideLoading();
            state.isProcessing = false;
        }
    }

    // Expose functions to global scope for HTML event handlers
    window.handleSplitAll = handleSplitAll;
    window.handleExtract = handleExtract;
    window.resetFileInput = resetFileInput;
    
    console.log('Split PDF script loaded successfully');
});
