import { getModelLabel, getReasoningEffort, configureReasoningSelect } from '../models.js';
import { downloadSummary, copyChatContext, downloadChatContext, hasChatContext, logExport } from '../summary_export.js';
import { loadSummaryRecord, saveSummaryRecord } from '../summary_store.js';

document.addEventListener('DOMContentLoaded', async function () {
  const defaultModel = 'gpt-4o-mini';
  let lastMessage = null;
  let summaryInfo = { title: 'Page summary', url: '', model: 'unknown', reasoning: 'unknown' };
  let exportReady = false;
  let exporting = false;
  let working = false;

  const query = new URLSearchParams(window.location.search);
  const shouldAutoSummarize = query.get('autoSummarize') === '1';

  const target = document.getElementById('summary');
  const modelDropdown = document.getElementById('model');
  const reasoningDropdown = document.getElementById('reasoning');
  const instructions = document.getElementById('instructions');
  const profileContainer = document.getElementById('profileContainer');
  const pinToTopToggle = document.getElementById('pinToTop');

  //----------------------------------------------------------------------------
  // Mobile device detection
  //----------------------------------------------------------------------------
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
  const isMobileUserAgent = /Mobi|Android/i.test(navigator.userAgent);
  const isSmallScreen = screen.width < 768;
  const isMobile = isTouchDevice && (isMobileUserAgent || isSmallScreen);

  //----------------------------------------------------------------------------
  // Tab ID
  //----------------------------------------------------------------------------
  let tabId;
  let canSummarize = true;

  if (query.has('tabId')) {
    tabId = parseInt(query.get('tabId'), 10);
  } else {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    tabId = tabs[0].id;
  }
  if (Number.isNaN(tabId)) {
    canSummarize = false;
  }

  // Assigns the tabId to the new window link, so that when you open the popup
  // in a new window, the new window will have the same tabId.
  document.getElementById('newWindow').addEventListener('click', async () => {
    const url = 'src/pages/popup.html?tabId=' + tabId;
    try {
      const baseTab = await chrome.tabs.get(tabId);
      chrome.tabs.create({ url, index: baseTab.index + 1 });
    } catch (error) {
      chrome.tabs.create({ url });
    }
  });

  document.getElementById('newWindowSummarize').addEventListener('click', async () => {
    const url = 'src/pages/popup.html?tabId=' + tabId + '&autoSummarize=1';
    try {
      const baseTab = await chrome.tabs.get(tabId);
      chrome.tabs.create({ url, index: baseTab.index + 1 });
    } catch (error) {
      chrome.tabs.create({ url });
    }
  });

  // Returns the URL of the original tab, identified by the global tabId.
  async function getOriginalTabUrl() {
    try {
      const tab = await chrome.tabs.get(tabId);
      return tab.url;
    } catch (error) {
      canSummarize = false;
      throw new Error('Original tab is no longer available. Please reopen the popup from the page you want to summarize.');
    }
  }

  //----------------------------------------------------------------------------
  // Copy summary to clipboard
  //----------------------------------------------------------------------------
  const copySummaryButton = document.getElementById('copySummary');
  const exportPdfButton = document.getElementById('exportPdf');
  const exportMarkdownButton = document.getElementById('exportMarkdown');
  const copyChatContextButton = document.getElementById('copyChatContext');
  const exportChatContextButton = document.getElementById('exportChatContext');
  const chatContextStatus = document.getElementById('chatContextStatus');
  const openChatGPT = document.getElementById('openChatGPT');

  function enableCopyButton() {
    copySummaryButton.classList.remove('btn-outline-secondary');
    copySummaryButton.classList.add('btn-outline-primary');
    copySummaryButton.disabled = false;
  }

  function disableCopyButton() {
    copySummaryButton.classList.remove('btn-outline-primary');
    copySummaryButton.classList.add('btn-outline-secondary');
    copySummaryButton.disabled = true;
  }

  window.setInterval(() => {
    if (lastMessage) {
      enableCopyButton();
    } else {
      disableCopyButton();
    }
    updateExportButtons();
  }, 500);

  function updateExportButtons() {
    exportPdfButton.disabled = !exportReady || working || exporting;
    exportMarkdownButton.disabled = !exportReady || working || exporting;
    const missingSource = !hasChatContext(summaryInfo);
    copyChatContextButton.disabled = !exportReady || working || exporting || missingSource;
    exportChatContextButton.disabled = copyChatContextButton.disabled;
    if (exportReady && missingSource) {
      chatContextStatus.textContent = 'Summarize this page again to capture chat context.';
      openChatGPT.hidden = true;
    }
  }

  async function shareChatContext(destination) {
    if (!exportReady || working || exporting || !hasChatContext(summaryInfo)) return;
    const summary = { ...summaryInfo, summary: lastMessage };
    exporting = true;
    chatContextStatus.textContent = '';
    openChatGPT.hidden = true;
    updateExportButtons();
    try {
      if (destination === 'clipboard') {
        await copyChatContext(summary);
        chatContextStatus.textContent = 'Chat context copied. ';
        openChatGPT.hidden = false;
      } else {
        await downloadChatContext(summary);
        chatContextStatus.textContent = 'Chat context download started.';
      }
    } catch {
      reportError(destination === 'clipboard'
        ? 'Unable to copy chat context. Please try again.'
        : 'Unable to export chat context. Please try again.');
    } finally {
      exporting = false;
      updateExportButtons();
    }
  }

  copyChatContextButton.addEventListener('click', () => shareChatContext('clipboard'));
  exportChatContextButton.addEventListener('click', () => shareChatContext('md'));

  async function exportCurrentSummary(format) {
    if (!exportReady || working || exporting) return;
    const summary = { ...summaryInfo, summary: lastMessage };
    exporting = true;
    updateExportButtons();
    try {
      await downloadSummary(summary, format);
    } catch {
      reportError('Unable to export the summary. Please try again.');
    } finally {
      exporting = false;
      updateExportButtons();
    }
  }

  exportPdfButton.addEventListener('click', () => exportCurrentSummary('pdf'));
  exportMarkdownButton.addEventListener('click', () => exportCurrentSummary('md'));

  copySummaryButton.addEventListener('click', async () => {
    if (lastMessage) {
      try {
        const urlOfPage = summaryInfo.url || await getOriginalTabUrl();
        const formattedText = `Summary of ${urlOfPage}:\n\n${lastMessage}`;
        await navigator.clipboard.writeText(formattedText);
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    }
  });

  //----------------------------------------------------------------------------
  // Display the header when in full screen mode, including the URL of the
  // current page. This is only necessary when the popup is opened in a new
  // tab, which is the case when the user clicks the "open in new window" icon,
  // or when the popup is opened on a mobile device (kiwi browser displays
  // extension popups as full screen tabs).
  //----------------------------------------------------------------------------
  async function displayHeader() {
    const sourceUrl = document.getElementById('sourceUrl');
    document.getElementById('header').classList.remove('visually-hidden');

    try {
      sourceUrl.href = (await chrome.tabs.get(tabId)).url;
      sourceUrl.textContent = '[source]';
    } catch (error) {
      sourceUrl.removeAttribute('href');
      sourceUrl.textContent = '[source unavailable]';
    }
  }

  if (query.has('tabId') || isMobile) {
    displayHeader();
  }

  //----------------------------------------------------------------------------
  // Port management
  //----------------------------------------------------------------------------
  let port;
  let portIsConnected = false;

  function connectPort() {
    port = chrome.runtime.connect({ name: 'summarize' });
    portIsConnected = true;

    // Attach the message listener
    port.onMessage.addListener(onMessage);

    // If the port disconnects, try to reconnect once after a short delay.
    port.onDisconnect.addListener(() => {
      portIsConnected = false;
      setTimeout(connectPort);
    });
  }

  function postMessage(msg) {
    if (!portIsConnected) {
      connectPort();
    }

    port.postMessage(msg);
  }

  connectPort();

  // Send regular "keep-alive" messages to the background script to ensure it
  // continues running for as long as the user keeps the popup open.
  setInterval(() => {
    postMessage({ action: 'KEEP_ALIVE' });
  }, 1000);

  //----------------------------------------------------------------------------
  // Message listener
  //----------------------------------------------------------------------------

  async function onMessage(msg) {
    if (msg == null) {
      return;
    }

    switch (msg.action) {
      case 'GPT_MESSAGE':
        lastMessage = msg.summary;
        updateSummary(format(msg.summary));
        break;

      case 'GPT_DONE':
        lastMessage = msg.summary ?? lastMessage;
        try {
          logExport('..', 'summary.save', 'Saving summary and original page text');
          await saveSummaryRecord({ ...summaryInfo, summary: lastMessage });
          logExport('..', 'summary.save', 'Summary and original page text saved');
        } catch (error) {
          logExport('**', 'summary.save', `Save failed: ${error.message || error}`);
          reportError('Summary is ready, but could not be saved. Copy or export chat context before closing this popup.');
        }
        working = false;
        exportReady = Boolean(lastMessage);
        updateExportButtons();
        break;

      case 'GPT_ERROR':
        reportError(msg.error);
        working = false;
        exportReady = false;
        updateExportButtons();
        break;

      default:
        reportError('Failed to fetch summary.');
        working = false;
        break;
    }
  }

  //----------------------------------------------------------------------------
  // Display error messages from the background script.
  //----------------------------------------------------------------------------
  function reportError(msg) {
    document.getElementById('errors').innerHTML = [
      `<div class="alert alert-danger alert-dismissible fadee" role="alert">`,
      `   <div>${msg}</div>`,
      '   <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>',
      '</div>',
    ].join('');
  }

  //----------------------------------------------------------------------------
  // Controlling the popup window size is a real pain in extensions. This
  // function attempts to set the window size to 'auto' on small screen
  // devices, like mobile browsers, where the popup is likely to have been
  // opened in a full screen tab (as is the case with Kiwi). On larger screens,
  // the popup is set to a fixed size of 600px x 600px.
  //----------------------------------------------------------------------------
  function setWindowSize() {
    if (isMobile) {
      document.body.style.width = 'auto';
      document.body.style.height = 'auto';
    } else {
      const width = Math.min(780, Math.round(screen.width * 0.6 * 0.1) * 10);
      const height = Math.min(580, Math.round(screen.height * 0.75 * 0.1) * 10);
      document.body.style.width = `${width}px`;
      document.body.style.height = `${height}px`;
    }
  }

  setWindowSize();

  //----------------------------------------------------------------------------
  // Extracting text from PDF files
  //----------------------------------------------------------------------------
  pdfjsLib.GlobalWorkerOptions.workerSrc = '../assets/pdf.worker.mjs';

  async function extractTextFromPDF(url) {
    const pdf = await pdfjsLib.getDocument(url).promise;
    let content = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const text = await page.getTextContent();
      content += text.items.map((item) => item.str).join(' ');
    }

    return content;
  }

  function isPDF(url) {
    return url.toLowerCase().endsWith('.pdf');
  }

  //----------------------------------------------------------------------------
  // Extracting text from anything supported
  //----------------------------------------------------------------------------
  async function getReferenceText(sourceUrl) {
    const url = sourceUrl || await getOriginalTabUrl();

    if (isPDF(url)) {
      return extractTextFromPDF(url);
    } else {
      try {
        const results = await chrome.scripting.executeScript({
          target: { tabId },
          func: () => (document.body ? document.body.innerText : ''),
        });

        if (!results || results.length === 0 || !results[0] || results[0].result == null) {
          throw new Error('Unable to retrieve page contents from this tab.');
        }

        const text = String(results[0].result).trim();
        if (text.length === 0) {
          throw new Error('Unable to retrieve page contents or page contents are empty.');
        }

        return text;
      } catch (error) {
        const detail = error?.message || String(error);
        throw new Error(`Unable to retrieve page contents (${detail}).`);
      }
    }
  }

  //----------------------------------------------------------------------------
  // Powers the button that opens the options page
  //----------------------------------------------------------------------------
  document.getElementById('options').addEventListener('click', function () {
    chrome.runtime.openOptionsPage();
  });

  //----------------------------------------------------------------------------
  // Powers the doc hint in the instructions text area. Provides a default when
  // the user has not yet created a profile. Select all text in the
  // instructions textarea when the user clicks on it.
  //----------------------------------------------------------------------------
  const defaultInstruction = `Summarize this input text giving in this order:
* Executive Summary paragraph stating title of content and primary tenants of content
* Bullet list of key points for each major section in the content
* References, tools, or people mentioned
* Actions I might take immediately or in the future
* Provide a link to the content.
* Provide a "title string" in the form, title_source, composed of the article title and source using "-" characters instead of spaces and disallowed Windows filename characters. As one example, "Article-title-string_Source-of-article".`;

  instructions.value ||= defaultInstruction;

  instructions.addEventListener('focus', () => {
    instructions.select();
  });

  instructions.addEventListener('focus', () => {
    if (instructions.value == defaultInstruction) {
      instructions.value = '';
      instructions.classList.remove('hint');
    }
  });

  instructions.addEventListener('blur', () => {
    if (instructions.value == '') {
      instructions.value = defaultInstruction;
      instructions.classList.add('hint');
    }
  });

  //----------------------------------------------------------------------------
  // powers the reasoning dropdown
  //----------------------------------------------------------------------------
  function setReasoningEffort(model, reasoning) {
    configureReasoningSelect(reasoningDropdown, model, reasoning);
  }

  function getSelectedReasoningEffort() {
    return getReasoningEffort(getModel(), reasoningDropdown.value);
  }

  //----------------------------------------------------------------------------
  // powers the model dropdown
  //----------------------------------------------------------------------------
  async function setModel(model = null, reasoning) {
    if (model == null) {
      const profileKey = `profile__${currentProfile}`;
      const profileData = await chrome.storage.sync.get(profileKey);
      model = profileData[profileKey].model;
      reasoning = profileData[profileKey].reasoning;
    }
    if (![...modelDropdown.options].some((option) => option.value === model)) {
      modelDropdown.add(new Option(getModelLabel(model), model));
    }
    if (modelDropdown.value === model && reasoning === undefined) {
      reasoning = reasoningDropdown.value;
    }
    modelDropdown.value = model;
    setReasoningEffort(model, reasoning);
  }

  function getModel() {
    const selectedModel = modelDropdown ? modelDropdown.value : undefined;
    return selectedModel || defaultModel; // Fallback to a default model
  }

  async function populateModelOptions() {
    const config = await chrome.storage.sync.get('models');
    const models = config.models || [];

    // Clear existing options
    modelDropdown.innerHTML = '';

    // Populate the models dropdown
    models.forEach((modelName) => {
      const option = new Option(getModelLabel(modelName), modelName);
      modelDropdown.add(option);
    });
  }

  await populateModelOptions();

  //----------------------------------------------------------------------------
  // powers the profile dropdown
  //----------------------------------------------------------------------------
  const noProfilesMessage =
    'No profiles found. Use the gear icon above or right-click the extension ' +
    'icon and select "Options" to create a profile.';

  let currentProfile = '';

  // Update profile button UI and event listeners
  async function loadProfiles() {
    const [{ defaultProfile, profiles }, { lastUsedProfile }] = await Promise.all([
      chrome.storage.sync.get(['defaultProfile', 'profiles']),
      chrome.storage.local.get(['lastUsedProfile']),
    ]);

    if (!profiles) {
      reportError(noProfilesMessage);
      return;
    }

    const sortedProfiles = profiles.sort((a, b) => {
      if (a === defaultProfile) return -1;
      if (b === defaultProfile) return 1;
      return a.localeCompare(b);
    });

    // Clear existing buttons
    profileContainer.innerHTML = '';

    sortedProfiles.forEach((profileName) => {
      const button = document.createElement('button');
      button.className = 'profile-button btn btn-sm btn-outline-secondary text-nowrap';
      button.textContent = profileName;

      // Add click event listener for profile buttons
      button.addEventListener('click', async () => {
        await selectProfile(profileName);
      });

      profileContainer.appendChild(button);
    });

    // Automatically select a profile if necessary
    if (lastUsedProfile) {
      await selectProfile(lastUsedProfile);
    } else if (defaultProfile) {
      await selectProfile(defaultProfile);
    }
  }

  // Update the model and instructions when the profile changes
  async function selectProfile(selectedProfileName) {
    currentProfile = selectedProfileName;

    // Update the active profile button classes
    const buttons = profileContainer.getElementsByClassName('btn');

    for (const button of buttons) {
      if (button.textContent === currentProfile) {
        button.className = 'btn btn-sm m-1 text-nowrap btn-outline-primary active';
      } else {
        button.className = 'btn btn-sm m-1 text-nowrap btn-outline-secondary';
      }
    }

    // Save the selected profile name locally
    await chrome.storage.local.set({ lastUsedProfile: selectedProfileName });

    const profileKey = `profile__${selectedProfileName}`;
    const profileData = await chrome.storage.sync.get(profileKey);

    if (profileData[profileKey]) {
      const selectedProfile = profileData[profileKey];

      await setModel(selectedProfile.model, selectedProfile.reasoning);

      // Update "custom instructions" textarea with the profile's custom prompts
      instructions.value = selectedProfile.customPrompts.join('\n');

      // Make sure to handle the case when there are no custom prompts
      if (!instructions.value) {
        instructions.value = defaultInstruction;
        instructions.classList.add('hint');
      } else {
        // Remove the hint class if the custom prompts are not empty
        instructions.classList.remove('hint');
      }
    } else if (selectedProfileName === '') {
      reportError(noProfilesMessage);
      setModel(defaultModel); // Fallback to a default model
      instructions.value = defaultInstruction; // Fallback instructions
      instructions.classList.add('hint');
    } else {
      reportError(`Profile "${selectedProfileName}" not found.`);
      setModel(defaultModel); // Fallback to a default model
      instructions.value = defaultInstruction; // Fallback instructions
      instructions.classList.add('hint');
    }
  }

  // Initial call to load profiles
  await loadProfiles();

  //----------------------------------------------------------------------------
  // Autoscroll to the bottom of the page when new content is added. If the
  // user scrolls up, disable autoscroll until they scroll back to the bottom.
  //----------------------------------------------------------------------------
  let autoScroll = true;
  let pinToTop = true;

  async function loadScrollPreference() {
    const config = await chrome.storage.local.get('pinToTop');
    pinToTop = config.pinToTop !== false;
    pinToTopToggle.checked = pinToTop;

    if (pinToTop) {
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
      });
    }
  }

  pinToTopToggle.addEventListener('change', () => {
    pinToTop = pinToTopToggle.checked;
    chrome.storage.local.set({ pinToTop: pinToTop });

    if (pinToTop) {
      autoScroll = false;
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
      });
    } else {
      const { scrollHeight, scrollTop, clientHeight } = document.documentElement;
      autoScroll = Math.abs(scrollHeight - scrollTop - clientHeight) < 10;
    }
  });

  window.addEventListener('scroll', () => {
    if (pinToTop) {
      return;
    }

    const { scrollHeight, scrollTop, clientHeight } = document.documentElement;
    autoScroll = Math.abs(scrollHeight - scrollTop - clientHeight) < 10;
  });

  function format(text) {
    if (text == null || text.length == 0) {
      return '';
    }

    return marked.marked(text);
  }

  async function restoreSummary() {
    let url;

    try {
      const tab = await chrome.tabs.get(tabId);
      url = tab.url;
      summaryInfo.title = tab.title || 'Page summary';
    } catch (error) {
      reportError(error.message || error);
      return null;
    }

    return loadSummaryRecord(url, summaryInfo.title);
  }

  function updateSummary(message) {
    requestAnimationFrame(() => {
      document.getElementById('summaryCard').classList.remove('visually-hidden');

      target.innerHTML = message;

      if (pinToTop) {
        return;
      }

      // Autoscroll to the bottom of the page
      if (autoScroll) {
        window.scrollTo(0, document.body.scrollHeight);
      }
    });
  }

  function clearSummary() {
    requestAnimationFrame(() => {
      document.getElementById('summaryCard').classList.add('visually-hidden');
      target.innerHTML = '';
    });
  }

  async function requestNewSummary() {
    const model = getModel();
    const reasoning = getSelectedReasoningEffort();
    let prompt = instructions.value;
    const profile = currentProfile;
    try {
      if (!prompt) {
        const key = `profile__${profile}`;
        const saved = await chrome.storage.sync.get(key);
        prompt = (saved[key]?.customPrompts || []).join('\n');
      }
      const tab = await chrome.tabs.get(tabId);
      const content = await getReferenceText(tab.url);
      summaryInfo = {
        title: tab.title || 'Page summary', url: tab.url, model, reasoning: reasoning || 'default',
        sourceText: content, instructions: prompt, capturedAt: new Date().toISOString(),
      };
      postMessage({
        action: 'SUMMARIZE', instructions: prompt, model, reasoning, profile, content,
      });
    } catch (error) {
      reportError(error.message || error);
      clearSummary();
      working = false;
      updateExportButtons();
    }
  }

  function startSummary() {
    if (!canSummarize) {
      reportError('Original tab is no longer available. Please reopen the popup from the page you want to summarize.');
      return;
    }

    if (working) {
      return;
    }

    if (exporting) return;
    working = true;
    exportReady = false;
    lastMessage = null;
    chatContextStatus.textContent = '';
    openChatGPT.hidden = true;
    updateExportButtons();
    if (pinToTop) {
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
      });
    }
    updateSummary('Fetching summary...');
    requestNewSummary();
  }

  // Restore the last page summary when the popup is opened
  restoreSummary().then((result) => {
    if (result != null) {
      setModel(result.model || defaultModel, result.reasoning);

      updateSummary(marked.marked(result.summary));

      lastMessage = result.summary;
      summaryInfo = { ...result, model: result.model || 'unknown', reasoning: result.reasoning || 'unknown' };
      exportReady = Boolean(lastMessage);
      updateExportButtons();

      // When restoring a summary, force the page to scroll to the top
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
      });
    } else if (shouldAutoSummarize && canSummarize) {
      startSummary();
    }
  }).catch(() => reportError('Unable to restore the saved summary. You can summarize this page again.'));

  modelDropdown.addEventListener('change', async () => {
    const model = getModel();
    setReasoningEffort(model, reasoningDropdown.value);
  });

  await loadScrollPreference();

  // Handle the summarize button click
  document.getElementById('summarize').addEventListener('click', startSummary);
});
