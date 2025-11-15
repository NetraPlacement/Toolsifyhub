document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const textInput = document.getElementById('textInput');
    const checkBtn = document.getElementById('checkBtn');
    const clearBtn = document.getElementById('clearBtn');
    const pasteBtn = document.getElementById('pasteBtn');
    const sampleBtn = document.getElementById('sampleBtn');
    const fileInput = document.getElementById('fileInput');
    const resultsSection = document.getElementById('resultsSection');
    
    // Result elements
    const readabilityScoreEl = document.getElementById('readabilityScore');
    const readabilityLevelEl = document.getElementById('readabilityLevel');
    const readingTimeEl = document.getElementById('readingTime');
    const gradeLevelEl = document.getElementById('gradeLevel');
    const charCountEl = document.getElementById('charCount');
    const wordCountEl = document.getElementById('wordCount');
    const sentenceCountEl = document.getElementById('sentenceCount');
    const fleschScoreEl = document.getElementById('fleschScore');
    const fleschDescEl = document.getElementById('fleschDesc');
    const kincaidScoreEl = document.getElementById('kincaidScore');
    const kincaidDescEl = document.getElementById('kincaidDesc');
    const fogScoreEl = document.getElementById('fogScore');
    const fogDescEl = document.getElementById('fogDesc');
    const smogScoreEl = document.getElementById('smogScore');
    const smogDescEl = document.getElementById('smogDesc');
    const suggestionsListEl = document.getElementById('suggestionsList');
    const keywordsContainerEl = document.getElementById('keywordsContainer');

    // Event Listeners
    checkBtn.addEventListener('click', checkReadability);
    clearBtn.addEventListener('click', clearText);
    pasteBtn.addEventListener('click', pasteText);
    sampleBtn.addEventListener('click', loadSampleText);
    fileInput.addEventListener('change', handleFileUpload);
    textInput.addEventListener('input', updateCounts);

    // Initialize
    updateCounts();

    // Main function to check readability
    function checkReadability() {
        const text = textInput.value.trim();
        
        if (!text) {
            showNotification('Please enter some text to analyze', 'error');
            return;
        }

        // Show loading state
        checkBtn.disabled = true;
        checkBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';

        // Process text (simulate API call with setTimeout)
        setTimeout(() => {
            try {
                const result = analyzeText(text);
                displayResults(result);
                resultsSection.style.display = 'block';
                setTimeout(() => {
                    resultsSection.scrollIntoView({ behavior: 'smooth' });
                }, 100);
            } catch (error) {
                console.error('Error analyzing text:', error);
                showNotification('An error occurred while analyzing the text', 'error');
            } finally {
                checkBtn.disabled = false;
                checkBtn.innerHTML = '<i class="fas fa-check"></i> Check Readability';
            }
        }, 800);
    }

    // Analyze text and calculate readability metrics
    function analyzeText(text) {
        // Basic text statistics
        const words = text.trim() ? text.trim().split(/\s+/) : [];
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const characters = text.replace(/\s+/g, '').length;
        const wordCount = words.length;
        const sentenceCount = sentences.length;
        const avgSentenceLength = wordCount / sentenceCount || 0;
        
        // Count syllables
        let syllableCount = 0;
        let complexWordCount = 0;
        
        words.forEach(word => {
            const syllables = countSyllables(word);
            syllableCount += syllables;
            if (syllables >= 3) complexWordCount++;
        });
        
        const avgSyllablesPerWord = syllableCount / wordCount || 0;
        const percentageComplexWords = (complexWordCount / wordCount) * 100 || 0;
        
        // Calculate readability scores
        const fleschScore = calculateFleschReadingEase(wordCount, sentenceCount, syllableCount);
        const kincaidGrade = calculateFleschKincaidGrade(wordCount, sentenceCount, syllableCount);
        const fogIndex = calculateGunningFog(wordCount, sentenceCount, complexWordCount);
        const smogIndex = calculateSMOG(complexWordCount, sentenceCount);
        
        // Calculate reading time (average reading speed: 200 words per minute)
        const readingTime = Math.ceil(wordCount / 200);
        
        // Generate suggestions
        const suggestions = generateSuggestions({
            fleschScore,
            kincaidGrade,
            fogIndex,
            avgSentenceLength,
            percentageComplexWords
        });
        
        // Extract keywords
        const keywords = extractKeywords(words);
        
        return {
            text,
            wordCount,
            charCount: characters,
            sentenceCount,
            readingTime,
            fleschScore,
            kincaidGrade,
            fogIndex,
            smogIndex,
            suggestions,
            keywords
        };
    }

    // Display results in the UI
    function displayResults(result) {
        // Update basic stats
        wordCountEl.textContent = result.wordCount.toLocaleString();
        charCountEl.textContent = result.charCount.toLocaleString();
        sentenceCountEl.textContent = result.sentenceCount.toLocaleString();
        readingTimeEl.textContent = `${result.readingTime} min${result.readingTime !== 1 ? 's' : ''}`;
        
        // Update readability scores
        const readabilityLevel = getReadabilityLevel(result.fleschScore);
        readabilityScoreEl.textContent = Math.round(result.fleschScore);
        readabilityLevelEl.textContent = readabilityLevel.text;
        readabilityLevelEl.className = `readability-level ${readabilityLevel.class}`;
        
        // Update grade level
        gradeLevelEl.textContent = result.kincaidGrade.toFixed(1);
        
        // Update metrics
        fleschScoreEl.textContent = Math.round(result.fleschScore);
        fleschDescEl.textContent = getFleschDescription(result.fleschScore);
        
        kincaidScoreEl.textContent = result.kincaidGrade.toFixed(1);
        kincaidDescEl.textContent = getGradeLevelDescription(result.kincaidGrade);
        
        fogScoreEl.textContent = result.fogIndex.toFixed(1);
        fogDescEl.textContent = getFogDescription(result.fogIndex);
        
        smogScoreEl.textContent = result.smogIndex.toFixed(1);
        smogDescEl.textContent = getSmogDescription(result.smogIndex);
        
        // Update suggestions
        updateSuggestions(result.suggestions);
        
        // Update keywords
        updateKeywords(result.keywords);
        
        // Show results section
        resultsSection.style.display = 'block';
    }

    // Update suggestions list
    function updateSuggestions(suggestions) {
        if (!suggestions.length) {
            suggestionsListEl.innerHTML = `
                <li class="no-suggestions">
                    <i class="fas fa-check-circle"></i>
                    <span>Great job! No major issues found. Your text is well-written and easy to read.</span>
                </li>`;
            return;
        }
        
        suggestionsListEl.innerHTML = suggestions
            .map(suggestion => `
                <li>
                    <i class="fas fa-${suggestion.icon}"></i>
                    <span>${suggestion.text}</span>
                </li>`)
            .join('');
    }

    // Update keywords display
    function updateKeywords(keywords) {
        if (!keywords.length) {
            keywordsContainerEl.innerHTML = '<p>No significant keywords found.</p>';
            return;
        }
        
        keywordsContainerEl.innerHTML = keywords
            .slice(0, 20) // Limit to top 20 keywords
            .map(keyword => `
                <span class="keyword-tag">
                    ${keyword.word}
                    <span class="score">${Math.round(keyword.score * 100)}</span>
                </span>`)
            .join('');
    }

    // Helper function to count syllables in a word
    function countSyllables(word) {
        if (!word) return 0;
        
        word = word.toLowerCase();
        if (word.length <= 3) return 1;
        
        // Remove final 'e' and 'es'/'ed' not preceded by a vowel
        word = word.replace(/(?:[^laeiouy]|ed|[^laeiouy]e)$/, '')
                   .replace(/^y/, '')
                   .replace(/[aeiouy]{1,2}/g, 'a');
        
        return (word.match(/[aeiouy]{1,2}/g) || []).length || 1;
    }

    // Calculate Flesch Reading Ease score
    function calculateFleschReadingEase(wordCount, sentenceCount, syllableCount) {
        if (wordCount === 0 || sentenceCount === 0) return 0;
        
        const avgWordsPerSentence = wordCount / sentenceCount;
        const avgSyllablesPerWord = syllableCount / wordCount;
        
        return Math.max(0, Math.min(100, 
            206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord)
        ));
    }

    // Calculate Flesch-Kincaid Grade Level
    function calculateFleschKincaidGrade(wordCount, sentenceCount, syllableCount) {
        if (wordCount === 0 || sentenceCount === 0) return 0;
        
        const avgWordsPerSentence = wordCount / sentenceCount;
        const avgSyllablesPerWord = syllableCount / wordCount;
        
        return Math.max(0, 
            (0.39 * avgWordsPerSentence) + (11.8 * avgSyllablesPerWord) - 15.59
        );
    }

    // Calculate Gunning Fog Index
    function calculateGunningFog(wordCount, sentenceCount, complexWordCount) {
        if (wordCount === 0 || sentenceCount === 0) return 0;
        
        const avgSentenceLength = wordCount / sentenceCount;
        const percentageComplexWords = (complexWordCount / wordCount) * 100;
        
        return 0.4 * (avgSentenceLength + percentageComplexWords);
    }

    // Calculate SMOG Index
    function calculateSMOG(complexWordCount, sentenceCount) {
        if (sentenceCount === 0) return 0;
        return 1.0430 * Math.sqrt(complexWordCount * (30 / sentenceCount)) + 3.1291;
    }

    // Generate suggestions based on analysis
    function generateSuggestions(metrics) {
        const suggestions = [];
        
        // Check sentence length
        if (metrics.avgSentenceLength > 20) {
            suggestions.push({
                text: 'Try to shorten some of your longer sentences. Aim for an average of 15-20 words per sentence.',
                icon: 'cut'
            });
        } else if (metrics.avgSentenceLength < 10) {
            suggestions.push({
                text: 'Some of your sentences are very short. Consider combining some to improve flow.',
                icon: 'link'
            });
        }
        
        // Check Flesch score
        if (metrics.fleschScore < 60) {
            suggestions.push({
                text: 'Your text may be difficult for some readers. Try using simpler words and shorter sentences.',
                icon: 'comment-alt'
            });
        }
        
        // Check complex words
        if (metrics.percentageComplexWords > 10) {
            suggestions.push({
                text: `Your text has a high percentage of complex words (${metrics.percentageComplexWords.toFixed(1)}%). Try to simplify where possible.`,
                icon: 'font'
            });
        }
        
        // Check FOG index
        if (metrics.fogIndex > 12) {
            suggestions.push({
                text: 'Your text may be too complex for a general audience. Consider simplifying the language.',
                icon: 'users'
            });
        }
        
        // If no specific issues, provide general tips
        if (suggestions.length === 0) {
            suggestions.push({
                text: 'Your text is well-balanced. Keep up the good work!',
                icon: 'thumbs-up'
            });
        }
        
        return suggestions;
    }

    // Extract keywords from text
    function extractKeywords(words) {
        // Common words to exclude
        const stopWords = new Set([
            'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when',
            'at', 'from', 'by', 'on', 'off', 'for', 'in', 'out', 'over', 'under',
            'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them',
            'this', 'that', 'these', 'those', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
            'have', 'has', 'had', 'do', 'does', 'did', 'can', 'could', 'shall', 'should',
            'will', 'would', 'may', 'might', 'must'
        ]);
        
        const wordFreq = {};
        const totalWords = words.length;
        
        // Count word frequencies
        words.forEach(word => {
            // Remove punctuation and convert to lowercase
            const cleanWord = word.toLowerCase().replace(/[^a-z0-9']/g, '');
            
            // Skip if word is a stop word or too short
            if (cleanWord.length < 3 || stopWords.has(cleanWord)) return;
            
            // Update frequency
            wordFreq[cleanWord] = (wordFreq[cleanWord] || 0) + 1;
        });
        
        // Convert to array and calculate scores
        return Object.entries(wordFreq)
            .map(([word, count]) => ({
                word,
                count,
                score: count / totalWords
            }))
            .sort((a, b) => b.score - a.score);
    }

    // Helper functions for readability descriptions
    function getReadabilityLevel(score) {
        if (score >= 90) return { text: 'Very Easy', class: 'very-easy' };
        if (score >= 80) return { text: 'Easy', class: 'easy' };
        if (score >= 70) return { text: 'Fairly Easy', class: 'fairly-easy' };
        if (score >= 60) return { text: 'Standard', class: 'standard' };
        if (score >= 50) return { text: 'Fairly Difficult', class: 'fairly-difficult' };
        if (score >= 30) return { text: 'Difficult', class: 'difficult' };
        return { text: 'Very Difficult', class: 'very-difficult' };
    }

    function getFleschDescription(score) {
        if (score >= 90) return 'Very easy to read. Easily understood by an average 11-year-old student.';
        if (score >= 80) return 'Easy to read. Conversational English for consumers.';
        if (score >= 70) return 'Fairly easy to read.';
        if (score >= 60) return 'Plain English. Easily understood by 13- to 15-year-old students.';
        if (score >= 50) return 'Fairly difficult to read.';
        if (score >= 30) return 'Difficult to read. Best understood by college graduates.';
        return 'Very difficult to read. Best understood by university graduates.';
    }

    function getGradeLevelDescription(grade) {
        const gradeLevels = [
            { max: 1, text: '1st Grade' },
            { max: 2, text: '2nd Grade' },
            { max: 3, text: '3rd Grade' },
            { max: 4, text: '4th Grade' },
            { max: 5, text: '5th Grade' },
            { max: 6, text: '6th Grade' },
            { max: 7, text: '7th Grade' },
            { max: 8, text: '8th Grade' },
            { max: 9, text: '9th Grade (High School Freshman)' },
            { max: 10, text: '10th Grade (High School Sophomore)' },
            { max: 11, text: '11th Grade (High School Junior)' },
            { max: 12, text: '12th Grade (High School Senior)' },
            { max: 16, text: 'College Graduate' },
            { max: Infinity, text: 'Graduate Level' }
        ];
        
        return gradeLevels.find(level => grade <= level.max)?.text || 'Graduate Level';
    }

    function getFogDescription(score) {
        if (score <= 6) return 'Very easy to read. Children\'s books.';
        if (score <= 8) return 'Easy to read. Popular novels.';
        if (score <= 10) return 'Plain English. Easy to read by 13-15 year old students.';
        if (score <= 12) return 'Fairly difficult.';
        if (score <= 15) return 'Difficult. May be hard to read for some.';
        return 'Very difficult. Best understood by college graduates.';
    }

    function getSmogDescription(score) {
        if (score <= 6) return '6th grade reading level.';
        if (score <= 8) return '8th grade reading level.';
        if (score <= 10) return '10th grade reading level.';
        if (score <= 12) return '12th grade (high school) reading level.';
        if (score <= 16) return 'College reading level.';
        return 'Graduate level reading.';
    }

    // Update character and word counts
    function updateCounts() {
        const text = textInput.value;
        const charCount = text.length;
        const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
        
        charCountEl.textContent = charCount.toLocaleString();
        wordCountEl.textContent = wordCount.toLocaleString();
    }

    // Clear the text input
    function clearText() {
        textInput.value = '';
        updateCounts();
        resultsSection.style.display = 'none';
        textInput.focus();
    }

    // Paste text from clipboard
    async function pasteText() {
        try {
            const text = await navigator.clipboard.readText();
            if (text) {
                textInput.value = text;
                updateCounts();
                showNotification('Text pasted from clipboard', 'success');
            }
        } catch (err) {
            console.error('Failed to read clipboard:', err);
            showNotification('Failed to access clipboard. Please paste manually.', 'error');
        }
    }

    // Load sample text
    function loadSampleText() {
        const sampleText = `The Readability Checker is a powerful tool that helps you analyze the readability of your text. 
By inputting your content, you can receive valuable insights about its complexity and get suggestions for improvement.
This sample text is designed to demonstrate how the tool works. As you can see, it provides various metrics such as reading time, grade level, and different readability scores.
Try it with your own text to see how readable it is!`;
        
        textInput.value = sampleText;
        updateCounts();
        showNotification('Sample text loaded', 'info');
    }

    // Handle file upload
    function handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        
        reader.onload = function(e) {
            textInput.value = e.target.result;
            updateCounts();
            showNotification('File uploaded successfully', 'success');
        };
        
        reader.onerror = function() {
            showNotification('Error reading file', 'error');
        };
        
        if (file.type === 'application/pdf') {
            // For PDF files, we'd need a PDF parser library in a real app
            showNotification('PDF content extraction is not supported in this demo. Please use a text file.', 'warning');
        } else {
            reader.readAsText(file);
        }
        
        // Reset the file input
        event.target.value = '';
    }

    // Show notification to user
    function showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 
                              type === 'success' ? 'fa-check-circle' : 
                              type === 'warning' ? 'fa-exclamation-triangle' : 
                              'fa-info-circle'}"></i>
            <span>${message}</span>
            <button class="close-btn">&times;</button>
        `;
        
        // Add to document
        document.body.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 300);
        }, 5000);
        
        // Close button functionality
        const closeBtn = notification.querySelector('.close-btn');
        closeBtn.addEventListener('click', () => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 300);
        });
    }
});
