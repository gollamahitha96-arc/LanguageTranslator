
const translateBtn = document.getElementById("translateBtn");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");

const status = document.getElementById("status");

// Translation function
async function translateText() {

    const text = inputText.value.trim();

    const from = sourceLang.value;
    const to = targetLang.value;

    // Check empty input
    if (text === "") {
        status.textContent = "Please enter some text!";
        return;
    }

    // Check same languages
    if (from === to) {
        status.textContent = "Select two different languages.";
        return;
    }

    // MyMemory supports up to 500 bytes per request
    if (new TextEncoder().encode(text).length > 500) {
        status.textContent = "Please enter text within 500 bytes.";
        return;
    }

    try {

        status.textContent = "Translating...";

        translateBtn.disabled = true;

        const url =
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(from + "|" + to)}`;

        // Send request to API
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("API request failed");
        }

        // Get API response
        const data = await response.json();

        // Display translated text
        if (data.responseStatus !== 200 ||
            !data.responseData.translatedText) {
            throw new Error(data.responseDetails || "Translation failed");
        }

        outputText.value = data.responseData.translatedText;

        status.textContent = "Translation successful!";

    }
    catch (error) {

        status.textContent = "Error: " + error.message;

    }
    finally {
        translateBtn.disabled = false;
    }
}

// Translate button
translateBtn.addEventListener("click", translateText);


// Swap languages
document.getElementById("swapBtn").addEventListener("click", () => {

    const temp = sourceLang.value;

    sourceLang.value = targetLang.value;
    targetLang.value = temp;

    inputText.value = outputText.value;
    outputText.value = "";

    status.textContent = "";

});


// Copy translated text
document.getElementById("copyBtn").addEventListener("click", async () => {

    if (outputText.value.trim() === "") {
        status.textContent = "Nothing to copy!";
        return;
    }

    try {
        await navigator.clipboard.writeText(outputText.value);
        status.textContent = "Translation copied!";
    }
    catch (error) {
        status.textContent = "Unable to copy text.";
    }

});


// Text to speech
document.getElementById("speakBtn").addEventListener("click", () => {

    const text = outputText.value;

    if (text.trim() === "") {
        status.textContent = "No translated text to listen to!";
        return;
    }

    const speech = new SpeechSynthesisUtterance(text);

    const languageNames = {
        "en": "en-US",
        "te": "te-IN",
        "hi": "hi-IN",
        "ta": "ta-IN",
        "kn": "kn-IN",
        "ml": "ml-IN",
        "fr": "fr-FR",
        "es": "es-ES",
        "de": "de-DE",
        "ja": "ja-JP",
        "zh-CN": "zh-CN",
        "ar": "ar-SA"
    };

    speech.lang = languageNames[targetLang.value];

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);

});
