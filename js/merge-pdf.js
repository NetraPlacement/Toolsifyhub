// PDF Merger Logic
class PDFMerger {
    constructor() {
        this.pdfFiles = [];
        this.mergedPdfBlob = null; // Store the merged PDF blob
        this.initializeElements();
        this.initializeEventListeners();
        this.initializeDragAndDrop();
        this.initializeSortable();
    }

    initializeElements() {
        // Main elements
        this.dropArea = document.getElementById('dropArea');
        this.fileInput = document.getElementById('fileInput');
        this.pdfList = document.getElementById('pdfList');
        this.pdfListContainer = document.getElementById('pdfListContainer');
        this.mergeBtn = document.getElementById('mergeBtn');
        this.addMoreBtn = document.getElementById('addMoreBtn');
        this.rearrangeBtn = document.getElementById('rearrangeBtn');
        this.resultContainer = document.getElementById('resultContainer');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.newMergeBtn = document.getElementById('newMergeBtn');
        this.fileCount = document.getElementById('fileCount');
        this.resultFileName = document.getElementById('resultFileName');
        this.resultFileSize = document.getElementById('resultFileSize');
        this.loadingContainer = document.getElementById('loadingContainer');
        this.progressBar = document.querySelector('.progress-bar');

        // Initialize tooltips
        this.initializeTooltips();
    }

    initializeEventListeners() {
        // File input change
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e.target.files));
        
        // Add more files
        this.addMoreBtn.addEventListener('click', () => this.fileInput.click());
        
        // Merge button
        this.mergeBtn.addEventListener('click', () => this.mergePDFs());
        
        // New merge
        this.newMergeBtn.addEventListener('click', () => this.resetMerger());
        
        // Rearrange toggle
        this.rearrangeBtn.addEventListener('click', () => this.toggleRearrange());
        
        // FAQ accordion
        this.initializeFAQAccordion();
    }

    initializeDragAndDrop() {
        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            this.dropArea.addEventListener(eventName, this.preventDefaults, false);
            document.body.addEventListener(eventName, this.preventDefaults, false);
        });

        // Highlight drop area when item is dragged over it
        ['dragenter', 'dragover'].forEach(eventName => {
            this.dropArea.addEventListener(eventName, () => this.highlight(), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            this.dropArea.addEventListener(eventName, () => this.unhighlight(), false);
        });

        // Handle dropped files
        this.dropArea.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            this.handleFileSelect(files);
        }, false);
    }

    initializeSortable() {
        this.sortable = new Sortable(this.pdfList, {
            animation: 150,
            handle: '.drag-handle',
            ghostClass: 'dragging',
            onStart: () => {
                this.pdfList.classList.add('dragging-active');
            },
            onEnd: () => {
                this.pdfList.classList.remove('dragging-active');
                this.updateFileOrder();
            }
        });
    }

    initializeTooltips() {
        // Initialize tooltips using Tippy.js or similar library
        // This is a placeholder for tooltip initialization
        if (typeof tippy !== 'undefined') {
            tippy('[data-tippy-content]');
        }
    }

    initializeFAQAccordion() {
        const faqItems = document.querySelectorAll('.faq-item');
        
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            question.addEventListener('click', () => {
                item.classList.toggle('active');
            });
        });
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    highlight() {
        this.dropArea.classList.add('drag-over');
    }

    unhighlight() {
        this.dropArea.classList.remove('drag-over');
    }

    handleFileSelect(files) {
        const validFiles = Array.from(files).filter(file => {
            // Check file type
            if (file.type !== 'application/pdf') {
                this.showError('Only PDF files are allowed');
                return false;
            }
            
            // Check file size (max 50MB)
            if (file.size > 50 * 1024 * 1024) {
                this.showError('File size should be less than 50MB');
                return false;
            }
            
            // Check if file already exists
            if (this.pdfFiles.some(pdf => pdf.name === file.name && pdf.size === file.size)) {
                this.showError(`File "${file.name}" is already added`);
                return false;
            }
            
            return true;
        });

        if (validFiles.length > 0) {
            this.addFiles(validFiles);
        }
    }

    addFiles(files) {
        files.forEach(file => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                const pdfFile = {
                    id: Date.now() + Math.random().toString(36).substr(2, 9),
                    name: file.name,
                    size: this.formatFileSize(file.size),
                    file: file,
                    data: e.target.result
                };
                
                this.pdfFiles.push(pdfFile);
                this.updateUI();
            };
            
            reader.readAsDataURL(file);
        });
    }

    updateUI() {
        // Show PDF list if not empty
        if (this.pdfFiles.length > 0) {
            this.pdfListContainer.style.display = 'block';
            this.dropArea.style.display = 'none';
            this.renderPDFList();
        } else {
            this.pdfListContainer.style.display = 'none';
            this.dropArea.style.display = 'block';
        }
        
        // Update file count
        this.fileCount.textContent = this.pdfFiles.length;
        
        // Enable/disable merge button
        this.mergeBtn.disabled = this.pdfFiles.length < 2;
    }

    renderPDFList() {
        this.pdfList.innerHTML = '';
        
        this.pdfFiles.forEach((pdf, index) => {
            const pdfItem = document.createElement('div');
            pdfItem.className = 'pdf-item';
            pdfItem.setAttribute('data-id', pdf.id);
            
            pdfItem.innerHTML = `
                <div class="drag-handle">
                    <i class="fas fa-grip-vertical"></i>
                </div>
                <div class="pdf-icon">
                    <i class="fas fa-file-pdf"></i>
                </div>
                <div class="pdf-info">
                    <h4 title="${pdf.name}">${pdf.name}</h4>
                    <div class="pdf-meta">
                        <span>${pdf.size}</span>
                        <span>Page 1 of 1</span>
                    </div>
                </div>
                <div class="pdf-actions">
                    <button class="btn-icon" data-action="preview" data-id="${pdf.id}" title="Preview">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon delete" data-action="remove" data-id="${pdf.id}" title="Remove">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            this.pdfList.appendChild(pdfItem);
        });
        
        // Add event listeners to action buttons
        this.addActionListeners();
    }

    addActionListeners() {
        // Remove button
        document.querySelectorAll('[data-action="remove"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                this.removePDF(id);
            });
        });
        
        // Preview button
        document.querySelectorAll('[data-action="preview"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                this.previewPDF(id);
            });
        });
    }

    removePDF(id) {
        this.pdfFiles = this.pdfFiles.filter(pdf => pdf.id !== id);
        this.updateUI();
    }

    previewPDF(id) {
        const pdf = this.pdfFiles.find(pdf => pdf.id === id);
        if (pdf) {
            // In a real implementation, you would open a modal with the PDF viewer
            window.open(URL.createObjectURL(pdf.file), '_blank');
        }
    }

    updateFileOrder() {
        const newOrder = Array.from(this.pdfList.children).map(item => 
            item.getAttribute('data-id')
        );
        
        this.pdfFiles.sort((a, b) => {
            return newOrder.indexOf(a.id) - newOrder.indexOf(b.id);
        });
    }

    toggleRearrange() {
        this.pdfList.classList.toggle('rearrange-mode');
        const isRearranging = this.pdfList.classList.contains('rearrange-mode');
        
        if (isRearranging) {
            this.rearrangeBtn.innerHTML = '<i class="fas fa-check"></i> Done Rearranging';
            this.rearrangeBtn.classList.add('rearrange-active');
        } else {
            this.rearrangeBtn.innerHTML = '<i class="fas fa-arrows-alt"></i> Rearrange';
            this.rearrangeBtn.classList.remove('rearrange-active');
        }
        
        // Toggle drag handles visibility
        document.querySelectorAll('.drag-handle').forEach(handle => {
            handle.style.display = isRearranging ? 'block' : 'none';
        });
    }

    async mergePDFs() {
        if (this.pdfFiles.length < 2) {
            this.showError('Please select at least 2 PDFs to merge');
            return;
        }
        
        try {
            // Show loading overlay
            this.showLoading(true);
            
            // Small delay to show loading animation
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Merge the PDFs
            const mergedPdfBytes = await this.mergePDFDocuments();
            
            // Store the merged PDF for download
            this.mergedPdfBlob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
            
            // Hide loading and show result
            this.showLoading(false);
            
            // Small delay for smooth transition
            await new Promise(resolve => setTimeout(resolve, 300));
            
            // Show result section
            this.showResult();
            
        } catch (error) {
            console.error('Error merging PDFs:', error);
            this.showLoading(false);
            this.showError(error.message || 'An error occurred while merging the PDFs. Please try again.');
        } finally {
            // Reset merge button state
            this.mergeBtn.disabled = false;
            this.mergeBtn.innerHTML = '<i class="fas fa-object-group"></i> Merge PDFs';
        }
    }
    
    async mergePDFDocuments() {
        // Load the PDF-Lib library
        const { PDFDocument } = PDFLib;
        
        // Create a new PDF document
        const mergedPdf = await PDFDocument.create();
        
        // Process each PDF file
        for (const pdfFile of this.pdfFiles) {
            try {
                // Convert base64 to Uint8Array
                const base64Data = pdfFile.data.split(',')[1];
                const pdfBytes = this.base64ToUint8Array(base64Data);
                
                // Load the PDF document
                const pdfDoc = await PDFDocument.load(pdfBytes);
                
                // Get all pages
                const pages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
                
                // Add all pages to the merged PDF
                pages.forEach(page => {
                    mergedPdf.addPage(page);
                });
                
            } catch (error) {
                console.error(`Error processing ${pdfFile.name}:`, error);
                throw new Error(`Failed to process ${pdfFile.name}. The file may be corrupted or password protected.`);
            }
        }
        
        // Save the merged PDF
        return await mergedPdf.save();
    }
    
    base64ToUint8Array(base64) {
        const binaryString = atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes;
    }

    simulateMerge() {
        return new Promise((resolve) => {
            // Simulate API call delay
            setTimeout(() => {
                resolve();
            }, 2000);
        });
    }

    showResult() {
        // Calculate total size
        const totalSize = this.pdfFiles.reduce((sum, pdf) => {
            return sum + pdf.file.size;
        }, 0);
        
        // Generate result file name
        const fileName = 'merged_document_' + new Date().toISOString().split('T')[0] + '.pdf';
        
        // Update result UI
        this.resultFileName.textContent = fileName;
        this.resultFileSize.textContent = this.formatFileSize(totalSize);
        
        // Set up download button
        this.downloadBtn.onclick = (e) => {
            e.preventDefault();
            this.downloadMergedPDF();
        };
        
        // Show result container
        this.pdfListContainer.style.display = 'none';
        this.resultContainer.style.display = 'block';
        
        // Scroll to result
        this.resultContainer.scrollIntoView({ behavior: 'smooth' });
    }

    async downloadMergedPDF() {
        if (!this.mergedPdfBlob) {
            this.showError('No merged PDF available. Please merge PDFs first.');
            return;
        }

        try {
            // Show loading state
            this.showLoading(true, 'Preparing download...');
            
            // Small delay to show loading state
            await new Promise(resolve => setTimeout(resolve, 300));
            
            // Create a download link and trigger it
            const url = URL.createObjectURL(this.mergedPdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = this.resultFileName.textContent || 'merged_document.pdf';
            document.body.appendChild(a);
            a.click();
            
            // Small delay before hiding loading
            setTimeout(() => {
                // Clean up
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
                this.showLoading(false);
            }, 500);
            
        } catch (error) {
            console.error('Error downloading PDF:', error);
            this.showLoading(false);
            this.showError('Failed to download the PDF. Please try again.');
        }
    }

    resetMerger() {
        // Reset file input
        this.fileInput.value = '';
        
        // Clear PDF files array and UI
        this.pdfFiles = [];
        this.pdfList.innerHTML = '';
        this.pdfListContainer.style.display = 'none';
        this.resultContainer.style.display = 'none';
        
        // Reset file count
        this.fileCount.textContent = '0';
        
        // Reset merge button
        this.mergeBtn.disabled = true;
        this.mergeBtn.innerHTML = '<i class="fas fa-object-group"></i> Merge PDFs';
        
        // Reset reorder button if active
        if (this.rearrangeBtn.classList.contains('active')) {
            this.toggleRearrange();
        }
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    showLoading(show, message = 'Merging PDFs...') {
        if (show) {
            // Update loading message if provided
            const loadingTitle = this.loadingContainer.querySelector('h3');
            if (loadingTitle) {
                loadingTitle.textContent = message;
            }
            
            // Show loading container
            this.loadingContainer.classList.add('visible');
            
            // Reset progress bar animation
            if (this.progressBar) {
                this.progressBar.style.animation = 'none';
                // Trigger reflow
                void this.progressBar.offsetWidth;
                this.progressBar.style.animation = 'progress 2s ease-in-out infinite';
            }
            
            // Disable all buttons
            this.mergeBtn.disabled = true;
            this.downloadBtn.disabled = true;
            this.newMergeBtn.disabled = true;
            
        } else {
            // Hide loading container
            this.loadingContainer.classList.remove('visible');
            
            // Re-enable buttons
            this.mergeBtn.disabled = false;
            this.downloadBtn.disabled = false;
            this.newMergeBtn.disabled = false;
        }
    }

    showError(message) {
        // Create error message element if it doesn't exist
        let errorElement = document.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            document.querySelector('.tool-container').prepend(errorElement);
        }
        
        // Set error message
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        // Hide after 5 seconds
        setTimeout(() => {
            errorElement.style.opacity = '0';
            setTimeout(() => {
                errorElement.style.display = 'none';
                errorElement.style.opacity = '1';
            }, 300);
        }, 5000);
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Initialize the PDF Merger when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Load SortableJS if not already loaded
    if (typeof Sortable === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/sortablejs@1.14.0/Sortable.min.js';
        script.onload = () => new PDFMerger();
        document.head.appendChild(script);
    } else {
        new PDFMerger();
    }
});
