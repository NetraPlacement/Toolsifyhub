/**
 * Grammar Checker Tool
 * A simple and reliable grammar checking tool
 */

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const editor = document.getElementById('editor');
    const checkGrammarBtn = document.getElementById('checkGrammarBtn');
    const clearBtn = document.getElementById('clearBtn');
    const pasteBtn = document.getElementById('pasteBtn');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const printBtn = document.getElementById('printBtn');
    const uploadBtn = document.getElementById('uploadBtn');
    const fileInput = document.getElementById('fileInput');
    
    // Stats elements
    const wordCountEl = document.getElementById('wordCount');
    const charCountEl = document.getElementById('charCount');
    const scoreValueEl = document.getElementById('scoreValue');
    const criticalIssuesEl = document.getElementById('criticalIssues');
    const warningsEl = document.getElementById('warnings');
    const suggestionsEl = document.getElementById('suggestions');
    const readabilityScoreEl = document.getElementById('readabilityScore');
    const issuesListEl = document.getElementById('issuesList');
    const allIssuesCountEl = document.getElementById('allIssuesCount');
    const criticalTabCountEl = document.getElementById('criticalTabCount');
    const warningsTabCountEl = document.getElementById('warningsTabCount');
    const suggestionsTabCountEl = document.getElementById('suggestionsTabCount');
    
    // Tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    // State
    let issues = [];
    let currentFilter = 'all';
    
    // Initialize the editor
    function initEditor() {
        console.log('Initializing editor...');
        
        // Set up event listeners
        editor.addEventListener('input', updateCounts);
        
        // Set up keyboard shortcuts
        editor.addEventListener('keydown', function(e) {
            // Ctrl+Enter or Cmd+Enter to check grammar
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                checkGrammar();
            }
            // Ctrl+S or Cmd+S to save
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                downloadText();
            }
        });
        
        console.log('Editor initialized successfully');
    }
    
    // Initialize the application
    function init() {
        initEditor();
        setupEventListeners();
        updateCounts();
        
        // Focus the editor on page load
        editor.focus();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Button click handlers
        checkGrammarBtn.addEventListener('click', checkGrammar);
        clearBtn.addEventListener('click', clearText);
        pasteBtn.addEventListener('click', pasteText);
        copyBtn.addEventListener('click', copyToClipboard);
        downloadBtn.addEventListener('click', downloadText);
        printBtn.addEventListener('click', printText);
        uploadBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', handleFileUpload);
        
        // Tab click handlers
        tabButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.getAttribute('data-tab');
                setActiveTab(tab);
            });
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl+Shift+L to clear text
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'L') {
                e.preventDefault();
                clearText();
            }
            // Ctrl+Enter to check grammar
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                checkGrammar();
            }
        });
    }
    
    // Update word and character counts
    function updateCounts() {
        const text = editor.value;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const chars = text.length;
        
        if (wordCountEl) wordCountEl.textContent = words.toLocaleString();
        if (charCountEl) charCountEl.textContent = chars.toLocaleString();
        
        return { words, chars };
    }
    
    // Check grammar function (simulated - would connect to a real API in production)
    async function checkGrammar() {
        const text = editor.value.trim();
        
        if (!text) {
            showNotification('Please enter some text to check', 'warning');
            return;
        }
        
        if (!text) {
            showNotification('Please enter some text to check', 'warning');
            return;
        }
        
        // Show loading state
        checkGrammarBtn.disabled = true;
        checkGrammarBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';
        
        try {
            // In a real app, this would be an API call to a grammar checking service
            // For this example, we'll simulate a response with some sample issues
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API delay
            
            // Simulate grammar check results
            const result = simulateGrammarCheck(text);
            
            // Update UI with results
            updateResultsUI(result);
            
            // Show success message
            showNotification('Grammar check complete!', 'success');
            
        } catch (error) {
            console.error('Error checking grammar:', error);
            showNotification('Failed to check grammar. Please try again.', 'error');
        } finally {
            // Reset button state
            checkGrammarBtn.disabled = false;
            checkGrammarBtn.innerHTML = '<i class="fas fa-spell-check"></i> Check Grammar';
        }
    }
    
    // Enhanced grammar check with real rules
    function simulateGrammarCheck(text) {
        const words = text.split(/\s+/);
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const issues = [];
        
        // Common grammar patterns to check
        const grammarRules = [
            // Common spelling mistakes
            {
                pattern: /\b(recieve|recieved|reciever|recieving)\b/gi,
                message: 'Common misspelling of "receive"',
                suggestion: 'receive',
                type: 'critical',
                rule: 'SPELLING'
            },
            {
                pattern: /\b(seperate|seperated|seperation)\b/gi,
                message: 'Common misspelling of "separate"',
                suggestion: 'separate',
                type: 'critical',
                rule: 'SPELLING'
            },
            
            // Common grammar mistakes
            {
                pattern: /\b(should of|would of|could of|might of|must of)\b/gi,
                message: 'Use "have" instead of "of" after modal verbs',
                suggestion: (match) => match.replace(' of', ' have'),
                type: 'critical',
                rule: 'GRAMMAR'
            },
            {
                pattern: /\b(their|there|they're)\b.*\b(their|there|they're)\b/gi,
                message: 'Possible incorrect use of their/there/they\'re',
                type: 'warning',
                rule: 'HOMOPHONES'
            },
            
            // Style suggestions
            {
                pattern: /\b(a lot)\b/gi,
                message: 'Consider using a more formal alternative to "a lot"',
                suggestions: ['many', 'much', 'numerous', 'a great deal'],
                type: 'suggestion',
                rule: 'STYLE'
            },
            {
                pattern: /\b(very|really|so|pretty|quite)\s+\w+(ly)?\b/gi,
                message: 'Consider using a stronger word instead of "very/really/so"',
                type: 'suggestion',
                rule: 'STYLE'
            }
        ];
        
        // Check each grammar rule
        grammarRules.forEach(rule => {
            let match;
            while ((match = rule.pattern.exec(text)) !== null) {
                const matchedText = match[0];
                const offset = match.index;
                const length = matchedText.length;
                
                // Get context (words around the match)
                const contextStart = Math.max(0, offset - 30);
                const contextEnd = Math.min(text.length, offset + length + 30);
                const context = '...' + text.slice(contextStart, contextEnd) + '...';
                
                // Generate suggestions if not provided
                let suggestions = [];
                if (rule.suggestion) {
                    const replacement = typeof rule.suggestion === 'function' 
                        ? rule.suggestion(matchedText) 
                        : rule.suggestion;
                    suggestions = [{ text: replacement, type: 'correction' }];
                } else if (rule.suggestions) {
                    suggestions = rule.suggestions.map(text => ({ text, type: 'suggestion' }));
                }
                
                issues.push({
                    type: rule.type,
                    message: rule.message,
                    context: context,
                    suggestions: suggestions,
                    offset: offset,
                    length: length,
                    rule: rule.rule
                });
            }
        });
        
        // Check for passive voice
        const passiveVoiceRegex = /\b(am|is|are|was|were|be|been|being)\s+[a-z]+ed\b/gi;
        let passiveMatch;
        while ((passiveMatch = passiveVoiceRegex.exec(text)) !== null) {
            issues.push({
                type: 'suggestion',
                message: 'Consider using active voice instead of passive',
                context: '...' + text.slice(Math.max(0, passiveMatch.index - 30), 
                                          Math.min(text.length, passiveMatch.index + passiveMatch[0].length + 30)) + '...',
                offset: passiveMatch.index,
                length: passiveMatch[0].length,
                rule: 'STYLE'
            });
        }
        
        // Calculate readability score (Flesch-Kincaid grade level)
        const wordsCount = words.length;
        const syllablesCount = countSyllables(text);
        const sentenceCount = sentences.length;
        
        let readabilityScore = 0;
        if (wordsCount > 0 && sentenceCount > 0) {
            // Flesch-Kincaid Grade Level
            const avgWordsPerSentence = wordsCount / sentenceCount;
            const avgSyllablesPerWord = syllablesCount / wordsCount;
            readabilityScore = 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;
            readabilityScore = Math.round(readabilityScore * 10) / 10; // Round to 1 decimal
            readabilityScore = Math.max(1, Math.min(12, readabilityScore)); // Clamp between 1 and 12
        }
        
        // Calculate overall score (0-100)
        const criticalIssues = issues.filter(i => i.type === 'critical').length;
        const warningIssues = issues.filter(i => i.type === 'warning').length;
        const suggestionIssues = issues.filter(i => i.type === 'suggestion').length;
        
        // Weight the score based on issue severity
        const issuePenalty = Math.min(100, 
            (criticalIssues * 20) + 
            (warningIssues * 10) + 
            (suggestionIssues * 5)
        );
        
        // Base score on text length and complexity
        const baseScore = Math.min(100, 
            70 + // Base score
            Math.min(20, Math.log10(wordsCount + 1) * 5) + // Reward longer text
            Math.min(10, (12 - readabilityScore) * 0.8) // Reward simpler text
        );
        
        const score = Math.max(0, Math.min(100, baseScore - issuePenalty));
        
        return {
            score: Math.round(score),
            readability: readabilityScore,
            issues,
            wordCount: wordsCount,
            charCount: text.length,
            sentenceCount,
            stats: {
                critical: criticalIssues,
                warning: warningIssues,
                suggestion: suggestionIssues
            }
        };
    }
    
    // Count syllables in a word (approximation)
    function countSyllables(word) {
        word = word.toLowerCase();
        if (word.length <= 3) return 1;
        
        word = word.replace(/(?:[^laeiouy]|ed|[^laeiouy]e)$/, '');
        word = word.replace(/^y/, '');
        return (word.match(/[aeiouy]{1,2}/g) || []).length;
    }
    
    // Update the UI with grammar check results
    function updateResultsUI(result) {
        // Get issue counts from result stats if available, otherwise calculate them
        const criticalCount = result.stats?.critical || result.issues.filter(issue => issue.type === 'critical').length;
        const warningCount = result.stats?.warning || result.issues.filter(issue => issue.type === 'warning').length;
        const suggestionCount = result.stats?.suggestion || result.issues.filter(issue => issue.type === 'suggestion').length;
        
        // Update score with tooltip
        if (scoreValueEl) {
            scoreValueEl.textContent = result.score;
            scoreValueEl.setAttribute('title', getScoreDescription(result.score));
        }
        
        // Update readability score with level
        if (readabilityScoreEl) {
            const level = getReadabilityLevel(result.readability);
            const levelText = level ? ` (${level})` : '';
            readabilityScoreEl.textContent = result.readability ? `${result.readability.toFixed(1)}${levelText}` : '-';
            if (level) {
                readabilityScoreEl.setAttribute('title', getReadabilityDescription(level));
            }
        }
        
        // Update issue counts
        if (criticalIssuesEl) criticalIssuesEl.textContent = criticalCount;
        if (warningsEl) warningsEl.textContent = warningCount;
        if (suggestionsEl) suggestionsEl.textContent = suggestionCount;
        
        // Update tab counts and visibility
        if (allIssuesCountEl) allIssuesCountEl.textContent = result.issues.length;
        
        if (criticalTabCountEl) {
            criticalTabCountEl.textContent = criticalCount;
            criticalTabCountEl.parentElement.style.display = criticalCount > 0 ? 'flex' : 'none';
        }
        
        if (warningsTabCountEl) {
            warningsTabCountEl.textContent = warningCount;
            warningsTabCountEl.parentElement.style.display = warningCount > 0 ? 'flex' : 'none';
        }
        
        if (suggestionsTabCountEl) {
            suggestionsTabCountEl.textContent = suggestionCount;
            suggestionsTabCountEl.parentElement.style.display = suggestionCount > 0 ? 'flex' : 'none';
        }
        
        // Save issues for filtering
        issues = result.issues;
        
        // Show appropriate message if no issues found
        if (result.issues.length === 0) {
            issuesListEl.innerHTML = `
                <div class="no-issues">
                    <i class="fas fa-check-circle"></i>
                    <h3>No issues found!</h3>
                    <p>Your text looks good. No grammar, spelling, or style issues detected.</p>
                    <small>Keep up the good writing!</small>
                </div>`;
        } else {
            // Render issues
            renderIssues(currentFilter);
        }
        
        // Update score color based on value
        updateScoreColor(result.score);
        
        // Show the results section with smooth animation
        const resultsSection = document.querySelector('.results-section');
        resultsSection.style.display = 'block';
        setTimeout(() => {
            resultsSection.style.opacity = '1';
            resultsSection.style.transform = 'translateY(0)';
        }, 50);
    }
    
    // Get human-readable score description
    function getScoreDescription(score) {
        if (score >= 90) return 'Excellent! Your text is well-written with minimal issues.';
        if (score >= 75) return 'Good job! Your text is clear but could use some improvements.';
        if (score >= 60) return 'Fair. Your text has several issues that need attention.';
        if (score >= 40) return 'Needs work. Your text has multiple issues that affect readability.';
        return 'Poor. Your text needs significant revision for clarity and correctness.';
    }
    
    // Get readability level based on Flesch-Kincaid grade level
    function getReadabilityLevel(score) {
        if (!score) return '';
        if (score <= 6) return 'Easy';
        if (score <= 9) return 'Moderate';
        if (score <= 12) return 'Difficult';
        return 'Very Difficult';
    }
    
    // Get readability description
    function getReadabilityDescription(level) {
        const descriptions = {
            'Easy': 'Easy to read. Suitable for elementary school students.',
            'Moderate': 'Moderately easy to read. Suitable for middle school students.',
            'Difficult': 'Difficult to read. Suitable for high school students.',
            'Very Difficult': 'Very difficult to read. Best for college graduates.'
        };
        return descriptions[level] || '';
    }
    
    // Update score color based on value
    function updateScoreColor(score) {
        const scoreElement = document.querySelector('.score');
        scoreElement.style.background = getScoreColor(score);
    }
    
    // Get color based on score
    function getScoreColor(score) {
        if (score >= 80) return '#2ecc71'; // Green
        if (score >= 60) return '#f39c12'; // Orange
        return '#e74c3c'; // Red
    }
    
    // Render issues based on current filter
    function renderIssues(filter) {
        currentFilter = filter;
        
        // Filter issues
        let filteredIssues = [];
        if (filter === 'all') {
            filteredIssues = [...issues];
        } else {
            filteredIssues = issues.filter(issue => issue.type === filter);
        }
        
        // Clear current issues
        issuesListEl.innerHTML = '';
        
        // Show no issues message if none found
        if (filteredIssues.length === 0) {
            const noIssues = document.createElement('div');
            noIssues.className = 'no-issues';
            noIssues.innerHTML = `
                <i class="fas fa-check-circle"></i>
                <p>No ${filter === 'all' ? '' : filter + ' '}issues found</p>
                <small>Your text looks good in this category!</small>
            `;
            issuesListEl.appendChild(noIssues);
            return;
        }
        
        // Render each issue
        filteredIssues.forEach((issue, index) => {
            const issueEl = document.createElement('div');
            issueEl.className = `issue-item`;
            issueEl.dataset.index = index;
            
            // Format suggestions
            const suggestionsHtml = issue.suggestions && issue.suggestions.length > 0
                ? `
                    <div class="issue-suggestions">
                        ${issue.suggestions.map(suggestion => 
                            `<button class="suggestion-btn" data-suggestion="${suggestion.text}">
                                ${suggestion.text}
                                <i class="fas fa-arrow-right"></i>
                            </button>`
                        ).join('')}
                    </div>
                `
                : '';
            
            issueEl.innerHTML = `
                <div class="issue-header">
                    <span class="issue-type ${issue.type}">
                        <i class="fas fa-${getIssueIcon(issue.type)}"></i>
                        ${issue.type}
                    </span>
                    <small class="issue-rule">${issue.rule || ''}</small>
                </div>
                <div class="issue-message">${issue.message}</div>
                <div class="issue-context">${issue.context || ''}</div>
                ${suggestionsHtml}
            `;
            
            // Add click handler for suggestion buttons
            issueEl.querySelectorAll('.suggestion-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    applySuggestion(issue, btn.dataset.suggestion);
                });
            });
            
            issuesListEl.appendChild(issueEl);
        });
    }
    
    // Get icon for issue type
    function getIssueIcon(type) {
        switch (type) {
            case 'critical': return 'exclamation-circle';
            case 'warning': return 'exclamation-triangle';
            case 'suggestion': return 'lightbulb';
            default: return 'info-circle';
        }
    }
    
    // Apply a suggestion to the editor
    function applySuggestion(issue, suggestion) {
        const doc = editor.getDoc();
        const cursor = doc.getCursor();
        const line = doc.getLine(cursor.line);
        const pos = { line: cursor.line };
        
        // In a real app, we'd use the issue.offset and issue.length to replace the exact text
        // For this example, we'll just insert the suggestion at the cursor position
        doc.replaceRange(suggestion + ' ', cursor);
        
        // Show a notification
        showNotification('Suggestion applied', 'success');
    }
    
    // Set active tab
    function setActiveTab(tab) {
        // Update active state of tab buttons
        tabButtons.forEach(btn => {
            if (btn.getAttribute('data-tab') === tab) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Render issues for the selected tab
        renderIssues(tab);
    }
    
    // Clear the text editor
    function clearText() {
        if (editor.getValue().trim() === '') return;
        
        if (confirm('Are you sure you want to clear the text?')) {
            editor.setValue('');
            resetResults();
            showNotification('Text cleared', 'success');
        }
    }
    
    // Reset results UI
    function resetResults() {
        if (scoreValueEl) scoreValueEl.textContent = '-';
        if (criticalIssuesEl) criticalIssuesEl.textContent = '0';
        if (warningsEl) warningsEl.textContent = '0';
        if (suggestionsEl) suggestionsEl.textContent = '0';
        if (readabilityScoreEl) readabilityScoreEl.textContent = '-';
        
        if (allIssuesCountEl) allIssuesCountEl.textContent = '0';
        if (criticalTabCountEl) criticalTabCountEl.textContent = '0';
        if (warningsTabCountEl) warningsTabCountEl.textContent = '0';
        if (suggestionsTabCountEl) suggestionsTabCountEl.textContent = '0';
        
        if (issuesListEl) {
            issuesListEl.innerHTML = `
                <div class="no-issues">
                    <i class="fas fa-check-circle"></i>
                    <p>Your text looks good! No issues found.</p>
                    <small>Enter text and click "Check Grammar" to analyze your writing.</small>
                </div>`;
        }
    }
    // Handle paste text
    async function pasteText() {
        try {
            const text = await navigator.clipboard.readText();
            if (!text) {
                showNotification('No text found in clipboard', 'info');
                return;
            }
            
            // Get current cursor position
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            
            // Insert the text at cursor position
            editor.value = editor.value.substring(0, start) + text + editor.value.substring(end);
            
            // Move cursor to the end of the inserted text
            const newCursorPos = start + text.length;
            editor.setSelectionRange(newCursorPos, newCursorPos);
            
            // Update UI and focus the editor
            updateCounts();
            editor.focus();
            showNotification('Text pasted successfully', 'success');
            
        } catch (err) {
            console.error('Failed to paste text:', err);
            
            // Fallback: Show a prompt for manual pasting
            const manualText = prompt('Paste your text here:');
            if (manualText !== null) {
                const start = editor.selectionStart;
                const end = editor.selectionEnd;
                editor.value = editor.value.substring(0, start) + manualText + editor.value.substring(end);
                updateCounts();
                editor.focus();
            }
        }
    }
    
    // Copy text to clipboard
    async function copyToClipboard() {
        const text = editor.value;
        if (!text.trim()) {
            showNotification('No text to copy', 'warning');
            return;
        }
        
        try {
            await navigator.clipboard.writeText(text);
            showNotification('Text copied to clipboard', 'success');
        } catch (err) {
            console.error('Failed to copy text: ', err);
            
            // Fallback method for older browsers
            try {
                const textarea = document.createElement('textarea');
                textarea.value = text;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                showNotification('Text copied to clipboard', 'success');
            } catch (fallbackErr) {
                console.error('Fallback copy failed:', fallbackErr);
                showNotification('Failed to copy text to clipboard', 'error');
            }
        }
    }
    
    // Download text as a file
    function downloadText() {
        const text = editor.value;
        if (!text.trim()) {
            showNotification('No text to download', 'warning');
            return;
        }
        
        try {
            const blob = new Blob([text], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `grammar-check-${new Date().toISOString().slice(0, 10)}.txt`;
            
            // Trigger the download
            document.body.appendChild(a);
            a.click();
            
            // Clean up
            setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 0);
            
            showNotification('Download started', 'success');
            
        } catch (error) {
            console.error('Error downloading file:', error);
            showNotification('Failed to download file', 'error');
        }
    }
    
    // Print the text
    function printText() {
        const text = editor.value;
        if (!text.trim()) {
            showNotification('No text to print', 'warning');
            return;
        }
        
        // Create a new window for printing
        const printWindow = window.open('', '', 'width=800,height=600');
        if (!printWindow) {
            showNotification('Pop-up was blocked. Please allow pop-ups for this site.', 'error');
            return;
        }
        
        // Create the print content
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Grammar Checker - Print</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; padding: 20px; }
                    pre { white-space: pre-wrap; word-wrap: break-word; }
                    @media print {
                        body { padding: 0; }
                        .no-print { display: none; }
                    }
                </style>
            </head>
            <body>
                <h1>Grammar Check Results</h1>
                <div class="no-print">
                    <p>Printed on: ${new Date().toLocaleString()}</p>
                    <hr>
                    <div style="margin-bottom: 20px;">
                        <button onclick="window.print()" style="padding: 5px 15px; cursor: pointer; margin-right: 10px;">
                            Print
                        </button>
                        <button onclick="window.close()" style="padding: 5px 15px; cursor: pointer;">
                            Close
                        </button>
                    </div>
                </div>
                <pre>${text.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
                <div class="no-print" style="margin-top: 30px; font-size: 0.9em; color: #666;">
                    <p>Generated by <strong>ToolifyHub Grammar Checker</strong></p>
                    <p>Visit <a href="${window.location.origin}" target="_blank">${window.location.hostname}</a> for more tools</p>
                </div>
                <script>
                    window.onload = function() {
                        setTimeout(function() {
                            window.print();
                            window.onafterprint = function() {
                                window.close();
                            };
                        }, 300);
                    };
                </script>
            </body>
            </html>
        `);
        
        printWindow.document.close();
        printWindow.focus();
    }
    
    // Handle file upload
    function handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        // Check file size (max 2MB)
        const maxSize = 2 * 1024 * 1024; // 2MB
        if (file.size > maxSize) {
            showNotification('File is too large. Maximum size is 2MB.', 'error');
            return;
        }
        
        // Check file type
        if (!file.name.endsWith('.txt')) {
            showNotification('Please upload a .txt file', 'error');
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                const content = e.target.result;
                console.log('File content loaded:', content.substring(0, 100) + '...');
                
                // Set the content in the editor
                editor.value = content;
                
                // Update the UI
                updateCounts();
                showNotification('File loaded successfully', 'success');
                
                // Focus the editor
                editor.focus();
                
            } catch (error) {
                console.error('Error processing file:', error);
                showNotification('Error processing file. Please try with a different file.', 'error');
            }
        };
        
        reader.onerror = function() {
            console.error('Error reading file');
            showNotification('Error reading file. The file might be corrupted or in an unsupported format.', 'error');
        };
        
        try {
            // Read the file as text
            reader.readAsText(file);
        } catch (error) {
            console.error('Error reading file:', error);
            showNotification('Error reading file. Please try again.', 'error');
        }
        
        // Reset the file input
        event.target.value = '';
    }
    
    // Show a notification to the user
    function showNotification(message, type = 'info') {
        // Check if notification container exists, if not create it
        let container = document.querySelector('.notification-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'notification-container';
            document.body.appendChild(container);
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Add to container
        container.appendChild(notification);
        
        // Auto-remove after delay
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => {
                notification.remove();
                // Remove container if empty
                if (container && container.children.length === 0) {
                    container.remove();
                }
            }, 300);
        }, 3000);
    }
    
    // Initialize the application
    init();
});
