document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('logFile');
    const fileLabel = document.getElementById('fileLabel');
    const apiKeyInput = document.getElementById('apiKey');
    const saveKeyCheckbox = document.getElementById('saveKey');

    // Load saved API key
    const savedKey = localStorage.getItem('openai_api_key');
    if (savedKey) {
        apiKeyInput.value = savedKey;
        saveKeyCheckbox.checked = true;
    }

    // Drag and Drop functionality
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });

    function highlight(e) {
        dropZone.classList.add('dragover');
    }

    function unhighlight(e) {
        dropZone.classList.remove('dragover');
    }

    dropZone.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        fileInput.files = files;
        updateFileLabel();
    }

    // Click to upload
    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', updateFileLabel);

    function updateFileLabel() {
        if (fileInput.files.length > 0) {
            fileLabel.textContent = fileInput.files[0].name;
            fileLabel.style.color = 'var(--text-main)';
            fileLabel.style.fontWeight = '500';
        } else {
            fileLabel.textContent = "Drag & drop or click to browse";
            fileLabel.style.color = 'var(--text-muted)';
            fileLabel.style.fontWeight = 'normal';
        }
    }

    // Handle Enter key
    document.addEventListener('keypress', function (event) {
        if (event.key === 'Enter') {
            uploadLog();
        }
    });

    // Add event listeners for buttons
    document.getElementById('analyzeBtn').addEventListener('click', uploadLog);
    document.getElementById('copyBtn').addEventListener('click', copyResults);
});

async function uploadLog() {
    const fileInput = document.getElementById("logFile");
    const file = fileInput.files[0];
    const apiKeyInput = document.getElementById("apiKey");
    const apiKey = apiKeyInput.value.trim();
    const saveKeyCheckbox = document.getElementById('saveKey');

    const analyzeBtn = document.getElementById("analyzeBtn");
    const loading = document.getElementById("loading");
    const resultsSection = document.getElementById("resultsSection");
    const resultDiv = document.getElementById("result");

    // UI Feedback
    if (!apiKey) {
        shakeInput(apiKeyInput);
        return; // Don't proceed
    }

    // Save or Clear API Key based on checkbox
    if (saveKeyCheckbox.checked) {
        localStorage.setItem('openai_api_key', apiKey);
    } else {
        localStorage.removeItem('openai_api_key');
    }

    if (!file) {
        const dropZone = document.getElementById('dropZone');
        shakeInput(dropZone);
        return;
    }

    // Reset UI
    resultDiv.textContent = "";
    resultsSection.style.display = "none";
    analyzeBtn.disabled = true;
    loading.classList.add("active");

    const originalBtnContent = analyzeBtn.innerHTML;
    analyzeBtn.innerHTML = `<span>Analyzing...</span>
    <svg class="animate-spin" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
    </svg>`;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("openai_api_key", apiKey);

    try {
        const response = await fetch("/analyze", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            typeWriterEffect(resultDiv, data.analysis);
            resultsSection.style.display = "block";
        } else {
            showError(resultDiv, data.error || "Unknown error occurred");
            resultsSection.style.display = "block";
        }
    } catch (error) {
        showError(resultDiv, error.message);
        resultsSection.style.display = "block";
    } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = originalBtnContent;
        loading.classList.remove("active");
    }
}

function shakeInput(element) {
    element.style.animation = 'none';
    element.offsetHeight; // trigger reflow
    element.style.animation = 'shake 0.5s';

    // Add shake keyframes dynamically if not present
    if (!document.getElementById('shake-style')) {
        const style = document.createElement('style');
        style.id = 'shake-style';
        style.innerHTML = `
            @keyframes shake {
                0% { transform: translateX(0); }
                25% { transform: translateX(-5px); border-color: var(--error-text); }
                50% { transform: translateX(5px); }
                75% { transform: translateX(-5px); }
                100% { transform: translateX(0); }
            }
        `;
        document.head.appendChild(style);
    }
}

function showError(element, message) {
    element.textContent = "Error: " + message;
    element.className = "error";
}

function typeWriterEffect(element, text) {
    element.textContent = text;
    element.classList.remove("error");
    // Simple direct assignment for now as it's cleaner for large text
    // Animation can be added if requested
}

async function copyResults() {
    const text = document.getElementById('result').textContent;
    await navigator.clipboard.writeText(text);

    const btn = document.getElementById('copyBtn');
    const originalText = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => {
        btn.textContent = originalText;
    }, 2000);
}
