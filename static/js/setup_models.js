(() => {
    const initializeSetupModels = () => {
    const navigationListeners = new AbortController();
    document.addEventListener('cairnmark:navigation-before', () => {
        navigationListeners.abort();
    }, {once: true});
    const api = window.CairnmarkApi;
    const setupButtons = [...document.querySelectorAll('[data-provider-setup]')];
    const providerFilterButtons = [
        ...document.querySelectorAll('[data-provider-filter]'),
    ];
    const providerCards = [...document.querySelectorAll('[data-provider-card]')];

    function setProviderFilter(selectedProvider) {
        providerFilterButtons.forEach((button) => {
            const isSelected = selectedProvider === 'all'
                || button.dataset.providerFilter === selectedProvider;
            button.classList.toggle('is-active', isSelected);
            button.setAttribute('aria-pressed', String(isSelected));
        });
        providerCards.forEach((card) => {
            card.hidden = selectedProvider !== 'all'
                && card.dataset.providerCard !== selectedProvider;
        });
    }

    providerFilterButtons.forEach((button) => {
        button.addEventListener('click', async () => {
            const selectedProvider = button.dataset.providerFilter;
            setProviderFilter(selectedProvider);
            try {
                await api.json('/setup_models/provider_selection', {
                    method: 'POST',
                    body: {provider: selectedProvider},
                });
            } catch (error) {
                console.error('Could not save the provider selection:', error);
                alert('The provider selection could not be saved.');
            }
        });
    });

    function modelId(model) {
        if (typeof model === 'string') {
            return model;
        }
        return model.id || model.name || JSON.stringify(model);
    }

    function modelName(model) {
        if (typeof model === 'string') {
            return model;
        }
        return model.name || model.id || JSON.stringify(model);
    }

    function modelDisplayLabel(model, apiProvider) {
        const name = modelName(model);
        if (typeof model === 'object' && model?.locked === true) {
            return `${name} (CLI)`;
        }
        if (apiProvider) {
            return `${name} (API)`;
        }
        const size = typeof model === 'object' && model !== null
            ? model.size_gb
            : null;
        return size === null || size === undefined
            ? name
            : `${name} (${size} GB)`;
    }
    const MODALITY_ICONS = [
        {key: 'vision', icon: 'support-image.svg', label: 'Vision input'},
        {key: 'video', icon: 'support-video.svg', label: 'Video input'},
        {key: 'audio', icon: 'support-audio.svg', label: 'Audio input'},
    ];

    function createCatalogIcon(iconName, label, extraClass = '') {
        const icon = document.createElement('span');
        icon.className = `model-modality-icon${extraClass ? ` ${extraClass}` : ''}`;
        icon.title = label;
        icon.setAttribute('aria-label', label);
        const image = document.createElement('img');
        image.src = `/static/icons/${iconName}`;
        image.alt = '';
        image.setAttribute('aria-hidden', 'true');
        image.draggable = false;
        icon.appendChild(image);
        return icon;
    }

    function createReasoningIcon() {
        return createCatalogIcon('support-reasoning.svg', 'Reasoning support', 'model-reasoning-icon');
    }

    function createMtpIcon(speculativeType = 'mtp') {
        const mechanism = String(speculativeType || 'mtp').toLowerCase();
        const label = window.CairnmarkSpeculative.supportLabel(mechanism);
        return createCatalogIcon('support-mtp.svg', label, 'model-mtp-icon');
    }

    function renderModelCapabilityIcons(nameShell, model) {
        if (!nameShell) return;
        nameShell.querySelectorAll('.model-modality-icon').forEach((el) => el.remove());
        const source = (model && typeof model === 'object') ? model : {};
        if (source.modalities && typeof source.modalities === 'object') {
            MODALITY_ICONS.forEach((icon) => {
                if (source.modalities[icon.key] === true) {
                    nameShell.appendChild(createCatalogIcon(icon.icon, icon.label));
                }
            });
        }
        const caps = source.chat_template_caps;
        if (caps && typeof caps === 'object' && caps.supports_tool_calls === true) {
            nameShell.appendChild(createCatalogIcon('support-tool.svg', 'Tool support'));
        }
        if (caps && typeof caps === 'object' && caps.supports_reasoning_effort === true) {
            nameShell.appendChild(createReasoningIcon());
        }
        const languages = source.languages;
        const hasTranslation = languages && (
            (Array.isArray(languages) && languages.length > 0)
            || (typeof languages === 'object' && !Array.isArray(languages) && Object.keys(languages).length > 0)
            || (typeof languages === 'string' && languages.trim() !== '')
        );
        if (hasTranslation) {
            nameShell.appendChild(createCatalogIcon('support-translation.svg', 'Translation support'));
        }
        if (source.mtp === true) {
            nameShell.appendChild(createMtpIcon(source.speculative_type));
        }
        const moeCount = Number(source.moe);
        if (Number.isFinite(moeCount) && moeCount > 0) {
            nameShell.appendChild(createCatalogIcon('support-moe.svg', `Mixture-of-Experts model (${Math.round(moeCount)} experts)`));
        }
    }

    setupButtons.forEach((setupButton) => {
        const provider = setupButton.dataset.provider;
        const modal = document.getElementById(setupButton.dataset.modalTarget);
        const providerLabel = modal.dataset.providerLabel;
        const singleModel = modal.dataset.singleModel === 'true';
        const apiProvider = modal.dataset.apiProvider === 'true';
        const customProvider = modal.dataset.customProvider === 'true';
        const newCustomProvider = modal.dataset.newCustomProvider === 'true';
        const closeButton = modal.querySelector('.close-modal-button');
        const cancelButton = modal.querySelector('.modal-cancel-button');
        const saveButton = modal.querySelector('.modal-save-button');
        const readModelsButton = modal.querySelector('.read-models-button');
        const modelList = modal.querySelector('.model-list');
        const modelListItems = modal.querySelector('.model-list-items');
        const modelCount = modal.querySelector('.model-count');
        const modelSearch = modal.querySelector('.model-search');
        const modelSearchSummary = modal.querySelector('.model-search-summary');
        const selectAllButton = modal.querySelector('.select-all-button');
        const selectAllText = modal.querySelector('.select-all-text');
        const providerNameInput = modal.querySelector('.provider-name');
        const ipInput = modal.querySelector('.provider-ip');
        const portInput = modal.querySelector('.provider-port');
        const apiKeyInput = modal.querySelector('.provider-api-key');
        const providerCount = setupButton.querySelector('[data-provider-count]');
        const providerModelName = setupButton.querySelector('[data-provider-model-name]');
        const providerCard = setupButton.closest('.provider-card');
        const providerProtocol = providerCard?.querySelector('[data-provider-protocol]');
        const providerAction = setupButton.closest('.provider-action-bar');
        const providerToggle = providerAction?.querySelector('[data-provider-toggle]');
        const providerStatus = providerAction?.querySelector('[data-provider-status]');
        const providerCliToggle = modal.querySelector(
            '[data-provider-cli-toggle]',
        );
        const providerCliAvailability = modal.querySelector(
            '[data-provider-cli-availability]',
        );
        const providerTabStatus = document.querySelector(
            `[data-provider-tab="${provider}"] [data-provider-tab-status]`,
        );
        const providerTab = providerTabStatus?.closest('[data-provider-tab]');

        function connectionPayload() {
            if (apiProvider) {
                return {
                    ip: modal.dataset.providerEndpoint,
                    port: '443',
                    api_key: apiKeyInput.value.trim(),
                    via_cli: Boolean(providerCliToggle?.checked),
                };
            }
            return {
                ip: ipInput.value.trim(),
                port: portInput.value.trim(),
                api_key: apiKeyInput?.value.trim() || '',
                provider_name: providerNameInput?.value.trim() || '',
            };
        }

        function setModalOpen(isOpen) {
            modal.hidden = !isOpen;
            modal.setAttribute('aria-hidden', String(!isOpen));
            document.body.classList.toggle('modal-open', isOpen);
        }

        function updateProviderSummary(models, total, enabled) {
            if (providerCount) {
                providerCount.textContent = `${total}/${enabled}`;
            }
            if (providerModelName) {
                const name = models.length > 0
                    ? modelDisplayLabel(
                        models[0],
                        apiProvider && !providerCliToggle?.checked,
                    )
                    : 'Setup required';
                providerModelName.textContent = name;
                providerModelName.title = name;
            }
        }

        function applyProviderStatus(status) {
            providerToggle.checked = Boolean(status.enabled);
            providerToggle.disabled = !status.can_enable;
            if (providerCliToggle) {
                const cliAvailable = Boolean(status.cli_available);
                providerCliToggle.checked = Boolean(status.via_cli);
                providerCliToggle.disabled = !cliAvailable;
                providerCliAvailability.textContent = cliAvailable
                    ? 'CLI installed'
                    : 'CLI not installed';
            }
            providerAction.classList.toggle('is-online', Boolean(status.online));
            providerAction.classList.toggle('is-enabled', Boolean(status.enabled));
            providerAction.classList.toggle('is-unconfigured', !status.configured);
            providerTab?.classList.toggle(
                'provider-tab--online-on',
                Boolean(status.online && status.enabled),
            );
            providerTab?.classList.toggle(
                'provider-tab--online-off',
                Boolean(status.online && !status.enabled),
            );
            providerTab?.classList.toggle(
                'provider-tab--offline',
                !status.online,
            );

            if (!status.configured) {
                providerStatus.textContent = 'Setup required';
            } else if (!status.online) {
                providerStatus.textContent = 'Offline';
            } else {
                providerStatus.textContent = status.enabled ? 'On' : 'Off';
            }
            if (providerTabStatus) {
                providerTabStatus.textContent = status.online
                    ? `online::${status.enabled ? 'on' : 'off'}`
                    : 'offline';
            }

            if (providerCount) {
                providerCount.textContent = `${status.models_count}/${status.enabled_count}`;
            }
            if (providerModelName) {
                const name = status.model_name
                    ? modelDisplayLabel(
                        {name: status.model_name, size_gb: status.size_gb},
                        apiProvider && !status.via_cli,
                    )
                    : (status.configured ? 'Server offline' : 'Setup required');
                providerModelName.textContent = name;
                providerModelName.title = name;
            }
        }

        async function refreshProviderStatus() {
            if (newCustomProvider) {
                return;
            }
            providerToggle.disabled = true;
            providerStatus.textContent = 'Checking…';
            try {
                const query = new URLSearchParams({provider});
                const status = await api.request(
                    `/setup_models/provider_status?${query}`,
                );
                applyProviderStatus(status);
            } catch (error) {
                console.error(`Error checking ${providerLabel} status:`, error);
                applyProviderStatus({
                    configured: true,
                    online: false,
                    enabled: false,
                    can_enable: false,
                    models_count: 0,
                    enabled_count: 0,
                    model_name: null,
                    size_gb: null,
                    via_cli: false,
                    cli_available: false,
                });
            }
        }

        function updateSelectAllLabel() {
            if (!selectAllText) {
                return;
            }
            const toggles = [...modelListItems.querySelectorAll('input[type="checkbox"]')];
            const allEnabled = toggles.length > 0
                && toggles.every((toggle) => toggle.checked);
            selectAllText.textContent = allEnabled ? 'Deselect All' : 'Select All';
        }

        function filterModels() {
            if (!modelSearch) {
                return;
            }
            const query = modelSearch.value.trim().toLocaleLowerCase();
            const rows = [...modelListItems.querySelectorAll('li[data-model-name]')];
            let visibleCount = 0;

            rows.forEach((item) => {
                const matches = item.dataset.modelName.toLocaleLowerCase().includes(query);
                item.hidden = !matches;
                visibleCount += matches ? 1 : 0;
            });

            modelListItems.querySelector('.model-search-empty')?.remove();
            if (query && rows.length > 0 && visibleCount === 0) {
                const emptyItem = document.createElement('li');
                emptyItem.className = 'model-search-empty';
                emptyItem.textContent = `No model names contain “${modelSearch.value.trim()}”.`;
                modelListItems.appendChild(emptyItem);
            }

            modelSearchSummary.textContent = query
                ? `${visibleCount} of ${rows.length} shown`
                : `${rows.length} ${rows.length === 1 ? 'model' : 'models'}`;
        }

        function displayModels(models, sourceLabel) {
            let normalizedModels = Array.isArray(models)
                ? models
                : (models && Array.isArray(models.data) ? models.data : []);
            if (singleModel) {
                normalizedModels = normalizedModels.slice(0, 1);
            }

            modelListItems.replaceChildren();
            normalizedModels.forEach((model) => {
                const id = modelId(model);
                const name = modelName(model);
                const item = document.createElement('li');
                item.dataset.modelName = name;
                item.dataset.modelId = id;
                const size = typeof model === 'object' && model !== null
                    ? model.size_gb
                    : null;
                item.dataset.modelSize = size === null || size === undefined
                    ? ''
                    : String(size);
                const cliManaged = typeof model === 'object'
                    && model !== null
                    && model.locked === true;
                item.dataset.modelLocked = String(cliManaged);

                const nameShell = document.createElement('span');
                nameShell.className = 'model-name-shell';
                const nameElement = document.createElement('span');
                nameElement.className = 'model-name-text';
                const showApiSource = apiProvider
                    && !providerCliToggle?.checked;
                nameElement.textContent = modelDisplayLabel(model, showApiSource);
                nameShell.appendChild(nameElement);
                renderModelCapabilityIcons(nameShell, model);

                item.appendChild(nameShell);

                const actionsShell = document.createElement('div');
                actionsShell.className = 'model-item-actions';

                if (singleModel || cliManaged) {
                    item.classList.add('is-single-model');
                    const activeState = document.createElement('span');
                    activeState.className = 'single-model-state';
                    activeState.textContent = cliManaged
                        ? 'Managed by CLI'
                        : 'Active';
                    actionsShell.appendChild(activeState);
                } else {
                    const switchLabel = document.createElement('label');
                    switchLabel.className = 'switch';
                    switchLabel.setAttribute(
                        'aria-label',
                        `Enable ${modelDisplayLabel(model, showApiSource)}`,
                    );

                    const toggle = document.createElement('input');
                    toggle.type = 'checkbox';
                    toggle.checked = typeof model === 'object' && model !== null
                        && typeof model.enabled === 'boolean'
                        ? model.enabled
                        : true;
                    toggle.addEventListener('change', updateSelectAllLabel);

                    const slider = document.createElement('span');
                    slider.className = 'slider';
                    switchLabel.append(toggle, slider);
                    actionsShell.appendChild(switchLabel);
                }

                if (!cliManaged) {
                    const setupButton = document.createElement('button');
                    setupButton.type = 'button';
                    setupButton.className = 'model-setup-button';
                    setupButton.dataset.modelSetup = '';
                    setupButton.setAttribute('aria-label', `Model setup for ${name}`);
                    setupButton.textContent = 'Model setup';
                    setupButton.addEventListener('click', () => {
                        openModelSettings(provider, name, nameShell);
                    });
                    actionsShell.appendChild(setupButton);
                }

                item.appendChild(actionsShell);
                modelListItems.appendChild(item);
            });

            if (normalizedModels.length === 0) {
                const emptyItem = document.createElement('li');
                emptyItem.textContent = `No saved models for ${providerLabel}.`;
                modelListItems.appendChild(emptyItem);
            }

            modelList.hidden = false;
            saveButton.disabled = normalizedModels.length === 0;
            if (modelSearch) {
                modelSearch.disabled = normalizedModels.length === 0;
                modelSearch.value = '';
            }
            const noun = normalizedModels.length === 1 ? 'model' : 'models';
            modelCount.textContent = `${normalizedModels.length} ${noun} · ${sourceLabel}`;
            filterModels();
            updateSelectAllLabel();
            return normalizedModels;
        }

        async function loadSavedConfiguration() {
            modelList.hidden = false;
            modelListItems.innerHTML = '<li>Loading saved models…</li>';
            modelCount.textContent = 'Loading catalog';
            if (modelSearch) {
                modelSearch.disabled = true;
                modelSearch.value = '';
                modelSearchSummary.textContent = 'Loading';
            }
            saveButton.disabled = true;

            try {
                const query = new URLSearchParams({provider});
                const data = await api.request(
                    `/setup_models/load_configuration?${query}`,
                );
                if (ipInput && data.ip) {
                    ipInput.value = data.ip;
                }
                if (portInput && data.port) {
                    portInput.value = data.port;
                }
                if (apiKeyInput) {
                    apiKeyInput.value = '';
                    apiKeyInput.disabled = Boolean(data.via_cli);
                    apiKeyInput.placeholder = data.has_api_key
                        ? 'Saved API key — leave blank to reuse'
                        : (customProvider ? 'Optional API key' : 'Enter API key');
                    if (data.via_cli) {
                        apiKeyInput.placeholder = 'Managed by provider CLI';
                    }
                }
                if (providerCliToggle) {
                    providerCliToggle.checked = Boolean(data.via_cli);
                    providerCliToggle.disabled = !data.cli_available;
                    providerCliAvailability.textContent = data.cli_available
                        ? 'CLI installed'
                        : 'CLI not installed';
                }
                readModelsButton.disabled = false;
                if (singleModel && data.ip && data.port) {
                    await readModelsFromServer(true);
                } else {
                    const models = displayModels(data.models, 'saved');
                    updateProviderSummary(models, data.models_count, data.enabled_count);
                    if (data.via_cli) {
                        modelCount.textContent = `${data.models_count} models · ${providerLabel} CLI`;
                    }
                }
            } catch (error) {
                console.error(`Error loading ${providerLabel} configuration:`, error);
                modelListItems.innerHTML = '<li>Saved models could not be loaded.</li>';
            }
        }

        async function readModelsFromServer(silent = false) {
            const connection = connectionPayload();
            if (newCustomProvider && !connection.provider_name) {
                alert('Please enter a provider name');
                return;
            }
            if (!connection.ip || !connection.port) {
                alert('Please enter both IP address and port');
                return;
            }

            readModelsButton.disabled = true;
            readModelsButton.innerHTML = '<span aria-hidden="true">↻</span><span><small>Querying endpoint</small><strong>Loading...</strong></span>';

            try {
                const responseData = await api.json('/setup_models/fetch_models', {
                    method: 'POST',
                    body: {provider, ...connection},
                });
                const models = displayModels(
                    responseData.data || responseData,
                    connection.via_cli ? `${providerLabel} CLI` : 'server',
                );
                if (singleModel) {
                    updateProviderSummary(models, models.length, models.length);
                }
            } catch (error) {
                console.error(`Error fetching ${providerLabel} models:`, error);
                if (!silent) {
                    const recoveryHint = connection.via_cli
                        ? `Check that ${providerLabel} CLI is installed and configured.\n\n`
                        : (apiProvider
                            ? 'Check the key type, permissions, billing, and provider status.\n\n'
                            : `Please ensure it is available at ${connection.ip}:${connection.port}/v1/models.\n\n`);
                    alert(
                        `Failed to fetch models from ${providerLabel}. `
                        + recoveryHint
                        + `Error details: ${error.message}`,
                    );
                }
            } finally {
                readModelsButton.disabled = false;
                const source = connection.via_cli
                    ? `Query ${providerLabel} CLI`
                    : (apiProvider ? `Query ${providerLabel}` : 'Query local server');
                readModelsButton.innerHTML = `<span aria-hidden="true">↻</span><span><small>${source}</small><strong>Read Models</strong></span>`;
            }
        }

        async function saveConfiguration() {
            const connection = connectionPayload();
            const models = [...modelListItems.querySelectorAll('li[data-model-name]')]
                .map((item) => ({
                    id: item.dataset.modelId || item.dataset.modelName,
                    name: item.dataset.modelName,
                    size_gb: item.dataset.modelSize
                        ? Number(item.dataset.modelSize)
                        : null,
                    enabled: singleModel
                        || item.dataset.modelLocked === 'true'
                        ? true
                        : item.querySelector('input[type="checkbox"]').checked,
                }));

            if (newCustomProvider && !connection.provider_name) {
                alert('Please enter a provider name');
                return;
            }
            if (!connection.ip || !connection.port) {
                alert('Please enter both IP address and port');
                return;
            }
            if (models.length === 0) {
                alert('There are no models to save');
                return;
            }

            saveButton.disabled = true;
            saveButton.innerHTML = '<span aria-hidden="true">✓</span> Saving...';
            try {
                const result = await api.json('/setup_models/save_configuration', {
                    method: 'POST',
                    body: {provider, models, ...connection},
                });
                updateProviderSummary(models, result.models_count, result.enabled_count);
                if (providerProtocol) {
                    providerProtocol.textContent = `${connection.ip.replace(/\/$/, '')}:${connection.port}`;
                }
                if (apiKeyInput) {
                    apiKeyInput.value = '';
                    apiKeyInput.disabled = Boolean(result.via_cli);
                    apiKeyInput.placeholder = result.via_cli
                        ? 'Managed by provider CLI'
                        : (result.has_api_key || connection.api_key
                            ? 'Saved API key — leave blank to reuse'
                            : (customProvider ? 'Optional API key' : 'Enter API key'));
                }
                setModalOpen(false);
                if (newCustomProvider) {
                    window.location.reload();
                    return;
                }
                await refreshProviderStatus();
            } catch (error) {
                console.error(`Error saving ${providerLabel} configuration:`, error);
                alert(`Error saving configuration: ${error.message}`);
            } finally {
                saveButton.disabled = false;
                saveButton.innerHTML = '<span aria-hidden="true">✓</span> Save Configuration';
            }
        }

        setupButton.addEventListener('click', async () => {
            setModalOpen(true);
            if (newCustomProvider) {
                providerNameInput.value = '';
                apiKeyInput.value = '';
                modelList.hidden = true;
                modelListItems.replaceChildren();
                saveButton.disabled = true;
                providerNameInput.focus();
                return;
            }
            await loadSavedConfiguration();
            const initialFocus = apiKeyInput?.disabled
                ? (providerCliToggle || readModelsButton)
                : (apiKeyInput || ipInput);
            initialFocus?.focus();
        });
        closeButton.addEventListener('click', () => setModalOpen(false));
        cancelButton.addEventListener('click', () => setModalOpen(false));
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                setModalOpen(false);
            }
        });
        if (modelSearch) {
            modelSearch.addEventListener('input', filterModels);
        }
        readModelsButton.addEventListener('click', () => readModelsFromServer(false));
        saveButton.addEventListener('click', saveConfiguration);
        if (providerToggle) {
            providerToggle.addEventListener('change', async () => {
                const requestedState = providerToggle.checked;
                providerToggle.disabled = true;
                try {
                    await api.json('/setup_models/provider_state', {
                        method: 'POST',
                        body: {provider, enabled: requestedState},
                    });
                } catch (error) {
                    console.error(`Error changing ${providerLabel} state:`, error);
                    alert(error.message);
                } finally {
                    await refreshProviderStatus();
                }
            });
        }
        if (providerCliToggle) {
            providerCliToggle.addEventListener('change', () => {
                const cliMode = providerCliToggle.checked;
                apiKeyInput.disabled = cliMode;
                apiKeyInput.placeholder = cliMode
                    ? 'Managed by provider CLI'
                    : 'Enter API key or leave blank to reuse the saved key';
                modelList.hidden = false;
                modelListItems.innerHTML = '<li>Read models from the selected source.</li>';
                modelCount.textContent = cliMode
                    ? 'CLI catalog not read'
                    : 'API catalog not read';
                saveButton.disabled = true;
            });
        }

        if (selectAllButton) {
            selectAllButton.addEventListener('click', () => {
                const toggles = [...modelListItems.querySelectorAll('input[type="checkbox"]')];
                const enableAll = !toggles.every((toggle) => toggle.checked);
                toggles.forEach((toggle) => {
                    toggle.checked = enableAll;
                });
                updateSelectAllLabel();
            });
        }

        if (!newCustomProvider) {
            refreshProviderStatus();
        }
    });
    const modelSettingsModal = document.getElementById('model-settings-modal');
    const modelSettingsTitle = modelSettingsModal?.querySelector('#model-settings-title');
    const modelSettingsNctx = document.getElementById('model-settings-n-ctx');
    const modelSettingsMode = document.getElementById('model-settings-mode');
    const modelSettingsTier = document.getElementById('model-settings-tier');
    const modelSettingsTierGroup = document.getElementById('model-settings-tier-group');
    const modelSettingsSave = modelSettingsModal?.querySelector('.modal-save-button');
    const modelSettingsCancel = modelSettingsModal?.querySelector('.modal-cancel-button');
    const modelSettingsClose = modelSettingsModal?.querySelector('.close-modal-button');
    const modalitySwitches = [...(modelSettingsModal?.querySelectorAll('[data-modality]') || [])];
    const capSwitches = [...(modelSettingsModal?.querySelectorAll('[data-cap]') || [])];
    const extraCapSwitches = [...(modelSettingsModal?.querySelectorAll('[data-model-cap]') || [])];
    let currentModelSettings = null;
    let currentModelSettingsRaw = {languages: {}, moe: 0, mtp: false, speculative_type: ''};

    function setModelSettingsOpen(isOpen) {
        if (!modelSettingsModal) return;
        modelSettingsModal.hidden = !isOpen;
        modelSettingsModal.setAttribute('aria-hidden', String(!isOpen));
        document.body.classList.toggle('modal-open', isOpen);
    }

    async function openModelSettings(provider, model, nameShell = null) {
        currentModelSettings = {provider, model, nameShell};
        if (modelSettingsTitle) {
            modelSettingsTitle.textContent = `Model settings: ${model}`;
        }
        if (modelSettingsMode) {
            modelSettingsMode.textContent = provider === 'llama.cpp' ? 'current' : 'API';
        }
        if (modelSettingsTierGroup) {
            modelSettingsTierGroup.hidden = (provider === 'llama.cpp');
        }
        if (modelSettingsTier) {
            modelSettingsTier.value = 'Free';
        }
        if (modelSettingsNctx) {
            modelSettingsNctx.value = '4096';
        }
        modalitySwitches.forEach((cb) => { cb.checked = false; });
        capSwitches.forEach((cb) => { cb.checked = false; });
        extraCapSwitches.forEach((cb) => { cb.checked = false; });
        currentModelSettingsRaw = {languages: {}, moe: 0, mtp: false, speculative_type: ''};
        setModelSettingsOpen(true);
        try {
            const payload = await api.request(
                `/setup_models/model_params/status?provider=${encodeURIComponent(provider)}&model=${encodeURIComponent(model)}`
            );
            if (modelSettingsNctx) {
                modelSettingsNctx.value = (payload && payload.n_ctx != null)
                    ? String(payload.n_ctx)
                    : '4096';
            }
            if (modelSettingsMode && payload && payload.ctx_mode) {
                modelSettingsMode.textContent = payload.ctx_mode;
            }
            if (modelSettingsTier && payload && payload.tier) {
                modelSettingsTier.value = payload.tier;
            }
            const modalities = (payload && payload.modalities) || {};
            modalitySwitches.forEach((cb) => {
                cb.checked = modalities[cb.dataset.modality] === true;
            });
            const caps = (payload && payload.chat_template_caps) || {};
            capSwitches.forEach((cb) => {
                cb.checked = caps[cb.dataset.cap] === true;
            });
            currentModelSettingsRaw = {
                languages: (payload && payload.languages && typeof payload.languages === 'object') ? payload.languages : {},
                moe: Number(payload?.moe) || 0,
                mtp: payload?.mtp === true,
                speculative_type: String(payload?.speculative_type || ''),
            };
            extraCapSwitches.forEach((cb) => {
                const key = cb.dataset.modelCap;
                if (key === 'translation') {
                    const langs = currentModelSettingsRaw.languages;
                    cb.checked = !!(langs && typeof langs === 'object' && Object.keys(langs).length > 0);
                } else if (key === 'moe') {
                    cb.checked = currentModelSettingsRaw.moe > 0;
                } else if (key === 'speculative') {
                    cb.checked = currentModelSettingsRaw.mtp === true;
                }
            });
        } catch (error) {
            console.error('Could not load model settings:', error);
        }
    }

    async function saveModelSettings() {
        if (!currentModelSettings) return;
        const modalities = {};
        modalitySwitches.forEach((cb) => {
            modalities[cb.dataset.modality] = cb.checked;
        });
        const caps = {};
        capSwitches.forEach((cb) => {
            caps[cb.dataset.cap] = cb.checked;
        });
        const extra = {};
        extraCapSwitches.forEach((cb) => {
            extra[cb.dataset.modelCap] = cb.checked;
        });
        const nCtx = modelSettingsNctx ? Number(modelSettingsNctx.value) : 4096;
        const languages = extra.translation
            ? ((currentModelSettingsRaw.languages && Object.keys(currentModelSettingsRaw.languages).length > 0)
                ? currentModelSettingsRaw.languages
                : {manual: true})
            : {};
        const moe = extra.moe
            ? (Number(currentModelSettingsRaw.moe) > 0 ? Number(currentModelSettingsRaw.moe) : 1)
            : 0;
        const speculativeType = extra.speculative
            ? (currentModelSettingsRaw.speculative_type || 'mtp')
            : '';
        if (modelSettingsSave) {
            modelSettingsSave.disabled = true;
        }
        try {
            await api.json('/setup_models/model_params/save', {
                method: 'POST',
                body: {
                    provider: currentModelSettings.provider,
                    model: currentModelSettings.model,
                    n_ctx: Number.isFinite(nCtx) && nCtx > 0 ? nCtx : 4096,
                    modalities,
                    chat_template_caps: caps,
                    languages,
                    moe,
                    mtp: extra.speculative === true,
                    speculative_type: speculativeType,
                    tier: modelSettingsTier ? modelSettingsTier.value : 'Free',
                },
            });
            if (currentModelSettings?.nameShell) {
                renderModelCapabilityIcons(currentModelSettings.nameShell, {
                    modalities,
                    chat_template_caps: caps,
                    languages,
                    moe,
                    mtp: extra.speculative === true,
                    speculative_type: speculativeType,
                });
            }
            setModelSettingsOpen(false);
            currentModelSettings = null;
        } catch (error) {
            console.error('Could not save model settings:', error);
            alert(`Error saving model settings: ${error.message}`);
        } finally {
            if (modelSettingsSave) {
                modelSettingsSave.disabled = false;
            }
        }
    }

    if (modelSettingsCancel) {
        modelSettingsCancel.addEventListener('click', () => {
            setModelSettingsOpen(false);
            currentModelSettings = null;
        });
    }
    if (modelSettingsClose) {
        modelSettingsClose.addEventListener('click', () => {
            setModelSettingsOpen(false);
            currentModelSettings = null;
        });
    }
    if (modelSettingsModal) {
        modelSettingsModal.addEventListener('click', (event) => {
            if (event.target === modelSettingsModal) {
                setModelSettingsOpen(false);
                currentModelSettings = null;
            }
        });
    }
    if (modelSettingsSave) {
        modelSettingsSave.addEventListener('click', saveModelSettings);
    }

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') {
            return;
        }
        document.querySelectorAll('[data-provider-modal][aria-hidden="false"]')
            .forEach((modal) => {
                modal.hidden = true;
                modal.setAttribute('aria-hidden', 'true');
            });
        if (modelSettingsModal && modelSettingsModal.getAttribute('aria-hidden') === 'false') {
            modelSettingsModal.hidden = true;
            modelSettingsModal.setAttribute('aria-hidden', 'true');
            currentModelSettings = null;
        }
        document.body.classList.remove('modal-open');
    }, {signal: navigationListeners.signal});
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeSetupModels, {once: true});
    } else {
        initializeSetupModels();
    }
})();
