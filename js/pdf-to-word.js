// PDF to Word Converter
class PDFToWordConverter {
    constructor() {
        // Initialize elements
        this.dropArea = document.getElementById('dropArea');
        this.fileInput = document.getElementById('fileInput');
        this.convertBtn = document.getElementById('convertBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.newConversionBtn = document.getElementById('newConversionBtn');
        this.resultContainer = document.getElementById('resultContainer');
        this.resultFileName = document.getElementById('resultFileName');
        this.resultFileSize = document.getElementById('resultFileSize');
        this.loadingContainer = document.getElementById('loadingContainer');
        this.progressBar = document.getElementById('progressBar');
        this.conversionProgress = document.getElementById('conversionProgress');
        
        // Conversion options
        this.preserveFormatting = document.getElementById('preserveFormatting');
        this.extractImages = document.getElementById('extractImages');
        this.recognizeText = document.getElementById('recognizeText');
        this.outputFormat = document.getElementById('outputFormat');
        
        // State
        this.selectedFile = null;
        this.convertedBlob = null;
        
        // Initialize event listeners
        this.initializeEventListeners();
        
        // Set up PDF.js worker
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.worker.min.js';
        
        // Initialize docx.js
        this.initializeDocxJS();
    }
    
    async initializeDocxJS() {
        // Load docx.js if not already loaded
        if (typeof docx === 'undefined') {
            await this.loadScript('https://cdn.jsdelivr.net/npm/docx@7.1.0/build/index.min.js');
        }
    }
    
    loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
    
    initializeEventListeners() {
        // File input change
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e.target.files[0]));
        
        // Drag and drop
        this.dropArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.dropArea.classList.add('highlight');
        });
        
        this.dropArea.addEventListener('dragleave', () => {
            this.dropArea.classList.remove('highlight');
        });
        
        this.dropArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.dropArea.classList.remove('highlight');
            
            if (e.dataTransfer.files.length) {
                this.handleFileSelect(e.dataTransfer.files[0]);
            }
        });
        
        // Click on drop area to open file dialog
        this.dropArea.addEventListener('click', () => {
            this.fileInput.click();
        });
        
        // Convert button
        this.convertBtn.addEventListener('click', () => this.convertToWord());
        
        // Download button
        this.downloadBtn.addEventListener('click', () => this.downloadFile());
        
        // New conversion button
        this.newConversionBtn.addEventListener('click', () => this.resetConverter());
    }
    
    handleFileSelect(file) {
        // Check if file is a PDF
        if (file && file.type === 'application/pdf') {
            this.selectedFile = file;
            this.updateUIForFileSelected(file);
        } else {
            this.showError('Please select a valid PDF file.');
        }
    }
    
    updateUIForFileSelected(file) {
        // Update file info
        const fileName = file.name.length > 30 
            ? file.name.substring(0, 15) + '...' + file.name.substring(file.name.length - 12) 
            : file.name;
            
        document.querySelector('.drop-content h3').textContent = fileName;
        document.querySelector('.drop-content p').textContent = this.formatFileSize(file.size);
        
        // Show conversion options and enable convert button
        document.getElementById('conversionOptions').style.display = 'block';
        this.convertBtn.disabled = false;
    }
    
    async convertToWord() {
        if (!this.selectedFile) {
            this.showError('Please select a PDF file first.');
            return;
        }
        
        try {
            // Show loading overlay
            this.showLoading(true);
            
            // Read the PDF file
            const arrayBuffer = await this.readFileAsArrayBuffer(this.selectedFile);
            
            // Load the PDF document
            const loadingTask = pdfjsLib.getDocument({ 
                data: arrayBuffer,
                cMapUrl: 'https://unpkg.com/pdfjs-dist@2.11.338/cmaps/',
                cMapPacked: true
            });
            
            const pdfDocument = await loadingTask.promise;
            
            // Get total number of pages for progress tracking
            const totalPages = pdfDocument.numPages;
            let docxParagraphs = [];
            
            // Extract text from each page with better formatting
            for (let i = 1; i <= totalPages; i++) {
                // Update progress
                const progress = Math.round((i / totalPages) * 100);
                this.updateProgress(progress, `Processing page ${i} of ${totalPages}...`);
                
                // Get the page
                const page = await pdfDocument.getPage(i);
                
                // Get text content with text items and their positions
                const textContent = await page.getTextContent({
                    normalizeWhitespace: true,
                    disableCombineTextItems: false
                });
                
                // Process text items to group by lines and preserve formatting
                const viewport = page.getViewport({ scale: 1.0 });
                const textItems = textContent.items;
                
                // Group text items by their y-position (line by line)
                const lines = [];
                let currentLine = [];
                let lastY = null;
                
                // First pass: group text items by their y-position
                for (const item of textItems) {
                    const y = item.transform[5];
                    
                    if (lastY === null) {
                        lastY = y;
                    }
                    
                    // If y-position changes significantly, start a new line
                    if (Math.abs(y - lastY) > 2) {
                        if (currentLine.length > 0) {
                            lines.push({
                                y: lastY,
                                items: [...currentLine]
                            });
                            currentLine = [];
                        }
                        lastY = y;
                    }
                    
                    currentLine.push(item);
                }
                
                // Add the last line
                if (currentLine.length > 0) {
                    lines.push({
                        y: lastY,
                        items: currentLine
                    });
                }
                
                // Sort lines by y-position (top to bottom)
                lines.sort((a, b) => b.y - a.y);
                
                // Process each line
                for (const line of lines) {
                    // Sort items by x-position (left to right)
                    line.items.sort((a, b) => a.transform[4] - b.transform[4]);
                    
                    // Combine text items in the line
                    let lineText = line.items.map(item => item.str).join(' ').trim();
                    
                    // Skip empty lines
                    if (!lineText) continue;
                    
                    // Add paragraph for this line
                    docxParagraphs.push(
                        new docx.Paragraph({
                            children: [
                                new docx.TextRun({
                                    text: lineText,
                                    size: 24, // 12pt
                                    font: 'Arial'
                                })
                            ],
                            spacing: {
                                after: 100, // Half line spacing
                                line: 276 // 1.15 line spacing
                            }
                        })
                    );
                }
                
                // Add page break if not the last page
                if (i < totalPages) {
                    docxParagraphs.push(
                        new docx.Paragraph({
                            children: [
                                new docx.TextRun({
                                    text: '',
                                    break: 1 // Page break
                                })
                            ]
                        })
                    );
                }
                
                // Small delay to prevent UI freezing
                await new Promise(resolve => setTimeout(resolve, 30));
            }
            
            // Create the Word document
            this.updateProgress(95, 'Generating Word document...');
            
            // Create the document with the processed paragraphs
            const doc = new docx.Document({
                sections: [{
                    properties: {},
                    children: docxParagraphs
                }],
                styles: {
                    paragraphStyles: [{
                        id: 'Normal',
                        name: 'Normal',
                        run: {
                            size: 24, // 12pt
                            font: 'Arial'
                        },
                        paragraph: {
                            spacing: {
                                after: 100, // Half line
                                line: 276 // 1.15 line spacing
                            }
                        }
                    }]
                }
            });
            
            // Generate the document as a blob
            this.convertedBlob = await docx.Packer.toBlob(doc);
            
            // Update UI with result
            this.showResult();
            
        } catch (error) {
            console.error('Error converting PDF to Word:', error);
            this.showError('An error occurred while converting the PDF. Please try again.');
        } finally {
            this.showLoading(false);
        }
    }
    
    // Helper method to determine if text looks like a heading
    isHeading(text, y, items) {
        // Check if text is in all caps and relatively short
        const isAllCaps = text === text.toUpperCase() && text.split(' ').length < 5;
        
        // Check if the text is centered
        const firstItem = items[0];
        const lastItem = items[items.length - 1];
        const lineWidth = lastItem.transform[4] + lastItem.width - firstItem.transform[4];
        const isCentered = Math.abs((firstItem.transform[4] + (lineWidth / 2)) - 300) < 50; // Assuming page width ~600
        
        return isAllCaps || isCentered;
    }
    
    // Helper method to determine if text looks like a section header
    isSectionHeader(text, y, items) {
        // Check if text is in all caps, relatively short, and has some spacing around it
        const isAllCaps = text === text.toUpperCase() && text.split(' ').length < 8;
        const hasSpacing = items.length > 0 && items[0].transform[5] < y - 15; // Has space above
        
        return isAllCaps && hasSpacing;
    }
    
    downloadFile() {
        if (!this.convertedBlob) return;
        
        const url = URL.createObjectURL(this.convertedBlob);
        const a = document.createElement('a');
        a.href = url;
        
        // Set the filename for the download
        const fileName = this.selectedFile.name.replace(/\.pdf$/i, '') + '.docx';
        a.download = fileName;
        
        // Trigger the download
        document.body.appendChild(a);
        a.click();
        
        // Clean up
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);
    }
    
    resetConverter() {
        // Reset file input
        this.fileInput.value = '';
        this.selectedFile = null;
        this.convertedBlob = null;
        
        // Reset UI
        document.querySelector('.drop-content h3').textContent = 'Drop PDF file here';
        document.querySelector('.drop-content p').textContent = 'or';
        document.getElementById('conversionOptions').style.display = 'none';
        this.convertBtn.disabled = true;
        this.resultContainer.style.display = 'none';
    }
    
    showLoading(show) {
        this.loadingContainer.style.display = show ? 'flex' : 'none';
    }
    
    updateProgress(percent, message) {
        if (this.progressBar) {
            this.progressBar.style.width = `${percent}%`;
        }
        
        if (this.conversionProgress) {
            this.conversionProgress.textContent = message || `Processing... ${percent}%`;
        }
    }
    
    showResult() {
        // Update result container with file info
        const fileName = this.selectedFile.name.replace(/\.pdf$/i, '') + '.docx';
        this.resultFileName.textContent = fileName;
        this.resultFileSize.textContent = this.formatFileSize(this.convertedBlob.size);
        
        // Show result container
        this.resultContainer.style.display = 'block';
        
        // Scroll to result
        setTimeout(() => {
            this.resultContainer.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }
    
    showError(message) {
        // In a real app, you would show a nice error message to the user
        alert(message);
        this.showLoading(false);
    }
    
    // Helper methods
    readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Initialize the converter when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PDFToWordConverter();
});
